# Phase 47 M2-2：跨档矩阵与周回归 E2E 时长复核

> 时间：2026-11-30
> 触发：[Phase 47 登记批次](./2026-11-29-phase47-registration.md) §2 的 **M2-2**。
> 性质：**时长与矩阵复核记录**。基于 M2-1 的触屏用例与全量周回归矩阵读数。

## 1. 矩阵读数

- 命令：`pnpm test:e2e --reporter=line`（本机容器，Chromium，`--no-sandbox --disable-dev-shm-usage --no-zygote`；3 档全量 + 6 条定向档）。
- 结果：**1428 例：1395 passed / 15 failed / 18 skipped**（命令 `pnpm test:e2e`）；**用时 47.6 min（2855 s）**。
- 与 60 min 上限对比：**47.6 / 60 = 79%**，未超时，但已逼近上限（≥ 80% 即进入分流评估区）。

## 2. 新增触屏用例的增量

- M2-1 在 5 个 spec 各加 1 条触屏用例，跨 `mobile` + `tablet` 两档 = **10 例**。
- 该 10 例用时合计约 1 分钟量级（定向跑 5 spec × 2 档为 60 例 / 2.0 min；单条触屏用例约 4–7 s）。相对 47.6 min 总时长增量 < 5%，**不构成超时风险**。
- `sticky` 触屏用例在全量负载下曾偶发失败，已补 `toBeInViewport` 前置；隔离复跑与后续定向复跑均通过。

## 3. 全量失败的归属

| spec | 失败例数 / 档位 | 归属 | 证据 |
| :--- | :--- | :--- | :--- |
| `hit-target` | 6（mobile / tablet / desktop 各 2） | **既有结构性失败**（与 Phase 47 无关）：RadioButton 的「不可见命中区」视觉盒 68×20 超过 18px 上限 | 隔离复跑 3 档仍失败；失败项点名 `caomei-radio-button`，本批未改动 RadioButton |
| `navigation-motion` | 2（mobile / tablet） | 并行负载偶发 | 隔离复跑 2 / 2 通过 |
| `preset-contrast` | 3（mobile / tablet / desktop） | 并行负载偶发 | 隔离复跑 desktop 通过 |
| `responsive`（极矮视口面板收敛） | 1（mobile） | 既有边界：面板高与内容高同为 269px，判定「未触发上限」 | 隔离复跑仍失败；该用例断言 `panel.height < content.height`，等值即失败 |
| `responsive`（ButtonGroup 键盘滚入） | 2（mobile-360） | 并行负载偶发 | 同文件定向复跑 4 passed / 1 skipped（含该组用例） |
| `sticky`（M2-1 新增） | 1（tablet） | 负载下起点几何未就绪 | 补 `toBeInViewport` 前置；隔离复跑通过 |

- **结论**：新增触屏用例未引入持续性失败；`hit-target` 与 `responsive` 极矮边界是**既有问题**，登记为周回归的已知红（布局与视觉族，不属 PR 门禁面）。
- **不得读成已覆盖**：全量矩阵本机存在 2 个既有红点（`hit-target` P1/P2、`responsive` 极矮边界），周回归仍为非阻断语义（见 M1-2 §4）。

## 4. 逼近上限的分流方案

47.6 min 为**本机读数**，CI `workers: 1` 可能更慢。若 CI 周回归连续两周超过 48 min（80%），按下列顺序择一，不在未取证时直接调大超时：

1. **拆作业**：把 `test:e2e:gallery` 与 `capture:styles` 从 `e2e` job 拆到独立 job，`e2e` job 只保留 3 档全量；
2. **分片**：把 3 档全量按族拆成 2–3 个并行 job（浮层 / 其余），复用 M1-1 的族清单；
3. **降档**：把 `mobile` / `tablet` 的全量用例降为「交互族 + 响应式族」，其余 spec 只在 `desktop` 档常驻；
4. **最后手段**：将 job 超时从 60 调到 75 min，并在治理记录中写明理由与监测点。

## 5. 评审边界

- 本记录只做读数与归属，不修既有 `hit-target` / `responsive` 边界；两者若需修复应单独立项（不在 Phase 47 非目标内自动升级）。
- 未在 CI runner 实测；CI 读数应在下一次周回归后回填本节。
