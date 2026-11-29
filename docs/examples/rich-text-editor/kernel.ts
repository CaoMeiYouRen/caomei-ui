import { config, MdEditor } from 'md-editor-v3'
import 'md-editor-v3/lib/style.css'

/**
 * 编辑器内核注入：消费方自行导入 `md-editor-v3` 与样式后传入 `kernel`，
 * 使浏览器打包场景可用；`config` 用于注册扩展语言。
 */
export const editorKernel = { MdEditor, config }
