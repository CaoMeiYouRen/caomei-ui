import { config, MdEditor } from 'md-editor-v3'
import 'md-editor-v3/lib/style.css'

/**
 * Editor kernel injection: the consumer imports `md-editor-v3` and its stylesheet and passes
 * `kernel`, so the browser bundle works; `config` registers extension locales.
 */
export const editorKernel = { MdEditor, config }
