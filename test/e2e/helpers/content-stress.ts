import { expect, type Locator, type Page } from '@playwright/test'

/**
 * 真实用户内容压力装置：伪本地化、长文案、重叠 / 裁切 / 边框对比度断言。
 *
 * 口径：
 * - **伪本地化**遍历目标容器内的文本节点，保留 DOM 结构，把拉丁字符替换为带重音的变体并追加扩展文案；
 *   中文文本追加「伪本地化扩展」后缀。长度增长约 30%–60%，用于暴露固定宽度 / 单行裁切问题。
 * - **裁切**按 `scrollWidth / scrollHeight` 与 client 盒比较；允许组件设计的省略号由调用方**不选入**
 *   该断言（只对必须完整可读的文本块使用）。
 * - **重叠**用边界盒两两比较，重叠超过容差即失败；纯函数 `hasBoxOverlap` 供负向对照使用。
 * - **边框对比度**按 WCAG 2.x 相对亮度测量 `border-*-color` 与合成背景的比值，阈值 3:1
 *   （非文本 UI 组件），与正文 4.5:1 区分。
 */

export const STRESS_TOLERANCE = 1

/** 受检面下界：压力装置至少覆盖的组件面数量。 */
export const MIN_STRESS_SURFACES = 8

export interface BoxLike {
    x: number
    y: number
    width: number
    height: number
}

/** 两个盒子是否重叠超过 `minOverlap` 像素（等值不算）。 */
export function hasBoxOverlap(a: BoxLike, b: BoxLike, minOverlap = STRESS_TOLERANCE): boolean {
    const overlapX = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x)
    const overlapY = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y)
    return overlapX > minOverlap && overlapY > minOverlap
}

/** 文本是否被裁切（滚动尺寸大于可视尺寸）。 */
export function isTextClipped(metrics: { scrollWidth: number, clientWidth: number, scrollHeight: number, clientHeight: number }): boolean {
    return metrics.scrollWidth > metrics.clientWidth + STRESS_TOLERANCE
        || metrics.scrollHeight > metrics.clientHeight + STRESS_TOLERANCE
}

const LATIN_MAP: Record<string, string> = {
    a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú', n: 'ñ', c: 'ç', y: 'ý',
    A: 'Á', E: 'É', I: 'Í', O: 'Ó', U: 'Ú', N: 'Ñ', C: 'Ç', Y: 'Ý',
}

/** 生成伪本地化文本：保留占位符与数字，拉丁转重音，统一追加扩展后缀。 */
export function pseudoLocalizeText(text: string): string {
    const accented = text.replace(/[A-Za-z]/g, (char) => LATIN_MAP[char] ?? char)
    if (accented.trim() === '') {
        return accented
    }
    return `${accented}（伪本地化扩展 Pseudo Expansion）`
}

/**
 * 对容器内所有非空文本节点做伪本地化，保留元素结构与事件绑定。
 *
 * 嵌套调用同一容器会重复追加后缀，调用方应在每档视口重新加载页面后只调用一次。
 */
export async function pseudoLocalize(page: Page, selector: string): Promise<number> {
    return page.evaluate((target) => {
        const roots = Array.from(document.querySelectorAll<HTMLElement>(target))
        const seen = new Set<Node>()
        let count = 0
        for (const root of roots) {
            const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
            let node = walker.nextNode()
            while (node) {
                if (!seen.has(node) && (node.textContent ?? '').trim() !== '') {
                    seen.add(node)
                    const current = node.textContent ?? ''
                    const accented = current.replace(/[A-Za-z]/g, (char) => {
                        const map: Record<string, string> = {
                            a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú', n: 'ñ', c: 'ç', y: 'ý',
                            A: 'Á', E: 'É', I: 'Í', O: 'Ó', U: 'Ú', N: 'Ñ', C: 'Ç', Y: 'Ý',
                        }
                        return map[char] ?? char
                    })
                    node.textContent = `${accented}（伪本地化扩展 Pseudo Expansion）`
                    count += 1
                }
                node = walker.nextNode()
            }
        }
        return count
    }, selector)
}

/** 断言文本块未被裁切（只用于必须完整可读的容器）。 */
export async function expectTextNotClipped(locator: Locator, label: string): Promise<void> {
    const metrics = await locator.evaluate((element) => ({
        scrollWidth: element.scrollWidth,
        clientWidth: element.clientWidth,
        scrollHeight: element.scrollHeight,
        clientHeight: element.clientHeight,
    }))
    expect(metrics.scrollWidth, `${label} 横向被裁切：${metrics.scrollWidth} > ${metrics.clientWidth}`)
        .toBeLessThanOrEqual(metrics.clientWidth + STRESS_TOLERANCE)
    expect(metrics.scrollHeight, `${label} 纵向被裁切：${metrics.scrollHeight} > ${metrics.clientHeight}`)
        .toBeLessThanOrEqual(metrics.clientHeight + STRESS_TOLERANCE)
}

/** 返回受检元素两两重叠的标签对；空数组表示无重叠。 */
export async function findOverlaps(page: Page, selector: string): Promise<string[]> {
    const boxes = await page.locator(selector).evaluateAll((elements) =>
        elements.map((element) => {
            const rect = element.getBoundingClientRect()
            return {
                key: element.getAttribute('data-stress-key') ?? element.getAttribute('class') ?? '',
                x: rect.x,
                y: rect.y,
                width: rect.width,
                height: rect.height,
            }
        }))

    const overlaps: string[] = []
    for (let i = 0; i < boxes.length; i += 1) {
        for (let j = i + 1; j < boxes.length; j += 1) {
            if (hasBoxOverlap(boxes[i], boxes[j])) {
                overlaps.push(`${boxes[i].key} ↔ ${boxes[j].key}`)
            }
        }
    }
    return overlaps
}

/** 测量边框色与合成背景的对比度（WCAG 非文本 3:1）。 */
export async function measureBorderContrast(page: Page, selector: string): Promise<{ key: string, ratio: number, color: string, background: string }[]> {
    return page.evaluate((target) => {
        const parse = (color: string): [number, number, number, number] => {
            if (/^color\(srgb\s/iu.test(color.trim())) {
                const channels = color.match(/[\d.]+/gu)?.map(Number) ?? []
                return [channels[0] ?? 0, channels[1] ?? 0, channels[2] ?? 0, channels[3] ?? 1]
                    .map((value, index) => (index === 3 ? value : value * 255)) as [number, number, number, number]
            }
            const numbers = color.match(/[\d.]+/gu)?.map(Number) ?? []
            if (color.startsWith('#')) {
                return [
                    Number.parseInt(color.slice(1, 3), 16),
                    Number.parseInt(color.slice(3, 5), 16),
                    Number.parseInt(color.slice(5, 7), 16),
                    1,
                ]
            }
            return [numbers[0] ?? 0, numbers[1] ?? 0, numbers[2] ?? 0, numbers[3] ?? 1]
        }

        const composite = (element: Element): [number, number, number] => {
            const chain: string[] = []
            let node: Element | null = element
            while (node) {
                chain.push(getComputedStyle(node).backgroundColor)
                node = node.parentElement
            }
            let result: [number, number, number] = [255, 255, 255]
            for (const color of chain.reverse()) {
                const [red, green, blue, alpha] = parse(color)
                if (alpha === 0) {
                    continue
                }
                result = [
                    red * alpha + result[0] * (1 - alpha),
                    green * alpha + result[1] * (1 - alpha),
                    blue * alpha + result[2] * (1 - alpha),
                ]
            }
            return result
        }

        const luminance = ([red, green, blue]: [number, number, number]): number => {
            const channel = (value: number): number => {
                const ratio = value / 255
                return ratio <= 0.03928 ? ratio / 12.92 : ((ratio + 0.055) / 1.055) ** 2.4
            }
            return 0.2126 * channel(red) + 0.7152 * channel(green) + 0.0722 * channel(blue)
        }

        return Array.from(document.querySelectorAll<HTMLElement>(target)).map((element) => {
            const style = getComputedStyle(element)
            const background = composite(element)
            const [red, green, blue, alpha] = parse(style.borderTopColor)
            const border: [number, number, number] = [
                red * alpha + background[0] * (1 - alpha),
                green * alpha + background[1] * (1 - alpha),
                blue * alpha + background[2] * (1 - alpha),
            ]
            const borderLuminance = luminance(border)
            const backgroundLuminance = luminance(background)
            return {
                key: element.getAttribute('data-stress-key') ?? element.getAttribute('class') ?? '',
                ratio: (Math.max(borderLuminance, backgroundLuminance) + 0.05)
                    / (Math.min(borderLuminance, backgroundLuminance) + 0.05),
                color: style.borderTopColor,
                background: `rgb(${background.map((value) => Math.round(value)).join(', ')})`,
            }
        })
    }, selector)
}
