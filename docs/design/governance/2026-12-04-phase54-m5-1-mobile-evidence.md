# Phase 54 M5-1：移动端四条件候选取复证

> 时间：2026-12-04
> 性质：**只读取证与裁定**，不实现、不新增组件。复证 `Signature` / `IndexBar` / `Calendar` 事件视图 / `SwipeNavigate` 的页面级证据，按三条标准逐项裁定，并把基线 SHA 更新到本轮快照。
> 上游：[Phase 54 登记批次](./2026-12-04-phase54-registration.md) §2 M5-1；[Phase 52 M2-1 页面级取证](./2026-12-03-phase52-m2-1-mobile-page-evidence.md)；[Phase 51 M4-1](./2026-12-02-phase51-m4-1-mobile-conditional-trigger.md)。

## 1. 判定标准

沿用 [移动端支持范围评估](./2026-11-22-mobile-support-scope-evaluation.md) §2.1，不另立措辞：

1. 桌面形态在触屏上明显不可用；
2. 无现成替代（库内或平台能力）；
3. ≥2 个高频页面复用。

三项同时命中才「进库」；缺口命中但复用面不足记「延后（条件触发）」；可用现有组件组合记「配方」。

## 2. 本轮基线与方法

### 2.1 快照

| 仓库 | 上一轮基线（2026-12-03） | 本轮 HEAD（2026-12-04） | 变化 |
| :--- | :--- | :--- | :--- |
| `CaoMeiYouRen/caomei-auth` | `c568f880` | `1a110ca9` | 31 commits / 70 files |
| `CaoMeiYouRen/momei` | `27553a03` | `788f1929` | 12 commits / 125 files |
| `dependfix/dependfix` | `e2a69838` | `7a9f6a7d` | 28 commits / 168 files |
| `caomei-todo` | 404 | 404 | 无 GitHub 仓库；本地目录无应用代码 |

### 2.2 方法

- `gh api repos/<slug>/compare/<旧 SHA>...<新 SHA>` 取变更文件清单，按新增页面 / 组件与关键词过滤（`signature|签名|签收|contact|通讯录|城市选择|calendar|日程|swipe|touch|alphabet|索引`）。
- 关键词只用于缩小复核面；「无相关变更」指过滤后无命中文件，不等于全仓零事件。
- 未写下游工作区、未修改下游仓库；只读 API。

### 2.3 增量读数

| 仓库 | 新增页面 / 组件 | 相关关键词命中 | 结论 |
| :--- | :--- | :--- | :--- |
| `caomei-auth` | 0 个新增页面 / 组件；`tests/unit/pages` 下仅新增 1 个测试文件（`admin-sort-contract.spec.ts`） | 无 | 四项证据面未变化 |
| `momei` | 无新增候选相关页面 / 组件 | 页面 / 组件变更包含 external-links / friend-links / posts / ad-campaigns / admin-settings；无 `calendar` 路径变更，`calendar` 组件与数据模型未变 | `Calendar` 事件视图仍只有 `/admin/calendar` 单页 |
| `dependfix` | 无新增页面 / 组件 | 无 | 四项证据面未变化 |

## 3. 逐项复证

### 3.1 `Signature`（电子签名）

| 标准 | 本轮读数 | 判定 |
| :--- | :--- | :--- |
| ① 触屏明显不可用 | 三仓无签名 / 签收 / 手写签页面；无 Canvas 轨迹或签名库 | 未命中 |
| ② 无现成替代 | 库内无签名组件；`Canvas` + 指针轨迹需自建 | 命中 |
| ③ ≥2 高频页面 | 0 页面 | 不成立 |

**裁定：维持延后（条件触发）**。触发条件不变：出现电子签名 / 签收页面需求；复评须评估轨迹采样、PNG / SVG 导出与压感成本。

### 3.2 `IndexBar`（索引栏）

| 标准 | 本轮读数 | 判定 |
| :--- | :--- | :--- |
| ① 触屏明显不可用 | 无通讯录 / 联系人 / 城市选择页面；无字母索引 UI | 未命中 |
| ② 无现成替代 | 库内无索引栏；`CellGroup` + 滚动定位可组合但需业务重复实现 | 存疑（可组合，但需重复实现） |
| ③ ≥2 高频页面 | 0 页面 | 不成立 |

**裁定：维持配方优先**（配方是缺口未进库时的交付建议，不等同于 ② 未命中）。触发条件不变：出现长分组列表页面，且配方无法满足吸顶与触摸滑动定位。

### 3.3 `Calendar` 事件视图

| 标准 | 本轮读数 | 判定 |
| :--- | :--- | :--- |
| ① 触屏明显不可用 | `momei` `/admin/calendar` 单页可用但无 `@media` 窄屏规则；无「不可用」证据 | 未命中 |
| ② 无现成替代 | 现有 `Calendar` 是日期选择，语义不同；`momei` 为自研组件 | 命中 |
| ③ ≥2 高频页面 | 仍为 1 个页面（`momei` 单仓单页） | 不成立 |

**裁定：维持延后**。`momei` 的 `calendar-view.vue` 与 `types/calendar.ts` 在本轮 compare 中未变更；仍缺全天 / 跨天 / 时区 / 重复事件字段与日 / 列表视图。触发条件不变：`FR-CAL-01` 进入实现且明确视图范围与数据模型。

### 3.4 `SwipeNavigate`

| 标准 | 本轮读数 | 判定 |
| :--- | :--- | :--- |
| ① 触屏明显不可用 | 三仓无 `touchstart` / `touchmove` / `swipeleft` / `swiperight` 页面级用法 | 未命中 |
| ② 无现成替代 | `Tabs` / `Carousel` / 路由跳转可部分替代 | 存疑 |
| ③ ≥2 高频页面 | 0 页面 | 不成立 |

**裁定：维持延后**。触发条件不变：出现跨页左右切换的移动页面，且 `Tabs` / 路由方案无法满足手势连续性。

## 4. 结论

- 四项**仍全部不满足**三条标准；本阶段不实现任何移动组件。
- 本轮变化仅为下游 HEAD 前移；未出现新的页面级证据，也未撤回既有证据。
- `Calendar` 事件视图仍是唯一有页面级实现的候选，但仍只有 1 个消费页，不因「已有自研实现」自动进库。
- M5-2 据此回填 [Backlog](../../plan/backlog.md) §1.5（由 M5-2 独立提交）：更新复证日期与基线 SHA，不改变四项的触发条件与结论。

## 5. 复算

```bash
gh api repos/CaoMeiYouRen/caomei-auth/commits/master --jq .sha
gh api repos/CaoMeiYouRen/momei/commits/master --jq .sha
gh api repos/dependfix/dependfix/commits/master --jq .sha
# 三仓 compare 计数与关键词过滤（示例用英文关键词；中文按 §2.2 的 签名 / 签收 / 通讯录 / 城市选择 / 日程 / 索引 追加）
gh api 'repos/CaoMeiYouRen/caomei-auth/compare/c568f880...1a110ca9' --jq '{commits:(.commits|length),files:(.files|length)}'
gh api 'repos/CaoMeiYouRen/caomei-auth/compare/c568f880...1a110ca9' --jq '.files[].filename' | grep -Ei 'signature|contact|city|calendar|swipe|touch|alphabet'
gh api 'repos/CaoMeiYouRen/momei/compare/27553a03...788f1929' --jq '{commits:(.commits|length),files:(.files|length)}'
gh api 'repos/CaoMeiYouRen/momei/compare/27553a03...788f1929' --jq '.files[].filename' | grep -Ei 'calendar|signature|contact|swipe|touch|alphabet'
gh api 'repos/dependfix/dependfix/compare/e2a69838...7a9f6a7d' --jq '{commits:(.commits|length),files:(.files|length)}'
gh api 'repos/dependfix/dependfix/compare/e2a69838...7a9f6a7d' --jq '.files[].filename' | grep -Ei 'signature|contact|city|calendar|swipe|touch|alphabet'
gh api repos/CaoMeiYouRen/caomei-todo --jq .full_name
ls src/components | grep -Ei 'signature|index-bar|swipe-navigate'
```
