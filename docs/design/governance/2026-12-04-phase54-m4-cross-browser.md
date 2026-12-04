# Phase 54 M4-3：跨内核差异登记与回归入口

> 时间：2026-12-04
> 性质：**取证与入口登记**，不改运行时源码、不改公共 API。汇总 M4-1（Firefox）与 M4-2（WebKit）的定向结果，登记差异、未覆盖面与触发条件。
> 上游：[Phase 54 登记批次](./2026-12-04-phase54-registration.md) §2 M4-3；M4-1 装置见 `playwright.cross-browser.config.ts`，WebKit 逐项读数见 [M4-2 记录](./2026-12-04-phase54-m4-2-webkit.md)；入口见 [测试规范 §7](../../standards/testing.md)。

## 1. 装置与环境

| 项 | 读数 |
| :--- | :--- |
| Playwright | `1.65.1` |
| Firefox | revision `1572`（与 Playwright 版本匹配） |
| WebKit | revision `2388`（与 Playwright 版本匹配） |
| 运行环境 | Linux、headless、root 容器（无沙箱参数需求；Firefox / WebKit 不使用 Chromium 的 `--no-zygote`） |
| 配置 | `playwright.cross-browser.config.ts`，`testMatch` 只指向 `test/e2e/cross-browser.e2e.ts` |
| 运行参数 | 视口固定 1280×800；`reducedMotion: 'reduce'`（布局断言确定化，默认动效路径不在本轮覆盖） |
| 夹具 | 与主 E2E 共用 `test/e2e/fixtures`（`vite` dev server，端口 4501） |

## 2. 覆盖与结果

四类路径 × 两内核，逐项均通过：

| 用例 | Firefox | WebKit | 判定口径 |
| :--- | :-: | :-: | :--- |
| Popover 面板落在视口内、与触发器相邻、Esc 关闭 | ✓ | ✓ | 面板完整落在视口（1px 容差）；按 `data-side` 与触发器相邻（2px 容差）；关闭后节点移除 |
| Combobox 输入筛选、Enter 选中回填 | ✓ | ✓ | 筛选后 1 项；选中后面板关闭、输入值回填 |
| SwipeAction 指针序列展开行尾动作 | ✓ | ✓ | 合成 `PointerEvent` 序列后 `open=true`、`side=end`、动作可见；不覆盖原生指针捕获 / 真实触摸管线 |
| Dialog 锁 body 滚动、关闭复位并归还焦点 | ✓ | ✓ | 打开 `overflow=hidden`；关闭回到初始值，焦点回触发器 |

- Firefox：`pnpm test:e2e:firefox` → **4 / 4 passed**（约 51s）。
- WebKit：`pnpm test:e2e:webkit` → **4 / 4 passed**（约 35s）。
- `pnpm exec eslint` 与 `pnpm typecheck` 通过。

## 3. 差异登记

| # | 现象 | 内核 | 判定 | 处置 |
| :-: | :--- | :--- | :--- | :--- |
| — | 本轮四条路径无行为差异 | Firefox / WebKit | 未发现 | 不修复 |

- 运行日志中的 `[CaomeiChart] 图表内核加载失败` 是夹具未安装可选依赖 `vue-echarts` 的 `console.warn`（非 error），Chromium 同样出现，**不属跨内核差异**。本 spec 未注册 console 监听，不据此断言「零 console.error」。
- 执行时长差异（Firefox 约 51s / WebKit 约 35s）属启动与渲染性能差异，不作为行为差异登记。

## 4. 未覆盖面与触发条件

| 未覆盖面 | 原因 | 触发条件 |
| :--- | :--- | :--- |
| 真机 Safari / iOS | 需设备；WebKit 桌面版不等于 iOS Safari | 真机反馈或 iOS 专项 |
| UA / 触摸 / DPR 差异 | 桌面 headless 内核只验证 CSS 视口与指针 / 键盘语义 | 出现 `isMobile` / 触摸专属缺陷 |
| 全量 E2E 跨内核 | 成本高且大量用例为 Chromium 特性断言 | 定向用例发现系统性问题 |
| 视觉基线跨内核 | 基线冻结在 Chromium；Firefox / WebKit 栅格化不同 | 需要跨内核像素对比时单独立项 |
| 默认动效 | 本轮统一 `reducedMotion: 'reduce'`，未覆盖常规动效路径 | 出现动效相关内核差异时单独扩用例 |
| 多视口 | 本轮固定 1280×800，未覆盖移动 / 平板档 | 出现宽窄屏内核差异时扩 `--project` 或视口轴 |
| `visualViewport` / 软键盘 | 需真机或浏览器能力模拟 | 真机反馈或用户裁定 |

**观察清单（不设自动化）**：WebKit 的滚动锁 / `visualViewport`、Firefox 的 floating-ui 翻转边界、指针捕获在触摸下的取消路径。出现相关缺陷时先扩 `cross-browser.e2e.ts`，再决定是否修实现。

## 5. 回归入口

```bash
pnpm test:e2e:firefox        # Firefox 定向
pnpm test:e2e:webkit         # WebKit 定向
pnpm test:e2e:cross-browser  # 两内核串行
```

- **不进入默认 `pnpm test:e2e` 与 `pnpm verify`**：避免每次改动都翻倍；入口按需执行。
- 建议执行时机：发布窗口前、浮层 / 手势 / 滚动锁相关改动后、下游反馈内核差异时。
- 新增路径时优先扩展现有 spec，不新增 engine 专属副本；若确需 engine 分支，在用例内用 `test.info().project.name` 显式判断并注释原因。

## 6. Review Gate

- R1（`quick`，2026-12-04）：**Pass** —— 0 blocker / 3 warning（Popover 相邻断言、`iframe` 误植、未登记 reduce 与单视口）/ 3 suggest（合成指针边界、console.error 断言、缺 RG 段）；warning 与 suggest 1–2 已提交前收口。证据见 `artifacts/review-gate/2026-12-04-phase54-m4-cross-browser.md`。

## 7. 结论

- 四条代表路径在 Firefox / WebKit 均通过，未发现需要修复的差异。
- 本阶段原不新增跨内核 CI job；2026-12-04 [范围增补](./2026-12-04-phase54-scope-amendment.md) 后由 M8-1 承接固定 job；入口已可重复执行，差异与未覆盖面已登记。
- 后续若出现内核差异，按「先扩用例取证 → 再修实现 → 更新本记录」的顺序处理。

## 8. 复算

```bash
pnpm test:e2e:firefox
pnpm test:e2e:webkit
rg -n "cross-browser|test:e2e:firefox|test:e2e:webkit" package.json playwright.cross-browser.config.ts docs/standards/testing.md
```
