import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

/**
 * 浮层层级接线契约（见 docs/design/governance/2026-12-12-phase64-m2-1-overlay-audit.md）。
 *
 * 1. 模态族必须使用 `useModalLayer`；
 * 2. 锚定浮层必须使用 `useOverlayStyle` 并把结果绑定到浮层根（`:style="overlayStyle"`）；
 * 3. 特殊层必须使用 `useTopOverlayZ`；
 * 4. 任何新增覆盖型组件漏接时会在此失败，而不是等到真实浏览器层级错乱。
 */

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
const SRC = join(REPO_ROOT, 'src/components')

export const MODAL_FILES = [
    'dialog/dialog.vue',
    'drawer/drawer.vue',
    'confirm-dialog/confirm-dialog.vue',
]

export const ANCHORED_FILES = [
    'select/select.vue',
    'multi-select/multi-select.vue',
    'auto-complete/auto-complete.vue',
    'combobox/combobox.vue',
    'date-picker/date-picker.vue',
    'time-picker/time-picker.vue',
    'color-picker/color-picker.vue',
    'tooltip/tooltip-content.vue',
    'popover/popover-content.vue',
    'dropdown-menu/dropdown-menu-content.vue',
    'context-menu/context-menu-content.vue',
    'menubar/menubar-content.vue',
    'hover-card/hover-card-content.vue',
    'navigation-menu/navigation-menu.vue',
    'notification-panel/notification-panel.vue',
    'tour/tour.vue',
]

export const SPECIAL_FILES = ['toast/toast.vue', 'image/image.vue']

/**
 * 检查接线；返回问题列表。
 *
 * @param files 仓库相对路径 → 源码
 * @returns {string[]}
 */
export function checkOverlayWiring(files: Record<string, string>): string[] {
    const issues = []
    for (const file of MODAL_FILES) {
        const content = files[file]
        if (!content) {
            issues.push(`${file}: 缺少文件`)
        } else if (!content.includes('useModalLayer(')) {
            issues.push(`${file}: 模态未接 useModalLayer`)
        }
    }
    for (const file of ANCHORED_FILES) {
        const content = files[file]
        if (!content) {
            issues.push(`${file}: 缺少文件`)
            continue
        }
        if (!content.includes('useOverlayStyle(')) {
            issues.push(`${file}: 锚定浮层未接 useOverlayStyle`)
        }
        if (!content.includes(':style="overlayStyle"')) {
            issues.push(`${file}: 锚定浮层未绑定 :style="overlayStyle"`)
        }
    }
    for (const file of SPECIAL_FILES) {
        const content = files[file]
        if (!content) {
            issues.push(`${file}: 缺少文件`)
        } else if (!content.includes('useTopOverlayZ(')) {
            issues.push(`${file}: 特殊层未接 useTopOverlayZ`)
        }
    }
    return issues
}

function load() {
    const entries = [...MODAL_FILES, ...ANCHORED_FILES, ...SPECIAL_FILES]
    return Object.fromEntries(entries.map((file) => [
        file,
        readFileSync(join(SRC, file), 'utf8'),
    ]))
}

describe('浮层层级接线契约', () => {
    it('模态 / 锚定 / 特殊层全部接入层级内核', () => {
        expect(checkOverlayWiring(load())).toEqual([])
    })

    it('漏接的组件会被识别（负向对照）', () => {
        const files = load()
        const broken = { ...files, [ANCHORED_FILES[0]]: '# 未接层级' }
        const issues = checkOverlayWiring(broken)
        expect(issues).toContain(`${ANCHORED_FILES[0]}: 锚定浮层未接 useOverlayStyle`)
        expect(issues).toContain(`${ANCHORED_FILES[0]}: 锚定浮层未绑定 :style="overlayStyle"`)
    })

    it('Dark 侧组件清单不包含局部层叠件', () => {
        const listed = new Set([...MODAL_FILES, ...ANCHORED_FILES, ...SPECIAL_FILES])
        for (const local of ['sticky/sticky.vue', 'back-top/back-top.vue', 'data-table/data-table.vue']) {
            expect(listed.has(local)).toBe(false)
        }
    })
})
