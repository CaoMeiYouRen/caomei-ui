# PinchZoom 图片缩放

移动端图片查看器：双指捏合缩放、放大后拖动、双击放大 / 复位，并提供缩放按钮与键盘兜底。适合附件预览、商品图查看等需要看清细节的场景；组件只处理手势与倍数，不接管路由、相册或下载。

## 基础用法

双指捏合缩放，放大后可拖动；双击在 `min` 与 `double-tap-scale` 之间切换。`min` / `max` 限定倍数区间，越界会钳位，取消手势后位移收敛到可移动余量内。

<demo
    vue="../examples/pinch-zoom/basic.vue"
    ssg="true"
/>

## 受控缩放

用 `v-model:scale` 接管倍数；外部写入越界值会被组件钳位并回写。底部按钮与键盘 `+` / `-` / `0` 走同一套缩放逻辑，可据此实现「重置」「放大到指定倍数」等外部控制。

<demo
    vue="../examples/pinch-zoom/controlled.vue"
    ssg="true"
/>

## 交互与无障碍

- **手势**：只跟踪前两指；第三指不参与捏合，抬起原指后以剩余指针重建拖动基准，不产生倍数跳变。
- **双击**：触摸双击由指针事件识别，浏览器合成的 `dblclick` 在 500ms 内被忽略，避免一次双击切换两次。
- **键盘兜底**：手势区可聚焦，`+` / `-` / `0` 分别放大、缩小、复位；带修饰键的组合（`Ctrl` / `Cmd` / `Alt`）交还浏览器，不劫持页面缩放。
- **按钮**：缩小 / 复位 / 放大三个按钮始终可访问，边界处自动禁用；触控目标 40×40。
- **边界**：倍数钳位到 `min` / `max`；放大后拖动按图片与舞台尺寸计算余量，取消或抬手后收敛到合法位移。
- **受控**：`v-model:scale` 外部写入越界值会被纠正并回写；`min` / `max` 运行期变更同样会重新钳位。
- **SSR**：setup 不访问 `window`，服务端渲染输出图片与控件，交互在客户端接管。
- **替代文本**：`alt` 透传到 `<img>`；手势区与三个按钮各有独立可访问名，可用 `label` / `zoom-in-label` / `zoom-out-label` / `reset-label` 覆盖。

- **可观察属性**：根节点 `data-scale` 输出当前倍数（保留原始数值，不做取整），供测试与消费方读取。

## 属性

| 属性 | 类型 | 默认 | 说明 |
|------|------|------|------|
| `src` | `string` | — | 图片地址 |
| `alt` | `string` | `''` | 图片替代文本 |
| `min` | `number` | `1` | 最小倍数（复位值），须不大于 `max` |
| `max` | `number` | `4` | 最大倍数，须不小于 `min` |
| `scale` | `number` | `1` | 当前倍数（`v-model:scale`） |
| `doubleTapScale` | `number` | `2` | 双击切换到的倍数 |
| `disabled` | `boolean` | `false` | 禁用全部手势与控件 |
| `label` | `string` | — | 手势区可访问名 |
| `zoomInLabel` | `string` | — | 放大按钮可访问名 |
| `zoomOutLabel` | `string` | — | 缩小按钮可访问名 |
| `resetLabel` | `string` | — | 复位按钮可访问名 |

## 事件

| 事件 | 载荷 | 说明 |
|------|------|------|
| `update:scale` | `number` | 倍数变化（配合 `v-model:scale`） |

## 暴露方法

| 方法 | 说明 |
|------|------|
| `reset()` | 复位到 `min` 并清空位移 |
| `zoomBy(factor)` | 按倍率缩放（内部钳位到 `min` / `max`） |

## 样式定制

| 变量 | 默认 | 说明 |
|------|------|------|
| `--caomei-pinch-zoom-height` | `320px` | 手势区高度 |
| `--caomei-pinch-zoom-max-width` | `100%` | 根容器最大宽度 |

<ComponentApi name="pinch-zoom" />
