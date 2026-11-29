import type { QRCodeLevel } from './types'

/**
 * 二维码内核（`qrcode`）的加载与最小接口。
 *
 * `qrcode` 自 1.5.0 起是本库的**直接依赖**（不再是可选 peer）：消费方安装本库即装上它，
 * 无需单独 `pnpm add`。内核仍以**动态 `import()` 按需加载**——未使用 `CaomeiQRCode` 时
 * 该模块与 `qrcode` 会被打包器的摇树整体丢弃（`package.json` 的 `sideEffects` 只声明 CSS，
 * JS 模块无副作用），实测数据见
 * `docs/design/governance/2026-11-29-qrcode-direct-dependency.md`；使用该组件时内核进入
 * 独立的异步 chunk，按需加载。
 *
 * 本模块刻意**不静态引用** `qrcode` 的类型或运行时值，公共类型面因此不依赖它。
 */

/** 编码参数（仅包装层实际使用的字段） */
export interface QRCodeRenderOptions {
    width: number
    margin: number
    errorCorrectionLevel: QRCodeLevel
    color: {
        dark: string
        light: string
    }
}

export interface QRCodeModule {
    /** 把文本编码为 PNG data URL */
    toDataURL: (text: string, options: QRCodeRenderOptions) => Promise<string>
}

/**
 * 按需加载二维码编码器。
 *
 * @throws 内核加载或编码失败时抛出，由包装组件降级为提示（`qrcode` 是直接依赖，随本库安装）
 */
export async function loadQRCode(): Promise<QRCodeModule> {
    const module = await import('qrcode')
    // CJS / ESM 互操作：命名导出与 default 两种形态都可能出现，取先命中的那个
    const candidate = module as unknown as { toDataURL?: unknown, default?: { toDataURL?: unknown } }
    const toDataURL = candidate.toDataURL ?? candidate.default?.toDataURL
    return { toDataURL: toDataURL as QRCodeModule['toDataURL'] }
}
