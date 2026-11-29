import VChart from 'vue-echarts'
import 'vue-echarts/style.css'

/**
 * 图表内核注入：消费方自行导入 `vue-echarts` 与样式后传入 `kernel`，
 * 使浏览器打包场景可用（裸说明符在浏览器中无法解析）。
 */
export const chartKernel = { VChart }
