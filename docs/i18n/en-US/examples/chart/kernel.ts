import VChart from 'vue-echarts'
import 'vue-echarts/style.css'

/**
 * Chart kernel injection: the consumer imports `vue-echarts` and its stylesheet and passes
 * `kernel`, so the browser bundle works (a bare specifier cannot be resolved in the browser).
 */
export const chartKernel = { VChart }
