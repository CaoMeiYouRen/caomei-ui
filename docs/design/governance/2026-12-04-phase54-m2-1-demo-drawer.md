# Phase 54 M2-1：文档站单 Demo 抽屉（P2）方案

> 时间：2026-12-04
> 性质：**只评估不实现**。给出 Demo 注册表、预览路由、移动壳交互、成本与风险；不改 `docs/.vitepress` 代码、不新增路由。
> 上游：[Phase 54 登记批次](./2026-12-04-phase54-registration.md) §2 M2-1；[设备预览评估](./2026-11-20-docs-device-preview-evaluation.md) §3 / §4（方案 B）。

## 1. 现状读数

| 面 | 读数 | 取证 |
| :--- | :--- | :--- |
| P1 整页预览 | 已实现：导航区按钮 + 抽屉内 iframe 加载当前页 `?device-preview=1`，四档宽度 | `docs/.vitepress/theme/components/device-preview.vue`；`layout.vue` |
| Demo 渲染 | `vitepress-demo-plugin` 1.8.0，`<demo vue="../examples/...">` 内联渲染 | `docs/.vitepress/config.ts`；`docs/components/col.md` |
| SSG 产物 | 含 `.vitepress-demo-plugin__container` 及预览 / 源码 / 提示等类名，但 **0 处 `examples/` 路径** | `docs/.vitepress/dist/components/col.html` |
| Demo 规模 | 组件页 `vue` 属性串去重 **329**；按路径解析去重 **597**；全部 markdown 去重 **608**、共 629 处引用 | `check-example-refs` 实测 |
| 示例模块 | `docs/examples` 314 个 `.vue` + `docs/i18n/en-US/examples` 294 个 = **608 个 glob 模块**，与全部 markdown 的 608 个去重引用**一一对应**（0 缺失） | `find` + `check-example-refs` 实测 |
| 主题 / Provider | 文档站 Layout 已统一挂 `ConfigProvider` / `TooltipProvider` / `ToastProvider` / `ConfirmDialog` | `layout.vue` |
| 生成物落点 | `docs/.vitepress/data/` 被 `.gitignore` 排除；`docs/.vitepress/showcase-registry.json` 是**已跟踪**的注册表先例 | `.gitignore`；`git ls-files` |
| 移动壳 | `CaomeiDrawer` 已用于 P1，支持 Esc / 遮罩关闭与滚动锁 | `device-preview.vue` |

**结论**：P2 的难点不是 iframe，而是「把页面上的第 N 个 Demo 与源码路径对应起来」；插件没有暴露路径，必须由站内补一层**可提交、可机检**的注册表。

## 2. 注册表方案对比

| 方案 | 做法 | 优点 | 代价 / 风险 |
| :--- | :--- | :--- | :--- |
| A Markdown 改写 | 在 `<demo>` 节点上注入 `data-demo-path`，客户端直接读属性 | 无顺序耦合 | 需包装 / 改写插件输出，升级易碎；插件是否透传未知属性需实测 |
| **B 生成注册表 + DOM 顺序注入（推荐）** | 构建期扫描 markdown，按页面顺序生成 `route → [示例路径]`；客户端按容器顺序注入「在设备中打开」按钮 | 不改插件输出结构；注册表可机检、可提交 | 依赖容器类名与顺序；页面中若混入非 Demo 容器需按类名过滤 |
| C 独立 Demo 画廊 | 新增全量示例列表页，不嵌在组件页 | 实现最简单 | 不是「单 Demo」体验，偏离 P2 目标 |

**推荐 B**：注册表由 `pnpm docs:gen` 生成并提交到 **`docs/.vitepress/demo-registry.json`**（与已跟踪的 `showcase-registry.json` 同目录），不放进被忽略的 `data/`；守卫 **复用 `scripts/docs/check-example-refs.mjs` 的 `collectMarkdownFiles` / `stripCode` / `findDemoRefs`**，不另写一套正则。

## 3. 注册表设计

### 3.1 数据形态

```json
{
  "schemaVersion": 1,
  "routes": {
    "/components/col": [
      { "key": "examples/row/basic.vue", "source": "docs/components/col.md" },
      { "key": "examples/col/offset-order.vue", "source": "docs/components/col.md" }
    ],
    "/en-US/components/skeleton": [
      { "key": "examples/skeleton/basic.vue", "source": "docs/i18n/en-US/components/skeleton.md" }
    ]
  }
}
```

- `routes` 键 = 文档路由（`docs/components/col.md` → `/components/col`；`docs/i18n/en-US/...` → `/en-US/...`）。
- 顺序 = markdown 中出现顺序，与 `.vitepress-demo-plugin__container` 的 DOM 顺序一致。
- `key` = 以 **`docs/` 为根**解析后的仓库内相对路径：`path.resolve(dirname(md), vueAttr)` 再相对 `docs/`。因此英文页引用中文示例时 `key` 落在 `examples/...`，**允许跨语言根引用**（19 处），不按语言硬编码。
- `source` 记录引用来源，便于守卫报错时定位。

### 3.2 生成方式

- 新增 `scripts/docs/gen-demo-registry.mjs`，**import 现有 `check-example-refs` 的导出函数**：`collectMarkdownFiles()` 遍历、`stripCode()` 剥离围栏 / 行内代码、`findDemoRefs()` 提取 `<demo vue>`；文件按路径排序、`routes` 键按字典序写入 `docs/.vitepress/demo-registry.json`；`key` / `source` 统一转 POSIX 分隔符（`path.posix` 或 `replaceAll(path.sep, '/')`），保证跨环境重生成逐字一致。
- 接入 `docs:gen`：`node scripts/docs/gen-component-meta.mjs && node scripts/docs/gen-demo-registry.mjs`。
- 守卫落点（实现时调整）：新增 `scripts/docs/check-demo-registry.mjs`，import `gen-demo-registry` 的 `buildRegistry` / `serializeRegistry`，做「逐字比对 + key/source 存在性」；接入 `docs:check:demo-registry`（`docs:check` 链）。解析器仍复用 `check-example-refs`，不另写正则。
- 负向验证：手改注册表一条 key → `pnpm docs:check:demo-registry` exit 1；在 markdown 围栏代码中写 `<demo vue="不存在.vue">` → 不进入注册表（复用 `stripCode` 的既有边界）。

## 4. 预览路由

### 4.1 路由与外壳

- 新增 `docs/preview.md`：frontmatter `layout: false`（VitePress 默认主题按 `frontmatter.layout !== false` 跳过站点布局），不进入侧栏与导航。
- 自定义 `layout.vue` 增加分支：`frontmatter.layout === false` 时只渲染 Provider 包裹的 `<Content />`，不渲染 `DefaultTheme.Layout`。这样预览页仍获得 `ConfigProvider` / Toast / Tooltip / ConfirmDialog，但无站点 chrome。
- 查询参数：`?demo=examples/col/responsive.vue&lang=en-US&theme=dark&preset=caomei`。
  - `demo` 命中注册表 `key`；找不到时渲染可读错误（`role="alert"`），不白屏。
  - `lang` 决定组件内建文案：预览分支从 query 读取 `lang`（SSR 默认 `zh-CN`），显式传给 `CaomeiConfigProvider`；不能依赖 `useData().lang`（`/preview` 属 root locale）。
  - `theme` / `preset`：P1 用同源直写 iframe `documentElement` + `localStorage`；P2 改为 `postMessage`（校验 origin + source）或沿用同源直写。`preset` 读取现有 `localStorage['caomei-docs-preset']` 并写入 `data-preset`，首帧前应用。

### 4.2 动态加载

- 预览页在 `docs/preview.md` 的 setup 中用页面相对路径 `import.meta.glob('./examples/**/*.vue')` 与 `import.meta.glob('./i18n/en-US/examples/**/*.vue')` 建立懒加载映射；若把逻辑抽到 `docs/.vitepress/theme/**`，相对路径应改为 `../../../examples/**`（`components/` 下）或对应层级。
- **模块图规模**：glob 匹配 **608 个** `.vue`（中文 314 + 英文 294），与全部 markdown 的 608 个去重引用一一对应，**没有未被引用的模块**；因此接受 608 个懒加载 chunk 即可，不需要额外的 importer map 或构建插件。构建增量在实现时实测并记录。
- **SSR / hydration**：`defineAsyncComponent` 与 `window.location.search` 只在 `onMounted` / `<ClientOnly>` 内消费；SSR 输出占位（`aria-busy` + 空容器），避免 `window is not defined` 与首帧不一致。验收必须包含 `pnpm docs:build` 无 SSG 错误、无 hydration warning。

## 5. 移动壳交互

| 交互 | 方案 |
| :--- | :--- |
| 打开 | 每个 Demo 容器右上角注入「在设备中打开」按钮（仅客户端、`aria-label` 含示例名）；点击打开 `CaomeiDrawer` |
| 注入生命周期 | 在 `layout.vue` 常规分支挂一次 `<DemoDevicePreview />`；用 VitePress `onContentUpdated` + `watch(route.path)` + `nextTick` 重建，注入前清理旧标记，避免 SPA 路由切换后按钮丢失或重复 |
| 视口档 | 复用 P1 的 390 / 768 / 1024 / 1280 四档，默认 390 |
| 主题 | 父页 `isDark` 变化时通过 `postMessage` 通知 iframe；iframe 首帧前读 `localStorage` 兜底，避免闪烁 |
| 语言 | 从当前页 `lang` 透传；预览页传给 `ConfigProvider`，中英各验收一例 |
| 高度 | 预览页 `ResizeObserver` 观察内容高度，`postMessage({ type: 'demo-height', height })`；父页校验 `event.origin === location.origin` **且 `event.source === iframe.contentWindow`**，并限制 `height` 为有限正数后设置（上限 80vh，超出内部滚动） |
| 关闭 | 复用 Drawer 的 Esc / 遮罩 / 关闭按钮；关闭后焦点回到触发按钮 |
| 降级 | 无 `postMessage` / 脚本失败时保持固定 `60vh` + iframe 内部滚动（与 P1 一致）；注入失败时静默隐藏按钮 |

**能力边界**：iframe 只改变 CSS 视口宽度，**不模拟 UA / 触摸 / DPR**；触摸滚动惯性、`isMobile` 分支与真机键盘不在 P2 覆盖范围，仍按真机验收登记。

## 6. 文件映射（实现时）

| 批次 | 文件 | 改动 |
| :--- | :--- | :--- |
| 注册表 | `scripts/docs/gen-demo-registry.mjs`（新增） | 复用 `check-example-refs` 解析器生成 JSON |
| 注册表 | `docs/.vitepress/demo-registry.json`（生成、已跟踪路径） | 提交入库 |
| 守卫 | `scripts/docs/check-example-refs.mjs` | 增加注册表一致性 + key 存在性断言（不新增并行守卫） |
| 路由 | `docs/preview.md`（新增） | `layout: false` 预览页 |
| 外壳 | `docs/.vitepress/theme/layout.vue` | `layout: false` 分支 + `<DemoDevicePreview />` 挂载 |
| 交互 | `docs/.vitepress/theme/components/demo-device-preview.vue`（新增） | DOM 注入 + Drawer + iframe + postMessage |
| 入口 | `docs/.vitepress/theme/index.ts` | 注册新组件（如需全局） |
| 配置 | `package.json` | `docs:gen` / `docs:check` 接入新脚本 |
| 文档 | `docs/guide/development.md` 或治理索引 | 使用说明与边界 |

估算 **8–9 文件 / 约 350–550 行**，在单条 10 文件阈值内；若超 10 文件，按「注册表 + 守卫」与「路由 + 交互」拆两批。

## 7. 成本与风险

- **成本**：4.5–5 人日（注册表 0.5、守卫 0.5、路由与外壳 1、交互与 postMessage 1、SSG / 跨页注入 0.5、文档与回归 0.5–1、缓冲 0.5）；登记时的 3–4 天为早期估算，本方案按复核后的分项修正。
- 风险：

| 风险 | 影响 | 处置 |
| :--- | :--- | :--- |
| Demo 容器顺序 / 类名漂移 | 注入按钮对应错示例或失效 | 注册表守卫 + E2E 容器数量断言（在 `cross-browser` 或独立 spec 中数 `.vitepress-demo-plugin__container`）；插件升级时静默隐藏按钮 |
| 围栏 / 行内代码中的 `<demo>` | 生成假路由 | 复用 `stripCode` / `findDemoRefs`，并补代码围栏夹具 |
| 跨语言引用 | 英文页 19 处直接引用中文示例 | 按 `path.resolve` 归一 `key`，守卫断言实际文件存在，不按语言根硬编码 |
| SSG / hydration | 构建失败或首帧闪烁 | `onMounted` / `ClientOnly`；`docs:build` + hydration 检查 |
| 跨页导航 | 按钮只出现在首页或重复 | `onContentUpdated` + `route.path` watch + 清理旧标记；补跨页 E2E |
| locale / preset | 英文页预览仍是中文 / 预设丢失 | query 显式传 `lang`；`preset` 读现有 localStorage 键 |
| 608 个 glob 模块 | 预览路由模块图偏大 | 608 个模块均被引用、全部懒加载；实现时实测构建增量并记录 |
| 文档门禁 | 注入按钮触发 axe `button-name`；注册表改动影响 `check-example-refs` 计数下界 | 按钮带可访问名；扩展 `check-example-refs` 的断言与下界，不新增并行口径 |
| 重定向 / base | 子路径部署下预览路由 404 | 统一 `withBase` / `BASE_URL` |

## 8. 验收口径

1. 任一组件页的 Demo 容器出现「在设备中打开」按钮，点击后抽屉内渲染**该示例**（不是整页）。
2. 390 / 768 / 1024 / 1280 四档切换时 iframe 宽度与内容断点一致；亮 / 暗切换无首帧闪烁。
3. 未知 `demo` 参数时显示可读错误，不白屏；焦点可回到触发按钮。
4. `pnpm docs:check` 的注册表守卫通过；手改注册表可被拦下；围栏代码中的 `<demo>` 不进入注册表。
5. 中英各 10 个示例抽检无 provider / locale / 样式缺失；英文页预览的内建文案为英文。
6. SPA 从组件页 A 导航到 B 后按钮仍在且指向当前页示例；`pnpm docs:build` 无 SSG 错误与 hydration warning。

## 9. 结论

- **本阶段不实现**：P1 已满足「页面内真实视口」的主需求，P2 属逐示例核对的增强，成本 4.5–5 天且需要新增路由与注册表。
- 立项触发：① 用户裁定做单 Demo 隔离；② 文档评审需要逐示例移动核对；③ P1 整页预览被反馈「噪声太大」。
- 实施顺序：注册表 + 守卫 → 预览路由与外壳 → 注入与 postMessage → SSG / 跨页 / 中英验收 → 文档。

## 10. 探针与复算

- 执行期回填（2026-12-04）：
- 探针：`BASE_URL=http://127.0.0.1:4173 pnpm docs:probe:demo-preview`（需先 `pnpm docs:build && pnpm docs:preview --port 4173`）。覆盖按钮注入、`/preview?demo=` + `lang`、390 / 768 / 1024 / 1280 四档宽度与 `<=1024` / `<=768` 断点、未知 demo 错误、跨页重新注入。
- 实测结果：2026-12-04 全部通过（四档宽度 390 / 768 / 1024 / 1280，断点矩阵 1024 → true/false、1280 → false/false；错误态与跨页重注入通过）。


```bash
rg -U --no-filename -o 'vue="[^"]+"' docs/components docs/i18n/en-US/components --glob '*.md' | sort -u | wc -l
find docs/examples -name '*.vue' | wc -l
find docs/i18n/en-US/examples -name '*.vue' | wc -l
git ls-files docs/.vitepress/showcase-registry.json
git check-ignore -v docs/.vitepress/data/component-meta.json
node --input-type=module -e "import {collectMarkdownFiles,findDemoRefs,docsRoot} from './scripts/docs/check-example-refs.mjs';import {readFileSync} from 'node:fs';import {dirname,relative,resolve} from 'node:path';const all=new Set(),comp=new Set();let refs=0;for(const f of collectMarkdownFiles(docsRoot)){for(const r of findDemoRefs(f,readFileSync(f,'utf8'))){refs++;const k=relative(docsRoot,resolve(dirname(f),r.target));all.add(k);if(f.includes('/components/'))comp.add(k)}}console.log({refs,uniqueAll:all.size,uniqueComponents:comp.size})"  # 期望 {refs:629,uniqueAll:608,uniqueComponents:597}
rg -n "frontmatter.layout !== false" node_modules/vitepress/dist/client/theme-default/Layout.vue
```
