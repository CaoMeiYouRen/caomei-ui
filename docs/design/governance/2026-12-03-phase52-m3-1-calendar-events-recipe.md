# Phase 52 M3-1：日历事件视图配方（不命中路径）

> 时间：2026-12-03
> 性质：**配方记录**，不实现组件、不改公共 API。M2-1 判定四项移动候选均不满足三条标准，本条目按登记批次的不命中路径，为最高优先候选 `Calendar` 事件视图补可复算配方，并回填 [Backlog](../../plan/backlog.md) §1.5。
> 前置：[Phase 52 M2-1 页面级取证](./2026-12-03-phase52-m2-1-mobile-page-evidence.md)；标准来源：[移动端支持范围评估](./2026-11-22-mobile-support-scope-evaluation.md) §2.1。

## 1. 选择依据

按登记批次 §2 的排序口径「页面数 → 复用次数 → 实现成本」：

| 候选 | 页面数 | 复用 | 结论 |
| :--- | --: | :--- | :--- |
| `Calendar` 事件视图 | 1（`momei` `/admin/calendar`） | `momei` 单仓单页，自研 416 行 | **最高优先**，本记录补配方 |
| `Signature` | 0 | — | 无配方对象，维持条件触发 |
| `IndexBar` | 0 | — | Backlog 已登记配方优先，不重复出配方 |
| `SwipeNavigate` | 0 | — | 契约已存在，不重复出配方 |

## 2. 配方边界

- **适用**：只读的月 / 周事件排布（每天若干条标题，点击进入详情），数据为**日期分组**；用于移动端窄屏与桌面管理端共用的只读视图。
- **不适用**（须升级为独立组件，并另立数据契约）：
  - 全天 / 跨天 / 多时区事件排布（需要列布局与时间轴，本配方只按「日期」分组，不定位到时刻）；
  - 重复事件（RRULE）、拖拽改期、事件编辑；
  - 小时级日视图 / 时间网格。
- **与 `CaomeiCalendar` 的边界**：`CaomeiCalendar` 是**日期选择**（值语义、键盘选择、范围 / 月份 / 年份模式）；本配方是**只读事件展示**，不复用选择态与 `v-model`，两者不要互相嵌套。

## 3. 数据契约

```ts
interface CalendarEventItem {
  id: string
  title: string
  /** 展示用语气，映射到 chip 配色；不参与排序 */
  tone?: 'neutral' | 'primary' | 'success' | 'warning' | 'danger'
}

interface CalendarEventDay {
  /** YYYY-MM-DD（本地日期，不做时区换算） */
  date: string
  items: CalendarEventItem[]
}
```

- 只接受**已按日期分组**的数据；跨天事件由调用方在数据层拆成多天，或改用独立组件。
- `date` 使用 `YYYY-MM-DD` 字符串比较，避免 `Date` 在 SSR / 时区下的序列化差异。
- 单日超过 2 条时只渲染前 2 条并显示 `+N`；完整列表由点击日格进入详情页承载（不在本配方内展开）。

## 4. 结构（Vue 3 + `<script setup>`）

```vue
<template>
  <section class="calendar-events" aria-label="日历事件">
    <header class="calendar-events__toolbar">
      <CaomeiButton icon-only variant="ghost" tone="neutral" rounded label="上一月" @click="shift(-1)">
        <template #icon><ChevronLeft :size="16" /></template>
      </CaomeiButton>
      <strong class="calendar-events__title">{{ title }}</strong>
      <CaomeiButton icon-only variant="ghost" tone="neutral" rounded label="下一月" @click="shift(1)">
        <template #icon><ChevronRight :size="16" /></template>
      </CaomeiButton>
    </header>

    <div class="calendar-events__weekdays" aria-hidden="true">
      <span v-for="day in weekdays" :key="day">{{ day }}</span>
    </div>

    <ol class="calendar-events__grid">
      <li
        v-for="cell in cells"
        :key="cell.date"
        class="calendar-events__cell"
        :class="{ 'calendar-events__cell--muted': !cell.inMonth, 'calendar-events__cell--today': cell.today }"
        :aria-label="`${cell.label}，${cell.items.length} 个事件`"
      >
        <span class="calendar-events__date">{{ cell.day }}</span>
        <button
          v-for="item in cell.items.slice(0, 2)"
          :key="item.id"
          type="button"
          class="calendar-events__chip"
          :data-tone="item.tone ?? 'primary'"
          @click="emit('open', item.id)"
        >{{ item.title }}</button>
        <span v-if="cell.items.length > 2" class="calendar-events__more">+{{ cell.items.length - 2 }}</span>
      </li>
    </ol>
  </section>
</template>
```

要点：

- 事件 chip 用 `<button type="button">` 而不是 `<span>`：可聚焦、可读屏、触屏有原生点击语义；不可点击时改回 `<span>`。
- 日格用 `<li>` 列表（不用 `role="grid"`）：本配方没有单元格内的二维键盘导航，`grid` 角色会承诺不存在的交互；日期作为 `aria-label` 前缀，星期表头 `aria-hidden`。
- `+N` 不放可点击行为；需要展开时由日格进入详情页，避免在移动端弹层里再开弹层。

## 5. 样式（响应式核心）

```css
.calendar-events__grid {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 1px;
  margin: 0;
  padding: 0;
  list-style: none;
  border: 1px solid var(--caomei-color-border);
  background: var(--caomei-color-border);
}

.calendar-events__cell {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;              /* 关键：允许 1fr 收缩，避免长标题撑破列 */
  min-height: 88px;
  padding: var(--caomei-space-1);
  overflow: hidden;
  background: var(--caomei-color-bg);
}

.calendar-events__chip {
  display: block;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  padding: 1px 4px;
  font-size: var(--caomei-font-size-xs);
  border: 0;
  border-radius: var(--caomei-radius-sm);
  text-align: start;
  background: var(--caomei-color-primary-soft, #dbeafe);
  color: var(--caomei-color-primary, #1e40af);
}

/* 窄屏：放弃 7 列，改为按卡片流排布的「日格列表」，不横向滚动 */
@media (width < 768px) {
  .calendar-events__weekdays { display: none; }
  .calendar-events__grid { grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); }
  .calendar-events__cell { min-height: 64px; }
}
```

- 7 列只在 ≥768px 成立；<768px 用 `auto-fill + minmax(150px, 1fr)` 自适应列数（320 → 2 列、767 → 5 列），**不引入横向滚动**。
- `min-width: 0` 与 `overflow: hidden` 同时保留：前者让列可收缩，后者兜住 chip 的省略号以外的溢出。
- 触屏点击目标：chip 自身高度不足 24px 时，放在 `data-density="touch"` 子树或用 `min-height: var(--caomei-touch-target-min)`，避免只靠文字命中。

## 6. 复算

在浏览器中渲染上述 CSS + 35 个日格，按五档读数（Chromium，`page.setContent`，2026-12-03）：

| 视口 | 列数 | 单格宽 | 标题省略号 | 横向溢出 |
| --: | --: | --: | :--: | --: |
| 320 | 2 | 158.5px | 生效 | 0 |
| 390 | 2 | 193.5px | 生效 | 0 |
| 767 | 5 | 152.2px | 生效 | 0 |
| 768 | 7 | 108.6px | 生效 | 0 |
| 1024 | 7 | 145.1px | 生效 | 0 |

复算命令（Playwright 已装，`--no-sandbox` 适配 root 容器）：

```bash
node --input-type=module - <<'JS'
import { chromium } from '@playwright/test'
const css = `/* 粘贴 §5 的 CSS，并用最小 token 兜底 */`
const cells = Array.from({ length: 35 }, (_, i) =>
  `<li class="calendar-events__cell"><span class="calendar-events__date">${i + 1}</span>` +
  `<span class="calendar-events__chip">一个很长的日历事件标题会被截断</span></li>`).join('')
const browser = await chromium.launch({ args: ['--no-sandbox', '--no-zygote'] })
const page = await browser.newPage()
for (const width of [320, 390, 767, 768, 1024]) {
  await page.setViewportSize({ width, height: 800 })
  await page.setContent(`<!doctype html><style>${css}</style><ol class="calendar-events__grid">${cells}</ol>`)
  console.log(width, await page.evaluate(() => {
    const grid = document.querySelector('.calendar-events__grid')
    const cell = document.querySelector('.calendar-events__cell')
    const chip = document.querySelector('.calendar-events__chip')
    return {
      cols: getComputedStyle(grid).gridTemplateColumns.split(' ').length,
      cellW: cell.getBoundingClientRect().width,
      clipped: chip.scrollWidth > chip.clientWidth,
      overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    }
  }))
}
await browser.close()
JS
```

## 7. 升级触发

出现下列任一条件时，本配方不再适用，按独立组件重新评估（需另立数据契约与回归基线）：

- 出现全天 / 跨天 / 多时区事件排布需求；
- 出现小时级日视图或拖拽改期；
- 同一产品出现第 2 个高频页面复用（三条标准的第 3 条从「1 页」变为「≥2 页」）。

## 8. 回填

- [Backlog](../../plan/backlog.md) §1.5 `Calendar` 事件视图行：说明列补本记录链接与「配方已出（只读月 / 周、日期分组）」。
- M3-2 在 [移动端与响应式](../../guide/mobile.md) 的布局配方节登记可运行示例，并与本记录交叉链接。
