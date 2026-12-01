# Phase 50 M5-2：视口与真机核验

> 时间：2026-12-02
> 触发：Phase 50 登记批次 M5-2；验收口径「现有移动端组件在 320 / 360 / 390 / 414 档逐项核对可操作性（滚动、点击、浮层、输入），记录真机不可覆盖项」。
> 性质：**浏览器视口模拟核验记录（非真机）**。命令与读数可复算；真机项单独列为未覆盖边界。

## 1. 档位与执行方式

- 档位：320×568 / 360×800 / 390×844 / 414×896（Playwright `mobile-320` / `mobile-360` / `mobile` / `mobile-414`）。
- 执行面：
  - `test/e2e/responsive.e2e.ts`：布局、换行、横向溢出、浮层收敛、滚动类容器与键盘聚焦滚入。
  - `test/e2e/hit-target.e2e.ts`：P0 / P1 / P2 不可见命中区（含负向对照）。
  - `test/e2e/component-geometry.e2e.ts`：组件几何、禁用态尺寸不变、窄屏字段不溢出。
  - 新组件定向：`swipe-action.e2e.ts`（320/390 两档）、`drag-sort.e2e.ts`（触屏长按 + 键盘按钮）。

## 2. 执行读数（2026-12-02）

| 命令 | 结果 |
| :--- | :--- |
| `pnpm exec playwright test test/e2e/responsive.e2e.ts --project=mobile-320 --project=mobile-360 --project=mobile --project=mobile-414` | **82 passed / 6 skipped**（4 档合计；跳过项为只随特定档运行的探针） |
| `pnpm exec playwright test test/e2e/hit-target.e2e.ts --project=mobile --workers=2 --timeout=60000` | **8 passed**（390 档） |
| `pnpm exec playwright test test/e2e/component-geometry.e2e.ts --project=mobile --workers=2 --timeout=60000` | **8 passed**（390 档） |
| `pnpm exec playwright test test/e2e/swipe-action.e2e.ts --project=mobile` | **5 passed**（含 320 / 390 档、动作按钮 ≥44×44） |
| `pnpm exec playwright test test/e2e/drag-sort.e2e.ts --project=mobile` | **3 passed**（触屏长按拖拽 + 键盘上移 / 下移焦点保持） |
| `pnpm exec playwright test test/e2e/pull-refresh.e2e.ts --project=mobile` | **3 passed**（CDP 真实触摸；顶部触发 / 非顶部不触发 / 上滑交还原生滚动） |

- **探针运行档**：`SHORT_PROBE_HEIGHT` 自驱探针只随 `mobile` / `tablet` / `desktop` 全量档运行；全量档中本轮只复跑了 `mobile`，tablet / desktop 由 CI 全量矩阵承担。
- **执行环境注意**：`hit-target` 在 4 worker 并发的冷启动下出现过 `page.goto` 30s 超时（与断言无关，降低并发并放宽超时后全绿）；该现象属夹具加载负载，不是组件回归。
- **探针校准**：`responsive.e2e.ts` 的自驱极矮视口探针由 240px 调整为 220px——Reka 2.12 下日期面板自然内容高实测 239px（原「必须 > 240」的判别力不变量失效）。调整后「极矮视口下面板收敛到可用高且内容可纵向滚动可达」通过。

## 3. 覆盖结论

- **滚动**：`responsive` 的滚动类容器（ButtonGroup / SplitButton / DataTable 等）成员不裁切、键盘聚焦可滚入可视区；PullRefresh 的滚动边界另由单元测试与 E2E 手势序列覆盖。
- **点击**：命中区门禁在 390 档全绿；`hit-target` 的负向对照仍能拒绝 20px 普通按钮与复合宿主视觉盒放大。
- **浮层**：日期面板在 320 / 390 档的可用宽 / 高收敛通过；Overlay 协作族在 desktop 档另行通过（C3 滚动锁几何已按 Reka 2.12 语义更新）。
- **输入**：窄屏字段不横向溢出；字段族内联输入行命中区 ≥24；禁用态不改变布局尺寸。
- **新手势组件**：SwipeAction 在 320/390 可滑动、可键盘聚焦、动作按钮可点击；DragSort 在触屏档可长按拖拽，键盘按钮可用且焦点保持。

## 4. 未覆盖边界（真机 / 跨内核）

- iOS Safari 的 `dvh` 真实收缩、地址栏联动与 `overscroll-behavior` 实际行为未在真机验证。
- 触摸滚动惯性、PullRefresh 在真实页面的回弹手感、DragSort 长按延迟体感未在真机验证。
- iOS 系统 OTP 自动填充未在真机验证（Phase 49 已登记同类边界）。
- VoiceOver / TalkBack 对 SwipeAction 动作区、DragSort 位置播报的实际读法未取证。
- Firefox / Safari 的 Pointer Events 与滚动锁几何未跨内核取证。

## 5. 后续

- 真机项继续由 [Backlog §1.5](../../plan/backlog.md) 的「真机验收」候选承接；取得设备或真机反馈后按本记录 §2 的命令复跑并补读数。
- 本次未修改任何组件源码；只调整了 `SHORT_PROBE_HEIGHT` 探针常量（240 → 220）。
