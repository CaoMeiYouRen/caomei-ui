import { describe, expect, it } from 'vitest'
import {
    formatMessage,
    interpolateMessage,
    pluralCategory,
    selectPluralForm,
    type CaomeiPluralForms,
} from './plural'

describe('pluralCategory', () => {
    it('俄语区分 one / few / many', () => {
        expect(pluralCategory('ru-RU', 1)).toBe('one')
        expect(pluralCategory('ru-RU', 2)).toBe('few')
        expect(pluralCategory('ru-RU', 5)).toBe('many')
        expect(pluralCategory('ru-RU', 1.5)).toBe('other')
    })

    it('波兰语区分 one / few / many', () => {
        expect(pluralCategory('pl-PL', 1)).toBe('one')
        expect(pluralCategory('pl-PL', 2)).toBe('few')
        expect(pluralCategory('pl-PL', 5)).toBe('many')
        expect(pluralCategory('pl-PL', 1.5)).toBe('other')
    })

    it('泰语只有 other', () => {
        expect(pluralCategory('th-TH', 0)).toBe('other')
        expect(pluralCategory('th-TH', 1)).toBe('other')
        expect(pluralCategory('th-TH', 100)).toBe('other')
    })
})

describe('selectPluralForm', () => {
    const forms: CaomeiPluralForms = {
        one: '{count} файл',
        few: '{count} файла',
        many: '{count} файлов',
        other: '{count} файла',
    }

    it('按类别取词形', () => {
        expect(selectPluralForm(forms, 'one')).toBe('{count} файл')
        expect(selectPluralForm(forms, 'few')).toBe('{count} файла')
        expect(selectPluralForm(forms, 'many')).toBe('{count} файлов')
    })

    it('缺词形时回落到 other', () => {
        const withoutFew: CaomeiPluralForms = { one: 'one', other: 'other' }
        expect(selectPluralForm(withoutFew, 'few')).toBe('other')
    })

    it('连 other 也缺失时按 many / one / 任意词形回落', () => {
        expect(selectPluralForm({ many: 'many' } as CaomeiPluralForms, 'few')).toBe('many')
        expect(selectPluralForm({ one: 'one' } as CaomeiPluralForms, 'few')).toBe('one')
        expect(selectPluralForm({} as CaomeiPluralForms, 'few')).toBe('')
    })
})

describe('interpolateMessage', () => {
    it('替换字符串与数字占位符，数字按语言格式化', () => {
        expect(interpolateMessage('{name} 超过 {max}', { name: 'a.txt', max: 1024 }, 'en-US')).toBe('a.txt 超过 1,024')
    })

    it('未提供的占位符保持原样', () => {
        expect(interpolateMessage('{name} / {missing}', { name: 'a' }, 'zh-CN')).toBe('a / {missing}')
    })
})

describe('formatMessage', () => {
    it('普通模板直接插值', () => {
        expect(formatMessage('已选择 {count} 个文件', { locale: 'zh-CN', values: { count: 3 } })).toBe('已选择 3 个文件')
    })

    it('复数词形表按 count 选形并注入 count', () => {
        const forms: CaomeiPluralForms = {
            one: '{count} файл',
            few: '{count} файла',
            many: '{count} файлов',
            other: '{count} файла',
        }
        expect(formatMessage(forms, { locale: 'ru-RU', count: 1 })).toBe('1 файл')
        expect(formatMessage(forms, { locale: 'ru-RU', count: 2 })).toBe('2 файла')
        expect(formatMessage(forms, { locale: 'ru-RU', count: 5 })).toBe('5 файлов')
    })

    it('复数词形缺 other 时回落到其它词形', () => {
        const forms: CaomeiPluralForms = { few: '{count} 项' } as CaomeiPluralForms
        expect(formatMessage(forms, { locale: 'pl-PL', count: 2 })).toBe('2 项')
    })

    it('词形表缺少 count 时抛出明确错误', () => {
        expect(() => formatMessage({ other: 'x' }, { locale: 'en-US' })).toThrow(/需要传入 count/)
    })
})
