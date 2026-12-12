import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

/**
 * 浮层视觉 token 消费契约。
 *
 * 目标：Dialog / Drawer / ConfirmDialog / Popover / DropdownMenu / Tooltip 的阴影与圆角
 * 必须经组件级 `--caomei-<component>-shadow` / `-radius` 钩子消费，默认回退到共享
 * `--caomei-shadow-*` / `--caomei-radius-*`。这样下游可以按组件覆盖，不必复制内部选择器。
 *
 * 本测试只锁定源码消费面；真实渲染与默认值等价由 `capture:styles` / `test:visual` 承担。
 */

const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')

const CASES: { name: string, file: string, hooks: string[], forbidBareShadow?: string }[] = [
    {
        name: 'Dialog',
        file: 'src/components/dialog/dialog.vue',
        hooks: ['--caomei-dialog-radius', '--caomei-dialog-shadow'],
        forbidBareShadow: 'box-shadow: var(--caomei-shadow-lg);',
    },
    {
        name: 'Drawer',
        file: 'src/components/drawer/drawer.vue',
        hooks: ['--caomei-drawer-shadow'],
        forbidBareShadow: 'box-shadow: var(--caomei-shadow-lg);',
    },
    {
        name: 'ConfirmDialog',
        file: 'src/components/confirm-dialog/confirm-dialog.vue',
        hooks: ['--caomei-confirm-dialog-radius', '--caomei-confirm-dialog-shadow'],
        forbidBareShadow: 'box-shadow: var(--caomei-shadow-lg);',
    },
    {
        name: 'Popover',
        file: 'src/components/popover/popover-content.vue',
        hooks: ['--caomei-popover-radius', '--caomei-popover-shadow'],
    },
    {
        name: 'DropdownMenu',
        file: 'src/components/dropdown-menu/dropdown-menu-content.vue',
        hooks: ['--caomei-dropdown-menu-radius', '--caomei-dropdown-menu-shadow'],
    },
    {
        name: 'Tooltip',
        file: 'src/components/tooltip/tooltip-content.vue',
        hooks: ['--caomei-tooltip-radius', '--caomei-tooltip-shadow'],
    },
]

describe('浮层视觉 token 契约', () => {
    for (const item of CASES) {
        it(`${item.name} 消费组件级 shadow / radius 钩子`, () => {
            const content = readFileSync(join(REPO_ROOT, item.file), 'utf8')
            for (const hook of item.hooks) {
                expect(content, `${item.name} 缺少 ${hook} 消费`).toContain(`var(${hook}`)
            }
            if (item.forbidBareShadow) {
                expect(content, `${item.name} 仍存在未经组件钩子的硬编码阴影`).not.toContain(item.forbidBareShadow)
            }
        })
    }
})
