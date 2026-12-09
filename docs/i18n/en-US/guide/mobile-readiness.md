# Mobile readiness matrix

> For consumers and maintainers: every public component page with its 320 / 390 / 768 shape, fallback strategy and known limits. The **single source of truth** for behaviour is [Responsive design §3](/design/responsive) (Chinese); this page only maps it per page and records gaps.

## How this table is built

- Rows = **registered matrix pages** (currently **105 rows**), excluding the overview `index`, `composables`, `icons`, `locale` and `showcase`. The 11 pages added on 2026-12-03 (`picker` / `qrcode` / `splitter` / `statistic` / `sticky` / `tag-group` / `tour` / `tree` / `tree-select` / `tree-virtualizer` / `watermark`) complete the matrix.
- Data comes from **the §3 behaviour patterns plus a source-code check**; items not measured separately say so in the Known limits column instead of claiming a measurement.
- Viewports: 320 (an interior point of the sm step) / 390 (mobile matrix) / 768 (tablet matrix); desktop (≥1024) is noted only where the row differs.
- Counts: **66 rows** carry a §3 pattern (Source gives the number) and **39 rows** have no dedicated rule (container-driven, fixed or inline-block; see each row's degradation); the former 7 "source rule, not in §3" rows were back-filled into §3 #22 ~ #26 on 2026-11-23. The Toast height cap (`100vh` / `100dvh`) and the Image preview layer (`90vw` / `90vh`) do not form a separate behaviour pattern (other viewport-relative sizing is registered as #1 / #2 / #20) and follow the `dvh` wording and safe-area tokens in [Mobile and responsive](/en-US/guide/mobile).
- Count reconciliation: the registration estimate counted pages with page-level mobile prose (30 + 41 = 71); this table maps §3 patterns plus source rules and registers 105 rows (Phase 50 added SwipeAction / PullRefresh / InfiniteScroll / DragSort). The two sets differ; see the note at the end.
- Beyond the three matrix widths there is a **360 / 375 / 414 representative-resolution + desktop 1024** supplementary section (see “Supplementary readings” below) covering the 9 mobile members and 5 desktop-first pages; method and deviation log live in the [M2-1 record](/design/governance/2026-12-09-phase60-m2-1-mobile-multi-width).

## Matrix

| Component | 320 | 390 | 768 | Fallback | Known limits | Source |
| --- | --- | --- | --- | --- | --- | --- |
| `accordion` | Follows the container | Follows the container | Follows the container | No dedicated narrow-screen rule; width follows the container and overflow is the consumer’s to constrain | Layout measured at three widths; feel / real device not measured | No dedicated rule |
| `action-sheet` | min(90dvh, 420px); body scrolls | same | same | Bottom panel + safe area | — | §3 #20 |
| `alert` | Follows the container | Follows the container | Follows the container | No dedicated narrow-screen rule; width follows the container and overflow is the consumer’s to constrain | Layout measured at three widths; feel / real device not measured | No dedicated rule |
| `anchor` | Converges to the container; items stack vertically, hit target ≥24×24 | same | same | No dedicated narrow-screen rule: width follows the container; positioning comes from the scroll container and offsets | not measured separately | No dedicated rule |
| `auto-complete` | Panel = max(trigger, content) and ≤ available width | same | min-width = trigger width | Panel converges; options ellipsized | — | §3 #4 / #16 |
| `avatar` | Fixed size (24 / 32 / 40px tiers), does not scale with the viewport | same | same | Fixed-size element: position and spacing follow the container | — | §3 #15 |
| `back-top` | Fixed bottom-right, size from the button token | same | same | Fixed overlay: offsets add the safe-area tokens | Layout measured at three widths; feel / real device not measured | No dedicated rule |
| `badge` | Inline box: content width plus a minimum (sm / md are 16 / 20px, lg uses the control height-sm token); does not scale with the viewport | same | same | Laid out by content | Overflows by content in an extremely narrow container; never shrinks text | §3 #15 |
| `breadcrumb` | Hit area ≥24×24 (visual box unchanged) | same | — | Invisible extension | P0 / P1 / P2 delivered | §3 #16 |
| `button` | Follows the container | Follows the container | Follows the container | No dedicated narrow-screen rule; width follows the container and overflow is the consumer’s to constrain | Layout measured at three widths; feel / real device not measured | No dedicated rule |
| `button-group` | Toolbar wraps; group scrolls horizontally | group scrolls (≤1024) | Toolbar wraps (<1024); group scrolls | Wrap or scroll, members never clipped | — | §3 #7 |
| `calendar` | Inline, content-sized (about 198×213), does not scale with the viewport | same | same | No panel scroll fallback; overlay and scrolling belong to DatePicker | Overflows under a 198px container | §3 #6 |
| `card` | Adapts to the container | same | same | Follows the container | — | §3 #15 |
| `carousel` | Track follows the container width; with the default single slide each slide is 100% wide; navigators float above the content | same | same | No dedicated narrow-screen rule: carousel width follows the container, overflow is clipped by the track | not measured separately | No dedicated rule |
| `cascader` | Column container max-width = min(40rem, 80vw) with horizontal scroll | same | same | Converges to the available width (80vw applies to the column container) | — | §3 #24 |
| `cell` | Row height ≥44; single-line truncation; tabs share width | same | same | Touch density 52 | — | §3 #19 |
| `cell-group` | Row height ≥44; single-line truncation; tabs share width | same | same | Touch density 52 | — | §3 #19 |
| `chart` | Follows the container | Follows the container | Follows the container | No dedicated narrow-screen rule; width follows the container and overflow is the consumer’s to constrain | Layout measured at three widths; feel / real device not measured | No dedicated rule |
| `checkbox` | Fixed-size control box (16 / 18 / 20px tiers), laid out with content | same | same | Field width comes from the consumer’s container; hit area ≥24×24 | — | §3 #14 / #16（口径 · §3 未逐条登记） |
| `checkbox-group` | Vertical flex, width follows the container | same | same | Follows the container; options laid out by content | — | §3 #14（口径 · §3 未逐条登记） |
| `col` | Breakpoint span/offset/order overrides | same (sm wins) | same (md tier) | Narrow tiers override wide ones | — | §3 #18 |
| `collapsible` | Converges to the container; the trigger spans the row and panel content wraps | same | same | No dedicated narrow-screen rule: width follows the container, overflow is constrained by the consumer container | not measured separately | No dedicated rule |
| `color-picker` | min(260px, available width) | 260px | 260px | Fixed panel narrows | — | §3 #5 |
| `combobox` | Trigger is 100% wide, capped by `--caomei-combobox-max-width`; the panel is never narrower than the trigger and stays within the available width | same | same | Panel converges to available width and clips (ellipsis not implemented) | — | §3 #4 (wording; ellipsis not implemented) / #16 |
| `confirm-dialog` | Dialog narrows (100vw − 2×space-4) | same | min(90vw, 400px) | Width follows the viewport; footer wraps | — | §3 #1 |
| `context-menu` | Panel min-width 10rem, height capped by the available height and scrollable; no width cap | same | same | Only the height converges (`max-height` + `overflow: auto`); width is content-driven | Wide panels can overflow horizontally at 320 | No dedicated rule |
| `countdown` | Inline block, content does not wrap (`white-space: nowrap`) | same | same | Inline fixed-width content: overflows when the container is narrower, no font shrinking | not measured separately | No dedicated rule |
| `data-table` | Container scrolls horizontally; header stays on one line | same | column widths | Horizontal scroll | Body scrolls horizontally at 360 / 375 / 414 (326/270, 326/285, 326/324) and not at 1024; row-group / row-expander button box `scrollWidth/clientWidth` 19/14; card layout is the consumer’s job | §3 #9 / #16 |
| `data-view` | Follows the container | Follows the container | Follows the container | No dedicated narrow-screen rule; width follows the container and overflow is the consumer’s to constrain | Layout measured at three widths; feel / real device not measured | No dedicated rule |
| `date-picker` | Panel stays in the viewport, scroll fallback | same | content-sized | Available width / height + scroll | Inline calendar overflows under 198px container | §3 #6 |
| `descriptions` | Forced single column ≤640 | Forced single column ≤640 | Multiple columns | Media query switches to one column | — | §3 #26 |
| `dialog` | Dialog narrows (100vw − 2×space-4) | same | min(90vw, preset width) | Width follows the viewport; footer wraps | — | §3 #1 / #17 |
| `divider` | Follows the container | Follows the container | Follows the container | No dedicated narrow-screen rule; width follows the container and overflow is the consumer’s to constrain | Layout measured at three widths; feel / real device not measured | No dedicated rule |
| `drawer` | Inline min(90vw, size); bottom min(90vh, size, visual viewport) | same | same | Narrows by viewport ratio; bottom lifts with the soft keyboard | Keyboard coverage simulated, not on a real device | §3 #2 |
| `dropdown-menu` | Panel ≤ available width; long options ellipsized | same | content-driven (min-width 9rem) | Panel stays within available width | — | §3 #3 |
| `drag-sort` | Width follows the container; move buttons do not shrink, handle compression is up to the slot content | same | same | Touch long-press starts dragging; keyboard uses the move buttons | Layout measured at three widths; feel / real device not measured | No dedicated rule (gesture layer) |
| `editable` | Inline flex, capped at 100%; preview text uses `overflow-wrap: anywhere` | same | same | Text wraps, no horizontal overflow | — | No dedicated rule |
| `empty` | Title / description wrap, no horizontal overflow | same | same | Only padding tightens | — | §3 #21 |
| `file-upload` | File name min-width:0 + ellipsis | same | same | Long text ellipsized | — | §3 #13 |
| `float-label` | Width 100%, follows the container; no max-width | same | same | Follows the container | — | §3 #14（口径 · §3 未逐条登记） |
| `form` | Width 100%, follows the container; no max-width | same | same | Follows the container | — | §3 #14（口径 · §3 未逐条登记） |
| `hover-card` | Panel max-width = min(20rem, available width) | same | same | Converges to available width | — | §3 #23 |
| `image` | Adapts to the container | same | same | Follows the container | — | §3 #15 |
| `infinite-scroll` | Sentinel triggers loading when it enters the viewport; the status area follows the content | same | same | Does not own scrolling: the consumer provides the scroll container | Layout measured at three widths; feel / real device not measured | No dedicated rule (does not own the gesture layer) |
| `language-switcher` | Trigger width follows content; the current name is ellipsised past 12rem; the menu lists candidates | same | same | Text ellipsis in the trigger, menu width from content | — | No dedicated rule |
| `list` | Follows the container | same | same | No dedicated narrow rule: width follows the container; rows are Cells or custom markup | Layout measured at three widths; feel / real device not measured | No dedicated rule |
| `input` | Width 100%, follows the container; no max-width | same | same | Follows the container | — | §3 #14 / #16 |
| `input-group` | Width 100%, follows the container; no max-width | same | same | Follows the container | — | §3 #14（口径 · §3 未逐条登记） |
| `input-number` | Width 100%, default cap `--caomei-input-number-max-width` (12rem) | same | same; touch density removes the cap | Stops stretching past the cap; fills the container under `data-density="touch"` | — | §3 #14 |
| `input-otp` | width:100%, capped by the container | same | same | Follows the container (wraps when over-wide) | — | §3 #14（口径 · §3 未逐条登记） |
| `menu` | Follows the container | Follows the container | Follows the container | No dedicated narrow-screen rule; width follows the container and overflow is the consumer’s to constrain | Layout measured at three widths; feel / real device not measured | No dedicated rule |
| `menubar` | Root is a single-line flex with no wrapping; dropdown panels use min-width min(9rem, available width), max-width within the available width and scroll within the available height | same | same | Root overflows horizontally when the container is narrower (consumer scroll container); panels stay within the available width and only scroll in height | not measured separately | §3 #3 (wording; ellipsis not implemented) |
| `message` | Adapts to the container | same | same | Follows the container | — | §3 #15 / #16 |
| `multi-select` | Panel = max(trigger, content) and ≤ available width | same | min-width = trigger width | Panel converges; options ellipsized | — | §3 #4 / #16 |
| `nav-bar` | Follows the container | Follows the container | Follows the container | No dedicated narrow-screen rule; width follows the container and overflow is the consumer’s to constrain | No overflow at 360 / 375 / 414 / 1024; at 360 / 375 / 414 the title / bar width ratio is 54.7% ~ 56.6% (≤60% cap), ellipsis applies, trailing actions stay inside | No dedicated rule |
| `notice-bar` | Follows the container; long text wraps | same | same | No dedicated narrow rule: the action area and close button never shrink | No page overflow at 320 / 390 / 768 and 360 / 375 / 414 / 1024 (measured); with an action area the body wraps to 2 lines at 360 / 375 and 1 line at 414 / 1024, the action area stays 54px; the close button's 24px hit area comes from a pseudo-element | No dedicated rule |
| `navigation-menu` | Root is a single-line flex with no wrapping; the viewport takes its content width and height with `overflow: hidden` | Root does not wrap; narrow containers rely on the consumer scroll container | same | Width and height are content-driven; overflow is clipped by the viewport | not measured separately | No dedicated rule |
| `notification-panel` | Panel width min(320px, available width); the list scrolls vertically | same | same | Viewport-relative width plus inner scrolling | No overflow at 360 / 375 / 414 / 1024; trigger 39/36 is the unread badge overflow, the sr-only label is not clipping | No dedicated rule |
| `page-header` | Title and description wrap; actions move below the title | same | Title and actions on one row (when width allows) | Converges to the container (flex wrap) | No overflow at 360 / 375 / 414 / 1024; actions wrap at narrow widths | No dedicated rule |
| `paginator` | Wraps automatically | same | single line | Wraps | — | §3 #11 |
| `password` | Field width 100%, follows the container | same | same | Follows the container; no viewport max-width token | — | §3 #14（口径 · §3 未逐条登记） |
| `picker` | Fixed 6rem column width × column count (≈216px for 2) | ≈330px for 3 columns, fits | same | No dedicated narrow-screen rule; fixed column width, so reduce columns or constrain the container | 3 columns overflow at 320 | No dedicated rule |
| `pinch-zoom` | Gesture area follows container width, height from `--caomei-pinch-zoom-height` (320px) | Same | Same | `touch-action: none` on the gesture area owns zoom and pan; the image shrinks to the container's `max-width / max-height` | Real touch feel not measured separately | No dedicated rule |
| `popconfirm` | Panel width = min(20rem, available width) | same | same | Converges to available width | — | §3 #23 |
| `popover` | Panel max-width = min(20rem, available width), scrollable | same | same | Portal panel converges to available width | — | §3 #23 |
| `progress-bar` | Follows the container | Follows the container | Follows the container | No dedicated narrow-screen rule; width follows the container and overflow is the consumer’s to constrain | Layout measured at three widths; feel / real device not measured | No dedicated rule |
| `progress-spinner` | Follows the container | Follows the container | Follows the container | No dedicated narrow-screen rule; width follows the container and overflow is the consumer’s to constrain | Layout measured at three widths; feel / real device not measured | No dedicated rule |
| `pull-refresh` | Root is the scroll container; pull distance is clamped to `max` | same | same | Leaves native scrolling alone unless at the top; `overscroll-behavior-y: contain` | Layout measured at three widths; feel / real device not measured | No dedicated rule (gesture layer) |
| `search-bar` | follows the container | same | same | No dedicated narrow rule: the input row uses `min-width: 0` and the cancel button keeps its content width | Layout measured at three widths; feel / real device not measured | No dedicated rule |
| `qrcode` | Fixed size (160px by default via `size`), does not scale with the viewport | same | same | Fixed-size element; position and spacing follow the container | Overflows when larger than the container; constrain it on the consumer side | §3 #15 |
| `radio-group` | Block-level flex; width follows the container, options laid out by content | same | same | Follows the container; the optional button group wraps (`row wrap`) | — | §3 #14 / #16（口径 · §3 未逐条登记） |
| `rating` | Inline box: icons laid out by size × count; does not stretch | same | same | By content; icons keep their size in narrow containers | — | §3 #14（口径 · §3 未逐条登记） |
| `result` | Follows the container | Follows the container | Follows the container | No dedicated narrow-screen rule; width follows the container and overflow is the consumer’s to constrain | Layout measured at three widths; feel / real device not measured | No dedicated rule |
| `rich-text-editor` | Follows the container | Follows the container | Follows the container | No dedicated narrow-screen rule; width follows the container and overflow is the consumer’s to constrain | Layout measured at three widths; feel / real device not measured | No dedicated rule |
| `row` | Breakpoint span/offset/order overrides | same (sm wins) | same (md tier) | Narrow tiers override wide ones | — | §3 #18 |
| `select` | Panel = max(trigger, content) and ≤ available width | same | min-width = trigger width | Panel converges; options ellipsized | — | §3 #4 / #16 |
| `select-button` | Options wrap, share the row, no vertical clipping | same as mobile | Wraps and shares the row (≤768) | Wrap + auto height; desktop one line of equal widths | Very long options still overflow at 320 | §3 #8 |
| `skeleton` | Adapts to the container | same | same | Follows the container | — | §3 #15 |
| `slider` | width:100%, 120px track floor | same | same | Follows the container | Track overflows under a 120px container | §3 #14 / #16 |
| `split-button` | Toolbar wraps; group scrolls horizontally | group scrolls (≤1024) | Toolbar wraps (<1024); group scrolls | Wrap or scroll, members never clipped | — | §3 #7 |
| `splitter` | Root fills width/height; panels use `min-width: 0` + inner scrolling | same | same | Follows the container; panes compress by ratio and scroll internally | Readability at extreme widths depends on the minimum ratio | No dedicated rule |
| `statistic` | Width follows the container; the value wraps via `overflow-wrap: anywhere` | same | same | Long values wrap instead of overflowing | — | §3 #15 |
| `stepper` | Compresses with the container (no auto direction) | same | equal-width horizontal | Consumer switches to vertical | No automatic direction change; degrades in very narrow containers (not fixed for now, see Backlog §1.5) | §3 #10 |
| `sticky` | Width follows the container; `position: sticky` is bounded by its containing block | same | same | No dedicated narrow-screen rule; the offset comes from `--caomei-sticky-offset` and width is unchanged | Layout measured at three widths; feel / real device not measured | No dedicated rule |
| `swipe-action` | Content follows the horizontal gesture; action width comes from the content | same | same | Vertical scrolling wins: an axis rejection hands control back to the page; keyboard focus opens the side | Layout measured at three widths; feel / real device not measured | No dedicated rule (gesture layer) |
| `switch` | Fixed 40×22 visual box with a ≥24×24 hit area | same | same | Follows the container | — | §3 #14 / #16（口径 · §3 未逐条登记） |
| `tabbar` | Row height ≥44; single-line truncation; tabs share width | same | same | Touch density 52 | No page overflow at 320 / 390 / 768 and 360 / 375 / 414 / 1024 (measured); 4 tabs share width evenly (360: 62.5 / 270 to 1024: 115 / 480); the badge overflows the icon corner without widening the item | §3 #19 |
| `tabs` | List scrolls horizontally | same | single line | Horizontal scroll | — | §3 #12 |
| `tag` | Content-sized (inline) | same | same | No wrapping or scrolling; truncates on one line with a hover tooltip when the parent constrains the width | — | §3 #15 / #16 |
| `tag-group` | Chips wrap and each chip ellipsizes; `max-width: 100%` | same | same | Chips wrap + per-chip truncation; delete targets ≥24×24 | — | §3 #14 (scope · not itemised in §3) / #16 |
| `tags-input` | width:100%, capped by the container | same | same | Follows the container (tags wrap) | — | §3 #14 / #16（口径 · §3 未逐条登记） |
| `textarea` | width:100%, capped by the container | same | same | Follows the container | — | §3 #14（口径 · §3 未逐条登记） |
| `time-picker` | Panel converges to available width / height, scrollable | same | same | Portal panel converges to available size | — | §3 #25 |
| `timeline` | Follows the container | Follows the container | Follows the container | No dedicated narrow-screen rule; width follows the container and overflow is the consumer’s to constrain | Layout measured at three widths; feel / real device not measured | No dedicated rule |
| `toast` | Fixed overlay, width min(24rem, 100% − 2×offset) | same | same | Max height 100dvh − 2×offset (minus safe areas), content scrolls inside | Layout measured at three widths; feel / real device not measured | No dedicated rule |
| `toggle-button` | Follows the container | Follows the container | Follows the container | No dedicated narrow-screen rule; width follows the container and overflow is the consumer’s to constrain | Layout measured at three widths; feel / real device not measured | No dedicated rule |
| `toolbar` | Toolbar wraps; group scrolls horizontally | Toolbar wraps (<1024); group scrolls (≤1024) | Toolbar wraps (<1024); group scrolls | Wrap or scroll, members never clipped | — | §3 #7 |
| `tooltip` | Panel max-width = min(20rem, available width) | same | same | Converges to available width | — | §3 #23 |
| `tour` | Card `min(20rem, 100% − 2×space-4)`, same height cap, scrolls inside | same | same | Fixed overlay card insets to the viewport and scrolls internally | Layout measured at three widths; feel / real device not measured | §3 #23 (scope · fixed overlay) |
| `transfer` | Stacks vertically (two columns → one) | stacked | two columns | Single column ≤640 + actions in a row; lists keep 10–16rem internal scroll | — | §3 #22 |
| `tree` | Width follows the container; per-level indent and label ellipsis | same | same | Long labels ellipsize; row height follows the control step | Very deep nesting squeezes the label | §3 #13 |
| `tree-select` | Field fills the width; panel `min-width: 12rem`, `max-height: 16rem`, scrolls | same | same | Field follows the container; panel fits the available width/height | Panel min-width is 12rem, bounded by the available width | §3 #4 / #25 |
| `tree-virtualizer` | Fixed root height (20rem by default) + inner scrolling; row height from `itemHeight` | same | same | Fixed-height virtual scrolling; per-level indent + label ellipsis | Height must be given explicitly; defaults to 20rem | §3 #13 |
| `virtual-list` | Root height from `height` (20rem by default) with inner scrolling; row height from `item-height` / `estimate-size` | same | same | Fixed-height virtual scrolling; hover scrollbar takes no width | Layout measured at three widths; feel / real device not measured | No dedicated rule |
| `watermark` | Width follows the container; the overlay covers via `inset: 0` | same | same | No dedicated narrow-screen rule; width follows the container and overflow is the consumer’s to constrain | Layout measured at three widths; feel / real device not measured | No dedicated rule |

## Supplementary readings (360 / 375 / 414 / desktop)

> Supplements the three-width matrix (320 / 390 / 768) with the 360 / 375 / 414 representative resolutions and desktop 1024. Measured: page-level horizontal overflow, element clipping and hit-target box readings; it does not replace the main matrix rows. Re-run: `pnpm exec vitepress dev docs --port 5206` then `node scripts/audit/mobile-matrix.mjs http://localhost:5206 --widths=360,375,414,1024 --components=<comma separated pages>`.

| Component | 360 | 375 | 414 | 1024 | Readings |
| --- | :-: | :-: | :-: | :-: | :--- |
| `action-sheet` | ok | ok | ok | ok | `scrollWidth === clientWidth`, no clipping |
| `drag-sort` | ok | ok | ok | ok | `scrollWidth === clientWidth`, no clipping |
| `nav-bar` | ok | ok | ok | ok | With a long injected title the title / bar width ratio is 54.7% / 55.6% / 56.6% (≤60% cap), ellipsis applies, trailing actions stay inside |
| `notice-bar` | ok | ok | ok | ok | With an action area the body wraps to 2 lines at 360 / 375 and 1 line at 414 / 1024; the action area stays 54px; close button box `scrollWidth/clientWidth` 19/13 (24px hit area from a pseudo-element) |
| `pinch-zoom` | ok | ok | ok | ok | `scrollWidth === clientWidth`, no clipping |
| `pull-refresh` | ok | ok | ok | ok | `scrollWidth === clientWidth`, no clipping |
| `search-bar` | ok | ok | ok | ok | `scrollWidth === clientWidth`, no clipping |
| `swipe-action` | ok | ok | ok | ok | `scrollWidth === clientWidth`, no clipping |
| `tabbar` | ok | ok | ok | ok | 4 items split evenly: 62.5 / 270, 66.3 / 285, 76 / 324, 115 / 480; the badge overflows without widening items (30/22) |
| `page-header` | ok | ok | ok | ok | Title and description wrap; actions move below the title at narrow widths |
| `notification-panel` | ok | ok | ok | ok | Trigger 39/36 (unread badge overflows); sr-only label not counted as clipping |
| `language-switcher` | ok | ok | ok | ok | `scrollWidth === clientWidth`, no clipping |
| `toolbar` | ok | ok | ok | ok | Wraps or scrolls within groups; members never clip |
| `data-table` | ok | ok | ok | ok | Body scrolls horizontally at 360 / 375 / 414 (326/270, 326/285, 326/324) and stops at 1024; row-group / row-expander button box `scrollWidth/clientWidth` 19/14 |

## Known gaps and usage advice

- The 39 rows without a dedicated rule: readability for container-driven and inline-block rows depends on your container, while fixed rows depend on the viewport, so self-test the key pages at 320.
- The former 7 "source rule, not in §3" registration gaps were back-filled into §3 on 2026-11-23: `transfer` (#22), `popover` / `popconfirm` / `tooltip` (#23), `cascader` (#24), `time-picker` (#25) and `descriptions` (#26); the Source column now points at pattern numbers. Adding a component page from now on requires updating this table, and §3 when that component has a dedicated behaviour.
- Intentional inner scrolling: ButtonGroup / SplitButton / Tabs / DataTable (container scrolls horizontally, members are never clipped).
- Consumer responsibilities: DataTable card layout, full-screen Dialog, Stepper direction change, over-long option widths.
- Touch targets (§3 #16) are marked on the rows they cover; unmarked components are outside that pattern.

## Note on the figures

- The registration estimate (30 / 41) counted pages whose body contains mobile prose; these counts cover §3 patterns plus source rules. The two sets differ, hence the different totals.
- Adding a component page requires updating this table (one row) and §3 (when it has a dedicated behaviour); the row set can be reconciled with a script (all `docs/components/*.md` minus five non-component pages).

## Related

- [Responsive design §3 narrow-screen matrix](/design/responsive) (Chinese)
- [Mobile and responsive](/en-US/guide/mobile) — breakpoints, safe areas, the touch density axis and self-checks
- [Mobile guide §Per-component adaptation notes](/en-US/guide/mobile#per-component-adaptation-notes) — enter per-component notes from the guide side
