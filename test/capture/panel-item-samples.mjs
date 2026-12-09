/**
 * 菜单 / 列表项的高亮与选中态采样（从 capture.mjs 拆出，避免单文件超过 max-lines）。
 * 逐样本各展开一次面板，先按需预置悬停（`hover`）再读取样式，覆盖 `[data-highlighted]`
 * 与 `[aria-checked]` / `[data-state="checked"]`；选择器对应夹具 `[data-cap="panel:*"]`。
 */
export const PANEL_ITEM_STATE_SAMPLES = [
    {
        key: 'menu.item.highlighted',
        trigger: '[data-cap="panel:dropdown-states"] .caomei-dropdown-menu__trigger',
        panel: '.caomei-dropdown-menu__content',
        item: '.caomei-dropdown-menu__item[data-highlighted]',
        hover: '.caomei-dropdown-menu__item',
        props: ['background-color', 'color'],
    },
    // 选中态的唯一视觉线索是单选指示器里的图标节点：锚到 Reka 的指示器节点
    // （`[data-state="checked"]`）而非 `svg`，换 svg 图标或换图标组件不改变读数
    // （换字体字形会改变 `width`）。指示器未渲染（选中态接线断开）时选择器不命中，
    // `capture.mjs` 记 `__missing`，受检面不变量随之失败。
    // `height` 是指示器节点的行盒高度，不反映图标纵向尺寸；图标尺寸由 `width` 守护。
    {
        key: 'menu.item.checked-indicator',
        trigger: '[data-cap="panel:dropdown-states"] .caomei-dropdown-menu__trigger',
        panel: '.caomei-dropdown-menu__content',
        item: '.caomei-dropdown-menu__item[aria-checked="true"] .caomei-dropdown-menu__indicator > [data-state="checked"]',
        props: ['width', 'height', 'color'],
    },
    {
        key: 'select.item.highlighted',
        trigger: '[data-cap="panel:select"] .caomei-select',
        panel: '.caomei-select__content',
        item: '.caomei-select__item[data-highlighted]',
        hover: '.caomei-select__item',
        props: ['background-color', 'color'],
    },
    {
        key: 'select.item.checked',
        trigger: '[data-cap="panel:select"] .caomei-select',
        panel: '.caomei-select__content',
        item: '.caomei-select__item[data-state="checked"]',
        // 打开时 Reka 会高亮已选项；先把指针移到首项，采到纯粹的选中态
        hover: '.caomei-select__item',
        props: ['background-color', 'color'],
    },
    {
        key: 'multi-select.item.highlighted',
        trigger: '[data-cap="panel:multi-select"] .caomei-multi-select',
        panel: '.caomei-multi-select__content',
        item: '.caomei-multi-select__item[data-highlighted]',
        hover: '.caomei-multi-select__item',
        props: ['background-color', 'color'],
    },
    {
        key: 'multi-select.item.checked',
        trigger: '[data-cap="panel:multi-select"] .caomei-multi-select',
        panel: '.caomei-multi-select__content',
        item: '.caomei-multi-select__item[data-state="checked"]',
        // 打开时 Reka 会高亮已选项；先把指针移到首项，采到纯粹的选中态
        hover: '.caomei-multi-select__item',
        props: ['background-color', 'color'],
    },
    {
        key: 'combobox.item.highlighted',
        trigger: '[data-cap="panel:combobox"] .caomei-combobox',
        panel: '.caomei-combobox__content',
        item: '.caomei-combobox__item[data-highlighted]',
        hover: '.caomei-combobox__item',
        props: ['background-color', 'color'],
    },
    {
        key: 'combobox.item.checked',
        trigger: '[data-cap="panel:combobox"] .caomei-combobox',
        panel: '.caomei-combobox__content',
        item: '.caomei-combobox__item[data-state="checked"]',
        // 打开时 Reka 会高亮已选项；先把指针移到首项，采到纯粹的选中态
        hover: '.caomei-combobox__item',
        props: ['background-color', 'color'],
    },
    {
        key: 'auto-complete.item.highlighted',
        trigger: '[data-cap="panel:auto-complete"] .caomei-auto-complete',
        panel: '.caomei-auto-complete__content',
        item: '.caomei-auto-complete__item[data-highlighted]',
        hover: '.caomei-auto-complete__item',
        props: ['background-color', 'color'],
    },
    {
        key: 'auto-complete.item.checked',
        trigger: '[data-cap="panel:auto-complete"] .caomei-auto-complete',
        panel: '.caomei-auto-complete__content',
        item: '.caomei-auto-complete__item[data-state="checked"]',
        // 打开时 Reka 会高亮已选项；先把指针移到首项，采到纯粹的选中态
        hover: '.caomei-auto-complete__item',
        props: ['background-color', 'color'],
    },
]

