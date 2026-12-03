# Phase 52 M2-1：移动端四候选页面级取证

> 时间：2026-12-03
> 性质：**只读取证**，不实现、不新增阶段条目。对 `Signature` / `IndexBar` / `Calendar` 事件视图 / `SwipeNavigate` 四项给出页面级证据与三条标准判定，结论回填 [Backlog](../../plan/backlog.md) §1.5，并由 M3 按「命中 / 不命中」路径处理。
> 上游口径：[移动端支持范围评估](./2026-11-22-mobile-support-scope-evaluation.md) §2.1（三条标准）；[Phase 51 M4-1](./2026-12-02-phase51-m4-1-mobile-conditional-trigger.md)（上一轮文档级取证，本记录补页面级）。

## 1. 方法与范围

- **读取方式**：`gh api /repos/<slug>/tarball/<branch>` 只读取得源码，在内存中解包检索（不写下游工作区、不修改下游）。检索面 = 全部 `.vue` / `.ts` / `.tsx`，统计页面级文件（`pages/` / `views/` / `routes/`）。
- **快照**（2026-12-03）：

| 仓库 | 分支 / HEAD | 代码文件 | `.vue` | 页面文件 |
| :--- | :--- | --: | --: | --: |
| `CaoMeiYouRen/caomei-auth` | `master` / `c568f880` | 654 | 78 | 29 |
| `CaoMeiYouRen/momei` | `master` / `27553a03` | 1739 | 185 | 110 |
| `dependfix/dependfix` | `master` / `e2a69838` | 1052 | 43 | 18 |

- **`caomei-todo`**：`gh api /repos/CaoMeiYouRen/caomei-todo` 返回 404，`gh search repos caomei-todo` 无结果；本地目录存在但**不是 git 仓库、无应用代码**（Phase 51 记录同口径）。故该项**无代码可扫**，页面级证据只能沿用其文档（`FR-CAL-01` 为 P1、无原型）。
- **检索键**：`Signature` = `signature|signature-pad|签名|签收|手写签|getContext('2d')|toDataURL|pointerdown|touchstart`；`IndexBar` = `index-?bar|索引栏|通讯录|联系人|城市选择|alphabetical|letter-?index`；`Calendar` 事件视图 = `calendar|日历|日程|事件视图|月视图|周视图|agenda|schedule`（再按页面文件与组件用法人工复核）；`SwipeNavigate` = `swipe-?navigate|左右切换|滑动切换|swipeleft|swiperight|touchstart|touchmove|@swipe`。
- **边界**：关键词命中只用于缩小复核面，「未检索到」指上述键在快照内零命中；不含图片 / 二进制资源语义、不含运行时配置。历史分支与未合并 PR 不在受检面。

## 2. 逐候选页面级证据

### 2.1 `Signature`（电子签名）

| 检索面 | 读数 |
| :--- | :--- |
| 页面 / 组件文本 | 三仓 `.vue` 中 `签名 / 签收 / 手写 / 签字` 仅 2 处注释，均为「函数签名 / API 签名」语义（`dependfix` `chart-canvas.vue`、`repo-history-dialog.vue`），不是签名画板 |
| Canvas 绘制 | `getContext('2d') / toDataURL / pointerdown / touchstart / signature_pad` 零命中 |
| 依赖 | 三仓 `package.json` 无签名类库（`signature_pad` 等） |
| 页面级证据 | **未检索到**：无签名 / 签收页面，无手写轨迹采样实现 |

### 2.2 `IndexBar`（索引栏）

| 检索面 | 读数 |
| :--- | :--- |
| 页面文本 | 三仓无「通讯录 / 联系人 / 城市选择 / 索引栏」页面；`alphabet / letter-index` 命中均为正则字符集与排序断言，不是索引栏 UI |
| 组件用法 | 无索引栏组件、无自研索引列表 |
| 页面级证据 | **未检索到**：无长分组列表 + 字母索引页面 |

### 2.3 `Calendar` 事件视图

| 检索面 | 读数 |
| :--- | :--- |
| 页面 | **`momei` `/admin/calendar`（`pages/admin/calendar/index.vue`）**：`CaomeiTabs` 分「日历 / 看板」，日历页由 `components/admin/calendar/calendar-view.vue` 提供**月 / 周**两种只读事件排布（按日分组渲染文章卡片），看板页由 `kanban-view.vue` 提供三阶段拖拽 |
| 数据模型 | `types/calendar.ts`：`CalendarDayGroup { date, posts[] }`、`CalendarPostItem { publishedAt, status, … }`；**无 `allDay`、无跨天事件、无时区字段、无重复事件** |
| 视图范围 | 月 / 周两种；无日视图、无列表（agenda）视图 |
| 触屏 / 窄屏 | 组件样式**无任何 `@media`**；月视图为固定 `repeat(7, 1fr)` + `min-height: 80px`，320px 视口下每列约 45px，卡片标题 `truncate(…, 12)`，无窄屏降级 |
| 复用面 | `pages/admin/calendar` 是唯一消费页（`server/api/posts/calendar-posts` 亦仅此一处调用）；侧栏菜单一项（`use-admin-menu-items.ts`） |
| 页面级证据 | **命中 1 个页面**：`momei` 管理端日历事件视图；其余两仓未检索到 |

### 2.4 `SwipeNavigate`

| 检索面 | 读数 |
| :--- | :--- |
| 触摸手势 | 三仓页面 / 组件中 `touchstart / touchmove / swipeleft / swiperight / @swipe` 零命中 |
| 组件用法 | 无 `SwipeAction` / `SwipeCell` 等手势容器用法 |
| 页面级证据 | **未检索到**：无页面级左右切换交互，壳层路由方案仍未见实现 |

## 3. 三条标准判定

> 标准沿用 [移动端支持范围评估](./2026-11-22-mobile-support-scope-evaluation.md) §2.1：① 桌面形态在触屏上明显不可用；② 无现成替代；③ ≥2 个高频页面复用。三项同时命中才「进库」。

| 候选 | ① 触屏不可用 | ② 无现成替代 | ③ ≥2 高频页面 | 判定 |
| :--- | :--- | :--- | :--- | :--- |
| `Signature` | 未命中（无页面证据） | 命中（库内无签名组件） | 不成立（0 页面） | **不满足**，维持延后 |
| `IndexBar` | 未命中（无页面证据） | 命中（库内无索引栏，需业务自建吸顶 / 触摸定位） | 不成立（0 页面） | **不满足**，维持配方优先 |
| `Calendar` 事件视图 | 未命中（`momei` 单页可用，但无窄屏规则；无「不可用」证据） | 命中（现有 `Calendar` 是日期选择，语义不同；`momei` 为自研 416 行组件） | 不成立（1 个页面，`momei` 单仓单页） | **不满足**，维持延后 |
| `SwipeNavigate` | 未命中（无页面证据） | 存疑（`Tabs` / `Carousel` / 路由跳转可部分替代） | 不成立（0 页面） | **不满足**，维持延后 |

**判定补充**：`Calendar` 事件视图是四项中唯一存在页面级实现证据的候选（`momei` `/admin/calendar`），但其数据模型缺全天 / 跨天 / 时区、视图范围缺日 / 列表、且仅 1 个消费页；按「页面数 → 复用次数 → 实现成本」排序，它是 M3 配方路径的**最高优先候选**，但仍不满足进库门槛。

## 4. 结论

- 四项均**不满足**三条标准，本阶段**不实现**任何移动组件。
- `caomei-todo` 无 GitHub 仓库与代码，`FR-CAL-01` 仍为 P1 无原型；本记录不据此提升 `Calendar` 事件视图的触发状态。
- M3-1 走**不命中路径**：为最高优先候选（`Calendar` 事件视图）补可复算配方；M3-2 登记配方载体与交叉链接。
- 回填 [Backlog](../../plan/backlog.md) §1.5：四项候选行保留，说明列补本记录链接与「页面级未命中 / `momei` 单页」读数；移除「Phase 52 M2-1 复核中」过渡说明（复核已完成）。

## 5. 复算

```bash
# 仓库快照（只读）
gh api repos/CaoMeiYouRen/caomei-auth/commits/master --jq .sha
gh api repos/CaoMeiYouRen/momei/commits/master --jq .sha
gh api repos/dependfix/dependfix/commits/master --jq .sha

# 页面级受检面（示例：momei）
gh api repos/CaoMeiYouRen/momei/tarball/master | tar -tz | grep -E 'pages/.*\.(vue|ts)$'
```

命中路径均以「检索键 + 快照 SHA」复算；关键词为启发式下界，新增页面后需重跑本节命令。
