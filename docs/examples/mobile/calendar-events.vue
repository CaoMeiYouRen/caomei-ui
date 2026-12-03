<script setup lang="ts">
import { computed, ref } from 'vue'
import { ChevronLeft, ChevronRight } from '@lucide/vue'
import { CaomeiButton } from '@/components/button'

interface CalendarEventItem {
    id: string
    title: string
    tone?: 'primary' | 'success' | 'warning'
}

interface CalendarEventDay {
    date: string
    items: CalendarEventItem[]
}

const WEEKDAYS = ['一', '二', '三', '四', '五', '六', '日']
const TONES = ['primary', 'success', 'warning'] as const

/** 示例数据：只读、按日期分组；跨天 / 时刻事件不在本配方范围 */
const events: CalendarEventDay[] = [
    { date: '2026-12-03', items: [{ id: 'a', title: '发布 1.6.0 候选', tone: 'primary' }] },
    { date: '2026-12-08', items: [{ id: 'b', title: '组件库周会', tone: 'success' }, { id: 'c', title: '设计走查' }] },
    { date: '2026-12-15', items: [{ id: 'd', title: '移动端回归', tone: 'warning' }] },
    { date: '2026-12-24', items: [{ id: 'e', title: '平安夜值班' }, { id: 'f', title: '文档冻结' }, { id: 'g', title: '构建校验' }] },
]

const offset = ref(0)
const opened = ref('')

const cursor = computed(() => new Date(2026, 11 + offset.value, 1))
const title = computed(() => `${cursor.value.getFullYear()} 年 ${cursor.value.getMonth() + 1} 月`)

function toKey(date: Date): string {
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${date.getFullYear()}-${month}-${day}`
}

const cells = computed(() => {
    const first = new Date(cursor.value.getFullYear(), cursor.value.getMonth(), 1)
    // 周一为一周首日：把 getDay() 的周日 0 映射为 6
    const leading = (first.getDay() + 6) % 7
    const start = new Date(first)
    start.setDate(first.getDate() - leading)
    const today = toKey(new Date(2026, 11, 3))
    return Array.from({ length: 42 }, (_, index) => {
        const date = new Date(start)
        date.setDate(start.getDate() + index)
        const dateKey = toKey(date)
        const items = events.find((entry) => entry.date === dateKey)?.items ?? []
        return {
            date: dateKey,
            day: date.getDate(),
            inMonth: date.getMonth() === cursor.value.getMonth(),
            today: dateKey === today,
            label: `${date.getMonth() + 1} 月 ${date.getDate()} 日`,
            items,
        }
    })
})

function shift(step: number): void {
    offset.value += step
    opened.value = ''
}
</script>

<template>
    <section
        class="calendar-events"
        aria-label="日历事件"
        data-density="touch"
    >
        <header class="calendar-events__toolbar">
            <CaomeiButton
                icon-only
                variant="ghost"
                tone="neutral"
                rounded
                label="上一月"
                @click="shift(-1)"
            >
                <template #icon>
                    <ChevronLeft :size="16" />
                </template>
            </CaomeiButton>
            <strong class="calendar-events__title">{{ title }}</strong>
            <CaomeiButton
                icon-only
                variant="ghost"
                tone="neutral"
                rounded
                label="下一月"
                @click="shift(1)"
            >
                <template #icon>
                    <ChevronRight :size="16" />
                </template>
            </CaomeiButton>
        </header>

        <div
            class="calendar-events__weekdays"
            aria-hidden="true"
        >
            <span
                v-for="day in WEEKDAYS"
                :key="day"
            >{{ day }}</span>
        </div>

        <ol class="calendar-events__grid">
            <li
                v-for="cell in cells"
                :key="cell.date"
                class="calendar-events__cell"
                :class="{
                    'calendar-events__cell--muted': !cell.inMonth,
                    'calendar-events__cell--today': cell.today
                }"
                :aria-label="`${cell.label}，${cell.items.length} 个事件`"
            >
                <span class="calendar-events__date">{{ cell.day }}</span>
                <button
                    v-for="(item, index) in cell.items.slice(0, 2)"
                    :key="item.id"
                    type="button"
                    class="calendar-events__chip"
                    :data-tone="item.tone ?? TONES[index % TONES.length]"
                    @click="opened = item.title"
                >
                    {{ item.title }}
                </button>
                <span
                    v-if="cell.items.length > 2"
                    class="calendar-events__more"
                >+{{ cell.items.length - 2 }}</span>
            </li>
        </ol>

        <p
            class="calendar-events__status"
            role="status"
        >
            {{ opened ? `已选择：${opened}` : '窄屏下 7 列自动改为卡片流，不横向滚动' }}
        </p>
    </section>
</template>

<style scoped>
.calendar-events {
    display: flex;
    flex-direction: column;
    gap: var(--caomei-space-2);
    width: 100%;
}

.calendar-events__toolbar {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--caomei-space-2);
}

.calendar-events__title {
    min-width: 8rem;
    text-align: center;
    font-size: var(--caomei-font-size-md);
}

.calendar-events__weekdays {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    gap: 1px;
    color: var(--caomei-color-text-muted);
    font-size: var(--caomei-font-size-xs);
    text-align: center;
}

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
    min-width: 0;
    min-height: 88px;
    padding: var(--caomei-space-1);
    overflow: hidden;
    background: var(--caomei-color-bg);
}

.calendar-events__cell--muted {
    color: var(--caomei-color-text-muted);
    opacity: 0.6;
}

.calendar-events__cell--today {
    box-shadow: inset 0 0 0 1px var(--caomei-color-primary);
}

.calendar-events__date {
    font-size: var(--caomei-font-size-xs);
    color: var(--caomei-color-text-muted);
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
    cursor: pointer;
    background: var(--caomei-color-primary-soft, #dbeafe);
    color: var(--caomei-color-primary, #1e40af);
}

.calendar-events__chip[data-tone='success'] {
    background: var(--caomei-color-success-soft, #dcfce7);
    color: var(--caomei-color-success, #166534);
}

.calendar-events__chip[data-tone='warning'] {
    background: var(--caomei-color-warning-soft, #fef3c7);
    color: var(--caomei-color-warning, #92400e);
}

.calendar-events__more {
    font-size: var(--caomei-font-size-xs);
    color: var(--caomei-color-text-muted);
}

.calendar-events__status {
    margin: 0;
    color: var(--caomei-color-text-muted);
    font-size: var(--caomei-font-size-sm);
}

@media (width < 768px) {
    .calendar-events__weekdays {
        display: none;
    }

    .calendar-events__grid {
        grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    }

    .calendar-events__cell {
        min-height: 64px;
    }
}
</style>
