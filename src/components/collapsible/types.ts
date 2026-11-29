/**
 * `CaomeiCollapsible` 的 props。
 *
 * 单面板折叠：只需要一段可展开 / 收起的区域时使用本组件，不为单个面板引入 `Accordion` 的多面板结构。
 * @en Props for `CaomeiCollapsible`. Use it for a single expandable / collapsible region instead of
 * introducing the multi-panel `Accordion` structure for one panel.
 */
export interface CollapsibleProps {
    /**
     * 受控开合；`v-model:open`。显式传入即受控（组件只发 `update:open`，不自行改值），缺省由组件内部维护
     * @en Controlled open state via `v-model:open`. When provided, the component only emits `update:open`
     * and never changes it itself; otherwise it keeps the state internally.
     */
    open?: boolean
    /**
     * 是否禁用触发器；默认 `false`
     * @default false
     * @en Whether the trigger is disabled; defaults to `false`
     */
    disabled?: boolean
    /**
     * 收起时是否卸载内容；默认 `true`
     * @default true
     * @en Whether to unmount the content when collapsed; defaults to `true`
     */
    unmountOnHide?: boolean
    /**
     * 根容器可访问名；提供时根容器授予 `role="group"` 并输出 `aria-label`，缺省不输出
     * @en Accessible name for the root container. When provided, the root gets `role="group"` and
     * `aria-label`; omitted by default
     */
    label?: string
}
