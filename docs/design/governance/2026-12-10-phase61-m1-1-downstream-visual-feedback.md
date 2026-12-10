# Phase 61 M1-1 下游视觉反馈归类（2026-12-10）

- 范围：对 `momei` / `caomei-auth` / `dependfix` 三个下游在钉定提交上的 `:deep()` / `!important` / CSS 变量覆盖逐条归类，产出可复算清单与「本仓应改 / 下游可自行覆盖」判定。
- 依据：[Phase 61 登记批次](./2026-12-10-phase61-registration.md) §2 M1-1。
- 非目标：不改本仓组件实现、不改下游工作区（全程只读）、不新增阶段条目、不调整 `1.7.0` 发布面；本记录不作出「下游样式全部必要」或「全部冗余」的结论，只对每条命中给出归类与判定。

## 1. 钉定与复算口径

| 下游 | 钉定提交 | 工作区状态 | 取证方式 |
| :--- | :--- | :--- | :--- |
| `momei` | `b9179e81` | 本地工作区另有更新的 `HEAD`，取证一律走 `git show <commit>:<path>` / `git grep <pattern> <commit>` | 只读，不 checkout、不 stash |
| `caomei-auth` | `2f08a9cc` | 同上 | 只读 |
| `dependfix` | `5fe1da23` | 同上 | 只读 |

复算命令（在各自仓库根目录执行，把 `<commit>` 替换为上表钉定值；输出为 `文件:行` 全量清单，与本记录 §3 一一对应）：

```bash
# 1) 深层选择器
git grep -n -F ':deep(' <commit> -- '*.vue' '*.scss' '*.css'
# 2) 强制声明
git grep -n -F '!important' <commit> -- '*.vue' '*.scss' '*.css'
# 3) 变量覆盖声明（只取声明行，不取 var() 读取用法）
git grep -n -E '^[[:space:]]*--caomei-[a-z0-9-]+[[:space:]]*:' <commit> -- '*.vue' '*.scss' '*.css'
```

变量覆盖还要区分第三根轴——**是否已在组件页「样式定制」表披露**（本仓冻结口径：已披露覆盖钩子 = 中英组件页该表列出的可覆盖变量）。披露检查：

```bash
for t in card-bg card-border card-radius card-shadow data-table-border data-table-head-bg \
         data-table-pagination-justify date-picker-max-width multi-select-max-width \
         form-item-gap form-item-label-font-size form-item-message-font-size \
         avatar-bg avatar-color button-wrap-line-height; do
  printf '%-34s 披露=%s\n' "--caomei-$t" \
    "$(grep -rq -- "--caomei-$t\b" /root/projects/caomei-ui/docs/components/ /root/projects/caomei-ui/docs/i18n/en-US/components/ && echo 是 || echo 否)"
done
```

本批实测总量：**545 行**命中（`momei` 300 / `caomei-auth` 222 / `dependfix` 23）。其中 **32 行**是注释或说明文字（命中 `:deep()` / `!important` 字样但不构成 CSS 规则），单独列为「非规则行」，**不参与归类计数**；其余 **513 行**逐条归类。

变量覆盖先算「声明 / 消费」两轴，用下面这条批量脚本（遍历 §5.1 的 15 个变量；输出 `已声明` / `已消费` 两列）。**`声明=否 消费=是` 只是「未声明但被消费」的候选**，是否构成缺口须叠加下一条「披露」命令：只有「既未声明、也未披露」才算缺口（本批仅 3 个 `--caomei-form-item-*`）。

```bash
for t in card-bg card-border card-radius card-shadow data-table-border data-table-head-bg \
         data-table-pagination-justify date-picker-max-width multi-select-max-width \
         form-item-gap form-item-label-font-size form-item-message-font-size \
         avatar-bg avatar-color button-wrap-line-height; do
  printf '%-34s 声明=%s 消费=%s\n' "--caomei-$t" \
    "$(grep -rq -- "--caomei-$t:" /root/projects/caomei-ui/src && echo 是 || echo 否)" \
    "$(grep -rq -- "var(--caomei-$t" /root/projects/caomei-ui/src && echo 是 || echo 否)"
done
```

选择器归属（判断一行 `!important` 到底打向谁）用「向上取最近 4 层 `{` 收尾行」读码法，例如：

```bash
f=styles/_dark-mode.scss; l=155
git show 2f08a9cc:$f | awk -v n=$l 'NR<n && /[^{]*\{$/ {c[length(c)++] = $0} NR==n {for(i=0;i<length(c);i++) print c[i]}'
```

## 2. 判定口径

### 2.1 归类

| 归类 | 判定 | 本仓动作 |
| :--- | :--- | :--- |
| **品牌化** | 下游为自身视觉识别主动收敛外观：整体组件外观调色、宿主内容区（富文本 / 评论区）排版、覆盖**已声明**语义 token | 下游可自行覆盖，本仓不改 |
| **缺陷修补** | 下游为绕过本仓结构或样式层级限制而加的补丁：父级 scoped 打不到组件渲染的节点、需要 `!important` 才压得过去、宿主类注入到组件内需要下探 | 本仓应改（见 §5 清单），个别已有公开出口的除外（§5.4） |
| **能力缺口** | 本仓未提供可用出口：只能命中内部 BEM 子元素、被消费但**既未声明也未披露**的变量、覆盖层内宿主内容被样式层压过 | 本仓应改（见 §5 清单）；Input / Textarea / Select 内件由既有 `field-shell` 契约承接（§5.6） |
| **不参与判定** | 命中目标不是 caomei-ui：第三方编辑器 DOM、宿主自有元素或宿主自有子组件里的类、宿主类暗色 / 阅读模式 / 图标字体 | 无需动作，仅计数 |
| **非规则行** | 注释 / 说明文字中含有 `:deep()` 或 `!important` 字样，不构成 CSS 规则 | 无需动作，仅计数 |

### 2.2 理由码索引

| 码 | 归类 | 含义 |
| :-: | :--- | :--- |
| `B1` / `B2` / `B4` | 品牌化 | 组件整体外观 / 内容区排版 / 已声明 token 覆盖 |
| `B5` | 品牌化 | 覆盖**已在组件页「样式定制」表披露**的变量（`theme.css` 未集中声明默认值，但属冻结的可覆盖钩子） |
| `D1` | 缺陷修补 | 父级 scoped 打不到组件根（动态根 / fragment），只能 `:deep()` 下探 |
| `D2` / `D5` | 缺陷修补 | 需 `!important` 压过组件禁用态表面 / 按钮表面 |
| `D3` | 缺陷修补 | 内部件 `resize` 用 `!important` 覆盖（本仓已有 `resize` 属性出口，见 §5.4） |
| `D4` | 缺陷修补 | 组件根上宿主类需 `!important` 压过库样式（样式层级 / 特异性契约） |
| `D6` | 缺陷修补 | DataTable 列 `headerClass` / `bodyClass` 注入的单元格由组件渲染，宿主 scoped 打不到 |
| `G1` | 能力缺口 | 命中组件内部 BEM 子元素，无对外 token 或无公开类契约（Input / Textarea / Select 内件由 `field-shell` 契约承接，见 §5.6） |
| `G2` | 能力缺口 | 覆盖层内宿主 slot 内容需 `!important` 压过组件样式层 |
| `G3` | 能力缺口 | 组件已消费该变量，但 `theme.css` 未声明默认值**且**组件页「样式定制」表未披露（声明 + 披露双层缺口）；仅未集中声明但已披露的属 `B5` |
| `N1` / `N2` / `N3` / `N4` | 不参与判定 | 第三方编辑器 DOM / 宿主类暗色或阅读模式 / 宿主自有类 / 宿主自有元素或子组件 |
| `C1` | 非规则行 | 注释 / 说明文字 |

### 2.3 判定限制（必须先读）

- **`!important` 行只判读所属选择器链，不判读级联结果**：是否真的「压过」本仓样式，取决于加载顺序与打包层级，本批只按选择器归属归类。
- **「品牌化」不等于「写法最优」**：只能说明目的属于下游视觉决策；其中大量 `:deep()` 本可换成变量覆盖或公开类契约，属下游可选优化，不构成本仓待办。
- **本记录的计数由守卫守护**：§3 明细与 §4.1 / §4.2 的数量关系由 `pnpm check:matrix-tallies`（`scripts/governance/check-matrix-tallies.mjs`）逐条对账，改判任一行却漏改汇总会直接失败，避免同一类「明细与汇总脱节」复发。
- **覆盖层与插槽类结论依赖读码**：`G2` 两条是「宿主内容被放进组件 DOM 后被组件样式层压过」的读码判定，未做浏览器复现；复现归 M2-4 / M3-1 的基线装置。

## 3. 逐条清单

表内「命中」列的格式是 `文件:行号[,行号…]`；同一目标跨文件时以「；」分隔。全部 545 行在表中恰好出现一次，可按下节复算命令逐行对账。

### 3.1 momei


#### momei · `:deep()`（184 行 / 114 组）

| 理由码 | 归类 | 目标 | 命中（文件:行） |
| :-: | :-: | :--- | :--- |
| B1 | 品牌化 | `.caomei-auto-complete` | components/admin/posts/post-editor-settings.vue:472 |
| B1 | 品牌化 | `.caomei-button.top-bar__voice-trigger` | components/admin/posts/_post-editor-header-toolbar.scss:34 |
| B1 | 品牌化 | `.caomei-color-picker` | styles/_admin-form.scss:48 |
| B1 | 品牌化 | `.caomei-date-picker` | components/admin/marketing-campaign-form.vue:386；components/admin/posts/publish-push-dialog.scss:4；components/admin/settings/notification-delivery-log-list.vue:468；pages/admin/ad/campaigns.vue:348 |
| B1 | 品牌化 | `.caomei-image` | components/admin/posts/ai-image-generator.vue:660；components/admin/snippets/snippet-edit-dialog.vue:283；components/admin/snippets/snippet-quick-capture.vue:258；components/commercial-link-dialog.vue:163；components/commercial-link-section.vue:332 |
| B1 | 品牌化 | `.caomei-input` | components/admin/ai/task-list.vue:329；components/commercial-link-dialog.vue:185 |
| B1 | 品牌化 | `.caomei-message` | components/admin/posts/post-tts-dialog.vue:451；components/app-notifications.vue:229 |
| B1 | 品牌化 | `.caomei-multi-select` | components/admin/marketing-campaign-form.vue:382 |
| B1 | 品牌化 | `.caomei-multi-select),` | components/commercial-link-dialog.vue:184 |
| B1 | 品牌化 | `.caomei-rich-text-editor` | components/admin/mavon-editor-client.client.vue:160 |
| B1 | 品牌化 | `.caomei-select-button` | components/admin/posts/ai-image-generator.vue:589 |
| B1 | 品牌化 | `.caomei-tabs` | components/admin/settings/theme-config-section.vue:355 |
| B1 | 品牌化 | `.caomei-tag` | components/app-search.vue:203；components/legal-agreement-page.vue:139；pages/installation.vue:416 |
| B1 | 品牌化 | `.mobile-login-button.caomei-button` | components/app-header.vue:778 |
| B1 | 品牌化 | `.mobile-user-button.caomei-button),` | components/app-header.vue:777 |
| B2 | 品牌化 | `*` | components/admin/settings/notification-delivery-log-list.vue:458；layouts/default.vue:63 |
| B2 | 品牌化 | `*:first-child` | components/admin/posts/post-distribution-button.scss:229 |
| B2 | 品牌化 | `*:last-child` | components/admin/posts/post-distribution-button.scss:233 |
| B2 | 品牌化 | `a` | components/admin/posts/post-distribution-button.scss:245 |
| B2 | 品牌化 | `a:hover` | components/admin/posts/post-distribution-button.scss:250 |
| B2 | 品牌化 | `blockquote),` | components/admin/posts/post-distribution-button.scss:240 |
| B2 | 品牌化 | `code` | components/admin/posts/post-distribution-button.scss:270；components/comment-item.vue:393,443 |
| B2 | 品牌化 | `img` | components/admin/ai/task-detail-content.vue:338；components/admin/posts/post-distribution-button.scss:260；components/admin/posts/post-editor-media-settings.vue:622；components/admin/posts/post-media-preview-cell.vue:218；components/admin/snippets/snippet-card.vue:192；components/admin/snippets/snippet-edit-dialog.vue:289；components/admin/snippets/snippet-quick-capture.vue:264 |
| B2 | 品牌化 | `input:not([type="checkbox"], [type="radio"])),` | components/subscriber-form.vue:160 |
| B2 | 品牌化 | `input),` | components/comment-form.vue:213 |
| B2 | 品牌化 | `ol),` | components/admin/posts/post-distribution-button.scss:239 |
| B2 | 品牌化 | `p:last-child) { margin-bottom: 0; }` | components/admin/snippets/snippet-card.vue:178 |
| B2 | 品牌化 | `p) { margin: 0 0 0.5rem; }` | components/admin/snippets/snippet-card.vue:177 |
| B2 | 品牌化 | `p) { margin: 0; }` | components/comment-item.vue:374 |
| B2 | 品牌化 | `p),` | components/admin/posts/post-distribution-button.scss:237 |
| B2 | 品牌化 | `pre` | components/admin/posts/post-distribution-button.scss:241,254；components/comment-item.vue:376,448 |
| B2 | 品牌化 | `svg` | components/admin/settings/theme-gallery-dialog.vue:364；components/admin/settings/theme-save-dialog.vue:239 |
| B2 | 品牌化 | `textarea` | components/comment-form.vue:214；components/subscriber-form.vue:161 |
| B2 | 品牌化 | `ul),` | components/admin/posts/post-distribution-button.scss:238 |
| C1 | 非规则行 | `)\` 以祖先 scope 属性作为锚点。` | components/app-header.vue:775 |
| C1 | 非规则行 | `)\` 命中字段容器。` | components/admin/content-language-switcher.vue:51 |
| C1 | 非规则行 | `)\`。 */` | components/admin/admin-floating-actions.vue:152；components/admin/admin-taxonomy-page.vue:895；components/admin/posts/ai-image-generator.vue:718；components/admin/posts/post-history-panel.vue:484；components/admin/posts/post-social-dialog.vue:162；components/admin/settings/third-party-settings.vue:504；components/admin/snippets/snippet-aggregate-dialog.vue:477；components/admin/snippets/snippet-edit-dialog.vue:296；components/admin/snippets/snippet-quick-capture.vue:270；components/admin/users/user-sessions-drawer.vue:238；components/app-header.vue:688；components/app-voice-input-overlay.vue:287；components/article-share.vue:296；components/article-sponsor.vue:311；components/auth-card.vue:130；components/feedback-entry-button.vue:31；components/settings/settings-api-keys.vue:288；components/settings/settings-security.vue:333；components/subscriber-form.vue:147；pages/admin/comments/index.vue:369；pages/admin/snippets/capture.vue:309；pages/login.vue:436；pages/register.vue:410；pages/submit.vue:342；styles/components/_settings-shared.scss:27 |
| D1 | 缺陷修补 | `.admin-comments__icon-button` | pages/admin/comments/index.vue:370 |
| D1 | 缺陷修补 | `.admin-floating-actions__button` | components/admin/admin-floating-actions.vue:153,169 |
| D1 | 缺陷修补 | `.ai-generator__btn-apply` | components/admin/posts/ai-image-generator.vue:784 |
| D1 | 缺陷修补 | `.ai-generator__btn-cancel` | components/admin/posts/ai-image-generator.vue:719 |
| D1 | 缺陷修补 | `.ai-generator__btn-generate` | components/admin/posts/ai-image-generator.vue:734 |
| D1 | 缺陷修补 | `.ai-generator__btn-retry` | components/admin/posts/ai-image-generator.vue:770 |
| D1 | 缺陷修补 | `.api-keys-form__submit` | components/settings/settings-api-keys.vue:289 |
| D1 | 缺陷修补 | `.app-header__compact-admin-posts` | components/app-header.vue:689 |
| D1 | 缺陷修补 | `.article-share__action-btn` | components/article-share.vue:305,313 |
| D1 | 缺陷修补 | `.article-share__action-btn),` | components/article-share.vue:297 |
| D1 | 缺陷修补 | `.article-share__platform-btn` | components/article-share.vue:298,318 |
| D1 | 缺陷修补 | `.article-share__secondary-btn` | components/article-share.vue:328 |
| D1 | 缺陷修补 | `.article-sponsor__btn` | components/article-sponsor.vue:312 |
| D1 | 缺陷修补 | `.comment-form__submit` | components/comment-form.vue:219 |
| D1 | 缺陷修补 | `.expand-action-btn` | components/admin/snippets/snippet-aggregate-dialog.vue:478 |
| D1 | 缺陷修补 | `.feedback-entry-button__action` | components/feedback-entry-button.vue:32 |
| D1 | 缺陷修补 | `.history-panel__btn-close` | components/admin/posts/post-history-panel.vue:514 |
| D1 | 缺陷修补 | `.history-panel__btn-restore` | components/admin/posts/post-history-panel.vue:485 |
| D1 | 缺陷修补 | `.links-page__submit` | pages/friend-links.vue:779 |
| D1 | 缺陷修补 | `.login-form__submit-btn` | pages/login.vue:437 |
| D1 | 缺陷修补 | `.mobile-only` | components/app-header.vue:706 |
| D1 | 缺陷修补 | `.post-detail__toc-trigger` | pages/posts/post-detail.scss:309 |
| D1 | 缺陷修补 | `.register-form__submit-btn` | pages/register.vue:411 |
| D1 | 缺陷修补 | `.remove-btn` | components/admin/snippets/snippet-edit-dialog.vue:297；components/admin/snippets/snippet-quick-capture.vue:271；pages/admin/snippets/capture.vue:310 |
| D1 | 缺陷修补 | `.sessions-revoke-all` | components/admin/users/user-sessions-drawer.vue:239 |
| D1 | 缺陷修补 | `.settings-form__submit-btn` | styles/components/_settings-shared.scss:28 |
| D1 | 缺陷修补 | `.social-btn` | components/settings/settings-security.vue:334 |
| D1 | 缺陷修补 | `.social-post-dialog__generate` | components/admin/posts/post-social-dialog.vue:163 |
| D1 | 缺陷修补 | `.submit-btn` | components/auth-card.vue:131；pages/submit.vue:343 |
| D1 | 缺陷修补 | `.subscriber-form__submit` | components/subscriber-form.vue:148,165 |
| D1 | 缺陷修补 | `.taxonomy-dialog__sync-ai` | components/admin/admin-taxonomy-page.vue:896 |
| D1 | 缺陷修补 | `.third-party-settings__refresh-button` | components/admin/settings/third-party-settings.vue:505 |
| D1 | 缺陷修补 | `.voice-popover__action-btn` | components/app-voice-input-overlay.vue:293 |
| D1 | 缺陷修补 | `.voice-popover__retry-btn` | components/app-voice-input-overlay.vue:288 |
| G1 | 能力缺口 | `.admin-posts__title-cell .caomei-data-table__text` | pages/admin/posts/index.vue:745 |
| G1 | 能力缺口 | `.caomei-button__content` | components/article-share.vue:306,323；components/article-sponsor.vue:333；components/feedback-entry-button.vue:48 |
| G1 | 能力缺口 | `.caomei-button__icon` | components/admin/posts/post-history-panel.vue:508；components/admin/posts/post-tts-dialog.vue:316 |
| G1 | 能力缺口 | `.caomei-card__body` | components/admin/settings/theme-gallery-dialog.vue:266；pages/admin/notifications/index.vue:58 |
| G1 | 能力缺口 | `.caomei-card__footer` | components/admin/settings/theme-gallery-dialog.vue:275 |
| G1 | 能力缺口 | `.caomei-card__header` | components/admin/settings/theme-gallery-dialog.vue:261 |
| G1 | 能力缺口 | `.caomei-card__title` | components/admin/settings/theme-gallery-dialog.vue:271 |
| G1 | 能力缺口 | `.caomei-data-table__table` | pages/admin/posts/index.vue:740 |
| G1 | 能力缺口 | `.caomei-data-table__td` | components/admin/settings/setting-audit-log-list.vue:231 |
| G1 | 能力缺口 | `.caomei-image__img` | components/commercial-link-dialog.vue:168 |
| G1 | 能力缺口 | `.caomei-input__control` | components/app-search.vue:188 |
| G1 | 能力缺口 | `.caomei-input__control::placeholder` | components/app-search.vue:197 |
| G1 | 能力缺口 | `.caomei-radio-button__label` | components/admin/posts/publish-push-dialog.scss:29 |
| G1 | 能力缺口 | `.caomei-select__field` | components/admin/content-language-switcher.vue:52；components/admin/marketing-campaign-form.vue:378；components/admin/settings/notification-delivery-log-list.vue:463 |
| G1 | 能力缺口 | `.caomei-select__field),` | components/commercial-link-dialog.vue:183 |
| G1 | 能力缺口 | `.caomei-split-button):not(:first-child) .caomei-split-button__main` | components/admin/posts/_post-editor-header-toolbar.scss:18 |
| G1 | 能力缺口 | `.caomei-split-button):not(:last-child) .caomei-split-button__menu` | components/admin/posts/_post-editor-header-toolbar.scss:23 |
| G1 | 能力缺口 | `.caomei-stepper__separator` | pages/installation.vue:429 |
| G1 | 能力缺口 | `.caomei-stepper__title` | pages/installation.vue:443 |
| G1 | 能力缺口 | `.caomei-stepper__trigger` | pages/installation.vue:435 |
| G1 | 能力缺口 | `.caomei-tabs__list` | components/admin/settings/theme-config-section.vue:360 |
| G1 | 能力缺口 | `.caomei-tabs__trigger` | components/admin/settings/theme-config-section.vue:366 |
| G1 | 能力缺口 | `.caomei-textarea__control` | components/admin/snippets/snippet-edit-dialog.vue:258；components/admin/snippets/snippet-quick-capture.vue:231；pages/admin/snippets/capture.vue:272 |
| N1 | 不参与判定 | `.cm-line` | components/admin/mavon-editor-client.client.vue:170 |
| N1 | 不参与判定 | `.v-note-wrapper` | components/admin/marketing-campaign-form.vue:467；components/admin/settings/agreement-edit-dialog.vue:240 |
| N4 | 不参与判定 | `.app-logo__title` | components/app-footer.vue:222 |
| N4 | 不参与判定 | `.form-field` | pages/installation.vue:377 |
| N4 | 不参与判定 | `.installation-wizard__actions` | pages/installation.vue:660 |
| N4 | 不参与判定 | `.installation-wizard__checks-grid` | pages/installation.vue:477 |
| N4 | 不参与判定 | `.installation-wizard__complete` | pages/installation.vue:569 |
| N4 | 不参与判定 | `.installation-wizard__field` | pages/installation.vue:466 |
| N4 | 不参与判定 | `.installation-wizard__field-error` | pages/installation.vue:400 |
| N4 | 不参与判定 | `.installation-wizard__field-lock` | pages/installation.vue:408 |
| N4 | 不参与判定 | `.installation-wizard__follow-up` | pages/installation.vue:582,709 |
| N4 | 不参与判定 | `.installation-wizard__follow-up-action` | pages/installation.vue:609,683,713 |
| N4 | 不参与判定 | `.installation-wizard__follow-up-cta` | pages/installation.vue:653 |
| N4 | 不参与判定 | `.installation-wizard__follow-up-icon` | pages/installation.vue:642,705 |
| N4 | 不参与判定 | `.installation-wizard__follow-up-list` | pages/installation.vue:603 |
| N4 | 不参与判定 | `.installation-wizard__form` | pages/installation.vue:549 |
| N4 | 不参与判定 | `.installation-wizard__loading` | pages/installation.vue:541 |
| N4 | 不参与判定 | `.installation-wizard__step` | pages/installation.vue:450 |
| N4 | 不参与判定 | `.installation-wizard__step-message` | pages/installation.vue:396 |
| N4 | 不参与判定 | `.license-name` | components/article-copyright.vue:134 |

#### momei · `!important`（32 行 / 16 组）

| 理由码 | 归类 | 目标 | 命中（文件:行） |
| :-: | :-: | :--- | :--- |
| D2 | 缺陷修补 | `background: var(--m-surface-200) !important;` | components/admin/posts/ai-image-generator.vue:757 |
| D2 | 缺陷修补 | `border-color: var(--m-surface-300) !important;` | components/admin/posts/ai-image-generator.vue:759 |
| D2 | 缺陷修补 | `color: var(--m-surface-500) !important;` | components/admin/posts/ai-image-generator.vue:758 |
| D3 | 缺陷修补 | `resize: none !important;` | pages/admin/snippets/capture.vue:277 |
| D4 | 缺陷修补 | `background: transparent !important;` | pages/admin/snippets/index.vue:316 |
| D4 | 缺陷修补 | `border: none !important;` | pages/admin/snippets/index.vue:317 |
| D4 | 缺陷修补 | `padding: 0 !important;` | pages/admin/snippets/index.vue:318 |
| G2 | 能力缺口 | `background: var(--surface-0) !important;` | pages/admin/snippets/capture.vue:314 |
| G2 | 能力缺口 | `color: white !important;` | components/admin/snippets/snippet-quick-capture.vue:279 |
| N1 | 不参与判定 | `border: none !important;` | components/admin/marketing-campaign-form.vue:460 |
| N1 | 不参与判定 | `z-index: 2000 !important;` | components/admin/marketing-campaign-form.vue:464 |
| N2 | 不参与判定 | `（多条宿主类声明）` | styles/_reader.scss:5,6,21,26,30,31,32,33,37,38,39,40,45,46,47,48；styles/iconfont/iconfont.css:12 |
| N3 | 不参与判定 | `background-color: transparent !important;` | components/admin/posts/post-editor-header.vue:646 |
| N3 | 不参与判定 | `color: var(--caomei-color-text-muted) !important;` | components/admin/posts/post-editor-header.vue:647 |
| N3 | 不参与判定 | `font-size: 10px !important;` | components/commercial-link-section.vue:314 |
| N3 | 不参与判定 | `padding: 0 4px !important;` | components/commercial-link-section.vue:315 |

#### momei · 变量覆盖（84 行 / 44 组）

| 理由码 | 归类 | 目标 | 命中（文件:行） |
| :-: | :-: | :--- | :--- |
| B4 | 品牌化 | `--caomei-badge-font-size` | components/admin/admin-taxonomy-page.vue:877；pages/admin/posts/index.vue:787 |
| B4 | 品牌化 | `--caomei-badge-height` | components/admin/admin-taxonomy-page.vue:874；pages/admin/posts/index.vue:784 |
| B4 | 品牌化 | `--caomei-badge-min-width` | components/admin/admin-taxonomy-page.vue:875；pages/admin/posts/index.vue:785 |
| B4 | 品牌化 | `--caomei-badge-padding-x` | components/admin/admin-taxonomy-page.vue:876；pages/admin/posts/index.vue:786 |
| B4 | 品牌化 | `--caomei-button-border` | components/article-share.vue:320,329；components/article-sponsor.vue:313 |
| B4 | 品牌化 | `--caomei-button-padding-x` | pages/admin/comments/index.vue:371 |
| B4 | 品牌化 | `--caomei-button-text` | components/article-share.vue:321,330；components/article-sponsor.vue:314 |
| B4 | 品牌化 | `--caomei-color-bg` | styles/main.scss:510 |
| B4 | 品牌化 | `--caomei-color-bg-elevated` | styles/main.scss:511 |
| B4 | 品牌化 | `--caomei-color-border` | styles/main.scss:516 |
| B4 | 品牌化 | `--caomei-color-danger` | styles/main.scss:470 |
| B4 | 品牌化 | `--caomei-color-danger-solid` | styles/main.scss:503 |
| B4 | 品牌化 | `--caomei-color-danger-text` | styles/main.scss:490,540 |
| B4 | 品牌化 | `--caomei-color-mask` | styles/main.scss:517 |
| B4 | 品牌化 | `--caomei-color-neutral-text` | styles/main.scss:493 |
| B4 | 品牌化 | `--caomei-color-primary` | styles/main.scss:465 |
| B4 | 品牌化 | `--caomei-color-primary-foreground` | styles/main.scss:466 |
| B4 | 品牌化 | `--caomei-color-primary-solid` | styles/main.scss:502 |
| B4 | 品牌化 | `--caomei-color-primary-text` | styles/main.scss:489,539 |
| B4 | 品牌化 | `--caomei-color-success` | styles/main.scss:471 |
| B4 | 品牌化 | `--caomei-color-success-solid` | styles/main.scss:504 |
| B4 | 品牌化 | `--caomei-color-success-text` | styles/main.scss:491,541 |
| B4 | 品牌化 | `--caomei-color-text` | styles/main.scss:514 |
| B4 | 品牌化 | `--caomei-color-text-muted` | styles/main.scss:515 |
| B4 | 品牌化 | `--caomei-color-warning` | styles/main.scss:472 |
| B4 | 品牌化 | `--caomei-color-warning-solid` | styles/main.scss:505 |
| B4 | 品牌化 | `--caomei-color-warning-text` | styles/main.scss:492,542 |
| B4 | 品牌化 | `--caomei-dialog-width` | styles/main.scss:257,261,265 |
| B4 | 品牌化 | `--caomei-font-sans` | styles/main.scss:526 |
| B4 | 品牌化 | `--caomei-input-number-max-width` | pages/installation.vue:381 |
| B4 | 品牌化 | `--caomei-progress-spinner-size` | components/installation/step-health-check.vue:148；pages/admin/migrations/link-governance.scss:140 |
| B4 | 品牌化 | `--caomei-radius-lg` | styles/main.scss:523 |
| B4 | 品牌化 | `--caomei-radius-md` | styles/main.scss:521 |
| B4 | 品牌化 | `--caomei-radius-sm` | styles/main.scss:522 |
| B4 | 品牌化 | `--caomei-select-max-width` | components/admin/marketing-campaign-form.vue:379；components/admin/users/user-ban-dialog.vue:124；components/admin/users/user-filters.vue:139；components/admin/users/user-role-dialog.vue:97；pages/admin/migrations/link-governance.scss:59；pages/installation.vue:380；styles/pages/admin-friend-links.scss:88 |
| B4 | 品牌化 | `--caomei-tag-height` | components/legal-agreement-page.vue:140；pages/installation.vue:419 |
| B4 | 品牌化 | `--caomei-tag-padding-x` | pages/installation.vue:420 |
| B5 | 品牌化 | `--caomei-card-bg` | pages/admin/migrations/link-governance.scss:12；styles/components/_dashboard-metric-card.scss:7 |
| B5 | 品牌化 | `--caomei-card-border` | styles/components/_dashboard-metric-card.scss:6；styles/pages/_admin-dashboard.scss:126 |
| B5 | 品牌化 | `--caomei-card-radius` | pages/admin/migrations/link-governance.scss:13；pages/installation.vue:251 |
| B5 | 品牌化 | `--caomei-card-shadow` | pages/admin/marketing/index.vue:172；pages/admin/migrations/link-governance.scss:14；pages/installation.vue:252 |
| B5 | 品牌化 | `--caomei-data-table-pagination-justify` | components/admin/admin-taxonomy-page.vue:856；pages/admin/ad/campaigns.vue:343；pages/admin/ad/placements.vue:433；pages/admin/comments/index.vue:364；pages/admin/external-links/index.vue:449；pages/admin/migrations/link-governance.scss:122；pages/admin/posts/index.vue:735；pages/admin/submissions/index.vue:412；pages/admin/subscribers/index.vue:257；pages/admin/waitlist/index.vue:244 |
| B5 | 品牌化 | `--caomei-date-picker-max-width` | components/admin/marketing-campaign-form.vue:387；components/admin/posts/publish-push-dialog.scss:5；components/admin/settings/notification-delivery-log-list.vue:469；pages/admin/ad/campaigns.vue:349 |
| B5 | 品牌化 | `--caomei-multi-select-max-width` | components/admin/marketing-campaign-form.vue:383；pages/admin/migrations/link-governance.scss:68 |

### 3.2 caomei-auth

#### caomei-auth · `:deep()`（17 行 / 15 组）

| 理由码 | 归类 | 目标 | 命中（文件:行） |
| :-: | :-: | :--- | :--- |
| B1 | 品牌化 | `.caomei-button` | components/profile/profile-header.vue:119 |
| B1 | 品牌化 | `.caomei-field` | layouts/admin.vue:546 |
| B1 | 品牌化 | `.caomei-input` | components/base/input-v2.vue:73 |
| B2 | 品牌化 | `button` | components/admin/sso/create-provider-dialog.vue:338；pages/admin/registration.vue:404 |
| B2 | 品牌化 | `input),` | layouts/admin.vue:550 |
| B2 | 品牌化 | `select),` | layouts/admin.vue:551 |
| B2 | 品牌化 | `textarea` | layouts/admin.vue:552 |
| C1 | 非规则行 | `)\` 同样未命中，` | pages/security.vue:423 |
| D1 | 缺陷修补 | `.sso-button` | pages/sso-login.vue:301 |
| G1 | 能力缺口 | `.caomei-button__icon` | pages/login.vue:347,357 |
| G1 | 能力缺口 | `.caomei-select__field` | components/base/phone-input-v2.vue:116 |
| N4 | 不参与判定 | `.config-section:last-of-type` | components/admin/sso/create-provider-dialog.vue:328 |
| N4 | 不参与判定 | `.language-switcher__menu` | layouts/admin.vue:330 |
| N4 | 不参与判定 | `.language-switcher__option` | layouts/admin.vue:335 |
| N4 | 不参与判定 | `.language-switcher__trigger` | layouts/admin.vue:324 |

#### caomei-auth · `!important`（163 行 / 6 组）

| 理由码 | 归类 | 目标 | 命中（文件:行） |
| :-: | :-: | :--- | :--- |
| C1 | 非规则行 | `* 同值层级下无法稳定压过；这一条保留 \`!important\`，其余声明已由三选择器层级承接。` | styles/_form.scss:189 |
| C1 | 非规则行 | `* 基线，无需再用 \`!important\`。` | styles/_form.scss:149 |
| C1 | 非规则行 | `* 项目需要保持既有浅灰边框；与暗色 hover 同理保留一条 \`!important\`。` | styles/_form.scss:167 |
| C1 | 非规则行 | `// 使用更具体的选择器来提高优先级，避免过度使用 !important` | styles/_form.scss:34 |
| D5 | 缺陷修补 | `border-color: $secondary-bg !important;` | styles/_form.scss:170 |
| N2 | 不参与判定 | `（多条宿主类声明）` | styles/_global.scss:52,53,54,55；pages/security.vue:195,199,200,204,208,212,496,500,501,505,509,513,518,519,524,532,536,540,541,548,552,553,557,558,559,566,570；styles/_dark-mode.scss:155,159,168,172,173,177,181,185,188,194,198,204,207,212,216,220,224,232,238,245,251,258,259,260,267,268,269,272,276,277,285,286,287,290,345,346,350,353,359,362,369,374,377,388,392,393,397,400,404,407,408,414,418,421,422,426,427,440,445,446,447,450,451,455,460,464,469,474,478,481,497,503,504,510,516,520,524,525,528,533,538,542,545；styles/_form.scss:125,126,127,135,193；components/security/recovery-code-panel.vue:283,284,288,289,290；components/security/two-factor-panel.vue:360,364,370,374,378,379,386,390,391,395,396,397；pages/channel-change/[id].vue:266,267,270；pages/index.vue:195,196,197；pages/change-password.vue:245,246,247；components/security/session-table.vue:299,303,308,309,313,316,320；components/profile/user-contact-info.vue:176,188；components/demo-mode-banner.vue:187；components/admin/users/user-sessions-dialog.vue:490；components/auth-left.vue:73；assets/iconfont.css:12 |

#### caomei-auth · 变量覆盖（42 行 / 21 组）

| 理由码 | 归类 | 目标 | 命中（文件:行） |
| :-: | :-: | :--- | :--- |
| B4 | 品牌化 | `--caomei-button-bg` | components/theme-toggle.vue:61,93 |
| B4 | 品牌化 | `--caomei-button-fg` | components/theme-toggle.vue:62,94 |
| B4 | 品牌化 | `--caomei-button-height` | styles/_form.scss:234,240 |
| B4 | 品牌化 | `--caomei-button-padding-x` | styles/_form.scss:235 |
| B4 | 品牌化 | `--caomei-checkbox-font-size` | styles/_form.scss:213 |
| B4 | 品牌化 | `--caomei-color-neutral-solid` | components/theme-toggle.vue:65 |
| B4 | 品牌化 | `--caomei-color-text` | components/admin/logs/login-events-panel.vue:289；components/admin/logs/logs-table.vue:336；components/admin/logs/provider-stats.vue:74；components/admin/users/user-sessions-dialog.vue:381；pages/admin/oauth/applications.vue:408；pages/admin/sso/providers.vue:484；pages/admin/users.vue:441 |
| B4 | 品牌化 | `--caomei-field-font-size` | layouts/admin.vue:547 |
| B4 | 品牌化 | `--caomei-field-height` | styles/_form.scss:229 |
| B4 | 品牌化 | `--caomei-font-sans` | styles/_global.scss:28 |
| B4 | 品牌化 | `--caomei-font-size-md` | styles/_form.scss:209 |
| B4 | 品牌化 | `--caomei-select-max-width` | components/admin/oauth/create-application-dialog.vue:406 |
| B5 | 品牌化 | `--caomei-avatar-bg` | pages/admin/oauth/applications.vue:430 |
| B5 | 品牌化 | `--caomei-avatar-color` | pages/admin/oauth/applications.vue:431 |
| B5 | 品牌化 | `--caomei-button-wrap-line-height` | pages/login.vue:382 |
| B5 | 品牌化 | `--caomei-data-table-border` | components/admin/logs/login-events-panel.vue:291；components/admin/logs/logs-table.vue:338；components/admin/logs/provider-stats.vue:76；components/admin/users/user-sessions-dialog.vue:383；pages/admin/oauth/applications.vue:410；pages/admin/sso/providers.vue:486；pages/admin/users.vue:443 |
| B5 | 品牌化 | `--caomei-data-table-head-bg` | components/admin/logs/login-events-panel.vue:290；components/admin/logs/logs-table.vue:337；components/admin/logs/provider-stats.vue:75；components/admin/users/user-sessions-dialog.vue:382；pages/admin/oauth/applications.vue:409；pages/admin/sso/providers.vue:485；pages/admin/users.vue:442 |
| B5 | 品牌化 | `--caomei-multi-select-max-width` | components/admin/oauth/create-application-dialog.vue:407 |
| G3 | 能力缺口 | `--caomei-form-item-gap` | styles/_form.scss:210 |
| G3 | 能力缺口 | `--caomei-form-item-label-font-size` | styles/_form.scss:211 |
| G3 | 能力缺口 | `--caomei-form-item-message-font-size` | styles/_form.scss:212 |

### 3.3 dependfix

#### dependfix · `:deep()`（9 行 / 8 组）

| 理由码 | 归类 | 目标 | 命中（文件:行） |
| :-: | :-: | :--- | :--- |
| D6 | 缺陷修补 | `.alerts__num` | apps/platform/app/pages/alerts.vue:671 |
| D6 | 缺陷修补 | `.batch-runs__num` | apps/platform/app/pages/batch-runs.vue:713 |
| D6 | 缺陷修补 | `.repos__col-credential` | apps/platform/app/pages/repos/index.vue:550 |
| D6 | 缺陷修补 | `.scans__num` | apps/platform/app/pages/scans.vue:846 |
| G1 | 能力缺口 | `.caomei-data-table__table td.caomei-data-table__td` | apps/platform/app/pages/pr-checks.vue:645 |
| G1 | 能力缺口 | `.caomei-data-table__table th.caomei-data-table__th),` | apps/platform/app/pages/pr-checks.vue:644 |
| G1 | 能力缺口 | `.caomei-tag__content` | apps/platform/app/pages/alerts.vue:639,654 |
| G1 | 能力缺口 | `.caomei-tag__content),` | apps/platform/app/pages/alerts.vue:638 |

#### dependfix · 变量覆盖（14 行 / 13 组）

| 理由码 | 归类 | 目标 | 命中（文件:行） |
| :-: | :-: | :--- | :--- |
| B4 | 品牌化 | `--caomei-button-bg` | apps/platform/app/assets/styles/_caomei-tokens.scss:98 |
| B4 | 品牌化 | `--caomei-button-fg` | apps/platform/app/assets/styles/_caomei-tokens.scss:99 |
| B4 | 品牌化 | `--caomei-color-bg` | apps/platform/app/assets/styles/_caomei-tokens.scss:65 |
| B4 | 品牌化 | `--caomei-color-bg-elevated` | apps/platform/app/assets/styles/_caomei-tokens.scss:66 |
| B4 | 品牌化 | `--caomei-color-border` | apps/platform/app/assets/styles/_caomei-tokens.scss:69 |
| B4 | 品牌化 | `--caomei-color-control-border` | apps/platform/app/assets/styles/_caomei-tokens.scss:74 |
| B4 | 品牌化 | `--caomei-color-primary` | apps/platform/app/assets/styles/_caomei-tokens.scss:59 |
| B4 | 品牌化 | `--caomei-color-primary-text` | apps/platform/app/assets/styles/_caomei-tokens.scss:53,78 |
| B4 | 品牌化 | `--caomei-color-text` | apps/platform/app/assets/styles/_caomei-tokens.scss:67 |
| B4 | 品牌化 | `--caomei-color-text-muted` | apps/platform/app/assets/styles/_caomei-tokens.scss:68 |
| B4 | 品牌化 | `--caomei-progress-spinner-size` | apps/platform/app/pages/index.vue:58 |
| B4 | 品牌化 | `--caomei-select-max-width` | apps/platform/app/assets/styles/_caomei-tokens.scss:36 |
| B5 | 品牌化 | `--caomei-date-picker-max-width` | apps/platform/app/assets/styles/_caomei-tokens.scss:44 |

## 4. 计数对账

### 4.1 按库 / 类别

| 下游 | 类别 | 命中行 | 品牌化 | 缺陷修补 | 能力缺口 | 不参与判定 | 非规则行 |
| :--- | :--- | :-: | :-: | :-: | :-: | :-: | :-: |
| `momei` | `:deep()` | 184 | 59 | 41 | 32 | 25 | 27 |
| `momei` | `!important` | 32 | 0 | 7 | 2 | 23 | 0 |
| `momei` | 变量覆盖 | 84 | 84 | 0 | 0 | 0 | 0 |
| `caomei-auth` | `:deep()` | 17 | 8 | 1 | 3 | 4 | 1 |
| `caomei-auth` | `!important` | 163 | 0 | 1 | 0 | 158 | 4 |
| `caomei-auth` | 变量覆盖 | 42 | 39 | 0 | 3 | 0 | 0 |
| `dependfix` | `:deep()` | 9 | 0 | 4 | 5 | 0 | 0 |
| `dependfix` | 变量覆盖 | 14 | 14 | 0 | 0 | 0 | 0 |
| **合计** | — | **545** | **204** | **54** | **45** | **210** | **32** |

校验：每行「品牌化 + 缺陷修补 + 能力缺口 + 不参与判定 + 非规则行」等于命中行数；合计 204 + 54 + 45 + 210 + 32 = 545。

### 4.2 判定分布

| 判定 | 行数 | 说明 |
| :--- | :-: | :--- |
| 下游可自行覆盖 | 215 | 品牌化 204（含 44 行已披露变量）+ `field-shell` 既有契约承接 10（§5.6）+ `resize` 属性出口 1（§5.4） |
| 本仓应改 | 88 | 缺陷修补 54 + 能力缺口 45 = 99，减上述 10（§5.6）+ 1（§5.4）= 11 行既有出口 |
| 无需动作 | 242 | 不参与判定 210 + 非规则行 32 |
| 待复核 | 0 | 无静默豁免：每条命中均有归类与判定 |

### 4.3 关键读数

- **`caomei-auth` 的 163 行 `!important` 中 158 行与 caomei-ui 无关**：`styles/_dark-mode.scss`（83 行）与各页面暗色块针对的是宿主自有类（`.auth-card` / `.form-label` 等），`styles/_dark-mode.scss` 全文 0 处出现 `caomei` 字样。该库唯一打向本仓组件的 `!important` 是 `styles/_form.scss:170`（`.caomei-button.social-btn:hover` 的边框），复算方法见 §1 的选择器归属命令。
- **`momei` 的 `D1` 实测 41 行，不是全部 `:deep` 命中**：41 行的目标确为 caomei 组件根（Button / SplitButton 等，如 `components/app-header.vue:775,777,778`、`components/auth-card.vue:130`）；另有 22 行目标为宿主自有元素或宿主自有子组件（`.installation-wizard__*` 19 行、`.form-field`、`.license-name`、`.app-logo__title` 各 1 行），已改判 `N4`；`dependfix` 的 4 行是 DataTable 列 class 注入单元格，单列 `D6`。
- **注释行不复用总数**：`momei` 27 行非规则行中，25 行是 `/* caomei-ui 1.4.0：Button 为 fragment root … */` 注释里带 `:deep()` 字样的收尾行（该注释全文 26 行，其中 1 行不含 `:deep(`），另 2 行为其他说明；复算 `git grep -c 'Button 为 fragment root' b9179e81 -- '*.vue' '*.scss'` 合计 26。
- **变量覆盖的缺口只有「既未声明也未披露」这一种**：涉及这 15 个变量的覆盖行共 47 行，其中 **44 行（12 个变量）已在组件页「样式定制」表披露**（`card` / `data-table` / `date-picker` / `multi-select` / `avatar` / `button` 六页，逐变量复算见 §1 披露命令），按本仓冻结口径属「已披露覆盖钩子」，下游覆盖即生效，不构成缺口；仅 **3 行（`--caomei-form-item-gap` / `-label-font-size` / `-message-font-size`）既未在 `theme.css` 声明、也未在组件页披露**，才是真缺口（§5.1）。「`theme.css` 未集中声明」本身不是缺陷判据——`--caomei-data-table-row-bg` 等同样只在组件内 `var()` 回退。

## 5. 本仓跟进清单（M2 / Backlog 输入）

### 5.1 G3：真缺口 3 行（补声明 + 披露）；另 44 行属可选声明批次

| 项 | 行数 | 变量 | 判定与落点 |
| :--- | :-: | :--- | :--- |
| 真缺口 | 3 | `--caomei-form-item-gap` / `-label-font-size` / `-message-font-size` | **本仓应改**：组件已消费但既未在 `theme.css` 声明、也未在组件页「样式定制」表披露。落 M2-3 同批补「声明 + 文档披露」，不改默认取值 |
| 已披露钩子 | 44 | `--caomei-card-{bg,border,radius,shadow}`（9）、`--caomei-data-table-{border,head-bg,pagination-justify}`（24）、`--caomei-date-picker-max-width`（5）、`--caomei-multi-select-max-width`（3）、`--caomei-avatar-{bg,color}`（2）、`--caomei-button-wrap-line-height`（1） | **下游可自行覆盖**：已在组件页披露、属冻结的已披露覆盖钩子。仅「是否在 `theme.css` 集中声明默认值」可作可选整理，登记 Backlog 候选需用户授权，**不在本阶段实施** |

口径：只补「声明 + 披露」，不改变默认取值，不新增行为；DataTable 相关变量属冻结面，本阶段不动。

### 5.2 D1：多根组件的 scoped 契约（42 行）

- 现象：`CaomeiButton` 以 `<component :is>`（`Passthrough` / `CaomeiTooltip`）作根，父组件 scoped 选择器无法命中其根节点，必须 `:deep()`。实测 D1 = `momei` 41 行 + `caomei-auth` 1 行（`.sso-button`）；下游 `momei` 已在 25 行注释里固化该结论。
- 判定：**本仓应改**，但动作限定为**契约与文档**——在设计规范写明「多根 / 动态根组件在父级 scoped 中必须用 `:deep()` 或改用 `class` 传递」，并把该写法列为受支持用法；是否改为单根渲染属结构改动，超出本阶段最小改动范围，留 Backlog 候选待用户裁定。
- 落点：M2-2 迁移同批补文档（`docs/design/design-spec.md` 的样式契约节）。

### 5.3 D2 / D5：禁用态与按钮表面无 token（4 行）

- `momei` `ai-image-generator.vue:757-759` 在 `:deep(.ai-generator__btn-generate)` 的 `:disabled` 上用 `!important` 覆盖背景 / 前景 / 边框；`caomei-auth` `styles/_form.scss:170` 在 `.caomei-button.social-btn:hover` 上用 `!important` 覆盖边框。
- 判定：**本仓应改**，落 **M2-3 Button 表面一致性**——禁用态与 hover 边框需有可覆盖 token，否则下游只能 `!important`。

### 5.4 D3 / D4：属性与样式层级缺口（4 行，其中 1 行已收窄）

- `momei` `pages/admin/snippets/capture.vue:277`：在 `:deep(.caomei-textarea__control)` 上用 `resize: none !important`。**判定收窄为「下游可自行覆盖」**：本仓 Textarea 已有公开 `resize` 属性（`src/components/textarea/textarea.vue:16` 默认 `'vertical'`、`:44` 按 `autoResize` 应用；`docs/components/textarea.md:38` 已写明），写法可改为 `<CaomeiTextarea resize="none">`。**不落 M2-3**。
- `momei` `pages/admin/snippets/index.vue:316-318`：Paginator 根上的宿主类需要 `!important` 才盖得住库样式（背景 / 边框 / 内边距）。属**样式层级 / 特异性契约**问题，不在 M2 现有条目范围内，登记 Backlog 候选需用户授权。

### 5.5 G1 / G2：内部件钩子与覆盖层（42 行，其中 10 行已由既有契约承接）

- 高频内部件命中（同类合并，逐行见 §3）：`.caomei-tag__content`、`.caomei-data-table__td` / `__table`、`.caomei-button__content` / `__icon` / `__label`，以及 Tabs / Card / Stepper / SplitButton 的内件。
- 判定：42 行中 32 行为**本仓应改**；另 10 行（Input / Textarea / Select 内件）由既有 `--caomei-field-*` 契约承接，判为下游可自行覆盖（§5.6）。本仓侧只交付「可覆盖钩子清单」：M2-3 验收已要求该清单，本表即其输入；**不在本阶段逐组件新增类契约**。
- `G2` 两条（覆盖层内宿主 slot 内容被组件样式层压过）落 M3-1：纳入视觉基线装置的判别用例，避免后续 `Image` 覆盖层改动回退。

### 5.6 既有契约可承接项（判定收窄，10 行）

Input / Textarea / Select 共用 `src/styles/field-shell.css` 的 `field-shell` 契约（该文件自带「组件可覆盖 `--caomei-field-*` 变量实现定制」的口径），边框宽度 / 颜色、圆角、背景、内边距、文字色、高度均可由变量承接。因此下列 10 行虽在 §3 记为 `G1`（命中内件是事实），**下游可自行覆盖**，M2-3 只需在钩子清单里给出等价写法，不新增同类变量：

| 目标 | 命中 |
| :--- | :--- |
| `.caomei-input__control` / `::placeholder` | `momei` `components/app-search.vue:188,197` |
| `.caomei-textarea__control` | `momei` `components/admin/snippets/snippet-edit-dialog.vue:258`、`snippet-quick-capture.vue:231`、`pages/admin/snippets/capture.vue:272` |
| `.caomei-select__field` | `momei` `components/admin/content-language-switcher.vue:52`、`components/admin/marketing-campaign-form.vue:378`、`components/admin/settings/notification-delivery-log-list.vue:463`、`components/commercial-link-dialog.vue:183`；`caomei-auth` `components/base/phone-input-v2.vue:116` |

边界：`pages/admin/snippets/capture.vue:277` 的 `resize` 一行按 §5.4 归 `D3`，由 `resize` 属性承接，不计入本表。

### 5.7 D6：DataTable 列 class 注入（4 行）

- 现象：`dependfix` 用列配置的 `headerClass` / `bodyClass` 给单元格挂宿主类（如 `alerts.vue` 的 `alerts__num`），单元格由 DataTable 渲染，宿主 scoped 打不到，只能 `:deep()`。
- 判定：**本仓应改（文档化）**——与 `D1` 同一类契约问题，随 §5.2 的设计规范节一并写明「列 class 注入后的样式需 `:deep()`，或改用 `--caomei-data-table-*` 变量」，不新增类契约。
- 落点：M2-2 同批文档；DataTable 的变量面留 Backlog（V5）。

## 6. 边界

- 本记录只做静态归类，**未在浏览器复现**任何下游页面；`G2` / `D4` 的读码结论在 M3-1 装置里复核。
- 未取证的判断一律显式标注（§2.3），不存在「默认已对齐」的格子。
- 下游工作区未做任何写入：全部取证走 `git show` / `git grep` 对钉定提交的只读调用；`caomei-auth` 工作区现有的未提交改动不在本次取证对象（`styles/*.scss` 与 `components/*.vue` 干净）内。
