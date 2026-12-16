# 数据展示

## Tree

| 属性                                        | 默认                 | 说明                      |
| ------------------------------------------- | -------------------- | ------------------------- |
| `items`                                     | —                    | `TreeNode[]`，必填        |
| `multiple` / `nested`                       | `false` / `true`     | 多选 / 按 `children` 递归 |
| `labelKey` / `getKey`                       | `"label"` / —        | 字段与主键访问器          |
| `size` / `color`                            | `"md"` / `"primary"` | 尺寸与语义色              |
| `selectionBehavior`                         | —                    | `toggle` / `replace`      |
| `propagateSelect` / `bubbleSelect` / `loop` | —                    | 选择传播与键盘循环        |
| `disabled` / `virtualize`                   | `false`              | 整体禁用 / 大数据虚拟滚动 |

## Timeline

| 属性             | 默认                 | 说明                        |
| ---------------- | -------------------- | --------------------------- |
| 值               | —                    | `v-model`，选中项的 `value` |
| `items`          | —                    | `TimelineItem[]`，必填      |
| `size` / `color` | `"md"` / `"primary"` | 尺寸与语义色                |
| `orientation`    | `"vertical"`         | vertical / horizontal       |
| `valueKey`       | `"value"`            | 取值字段                    |
| `reverse`        | `false`              | 反向排列                    |

`TimelineItem`：`value`、`date`、`title`、`description`、`icon`、`slot`、`ui`，可透传额外字段。
事件：`select(event, item)`；插槽：`indicator`、`wrapper`、`date`、`title`、`description`。

## Steps

| 属性             | 默认                 | 说明                        |
| ---------------- | -------------------- | --------------------------- |
| 值               | —                    | `v-model`，当前步的 `value` |
| `items`          | —                    | `StepItem[]`，必填          |
| `size` / `color` | `"md"` / `"primary"` | 尺寸与语义色                |
| `orientation`    | `"horizontal"`       | horizontal / vertical       |
| `valueKey`       | `"value"`            | 取值字段                    |
| `linear`         | `true`               | 必须按顺序推进              |
| `disabled`       | `false`              | 整体禁用                    |

`StepItem`：`value`、`title`、`description`、`icon`、`content`、`disabled`、`slot`、`ui`。
事件：`next(item)` / `prev(item)`；插槽：`indicator`、`wrapper`、`title`、`description`、`content`。

## Statistic

| 属性                      | 默认            | 说明                                          |
| ------------------------- | --------------- | --------------------------------------------- |
| `value`                   | —               | 必填，数字或字符串                            |
| `label` / `hint` / `icon` | —               | 文案与图标                                    |
| `prefix` / `suffix`       | —               | 前后缀                                        |
| `precision` / `separator` | `0` / `","`     | 格式                                          |
| `tone`                    | `"default"`     | default / primary / success / warning / error |
| `trend`                   | —               | 趋势                                          |
| `animated` / `duration`   | `true` / `1200` | 入场动画                                      |

## CountTo

数字滚动：`value`（必填）、`from`（0）、`duration`（1200）、`precision`、`separator`、`prefix`、`suffix`、`animated`。尊重 `prefers-reduced-motion`。

## Progress

| 属性                            | 默认                  | 说明                                          |
| ------------------------------- | --------------------- | --------------------------------------------- |
| 值                              | —                     | `v-model`，百分比或配合 `max`                 |
| `max`                           | `100`                 | 最大值                                        |
| `size` / `color`                | `"md"` / `"primary"`  | 尺寸与语义色                                  |
| `orientation`                   | `"horizontal"`        | horizontal / vertical                         |
| `showValue`                     | `true`                | 显示百分比                                    |
| `format`                        | —                     | `(percent) => string`                         |
| `label` / `status` / `inverted` | — / `false` / `false` | 状态区文案、强制数值、反向                    |
| `animation`                     | `"carousel"`          | carousel / carousel-inverse / swing / elastic |

## JsonViewer

`value`（任意 JSON）、`rootLabel`（`root`）、`defaultExpandedDepth`（1）、`maxHeight`（`24rem`）、`copyable`（`true`）、`bordered`（`true`）；事件 `copy`。

## QrCode

| 属性                            | 默认                   | 说明              |
| ------------------------------- | ---------------------- | ----------------- |
| `value`                         | —                      | 必填，待编码文本  |
| `size` / `level` / `margin`     | `180` / `"M"` / `2`    | 尺寸与纠错        |
| `foreground` / `background`     | `#000000` / `#ffffff`  | 颜色              |
| `loading` / `expired`           | `false`                | 加载 / 过期覆盖层 |
| `downloadable` / `downloadName` | `false` / `qrcode.svg` | 下载              |
| `alt`                           | —                      | 无障碍名称        |

事件：`refresh`、`download`、`error(error)`。

## 图表

`@tagjs/ui/chart` 提供 ECharts 适配器；`echarts` 是可选 peer，只在组件挂载时动态导入，主入口与首屏不受影响。

```ts
import { Chart, registerChartModules } from "@tagjs/ui/chart";
import { BarChart } from "echarts/charts";
import { GridComponent, TooltipComponent } from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";

registerChartModules([BarChart, GridComponent, TooltipComponent, CanvasRenderer]);
```

```vue
<Chart :option="option" height="320" :loading="loading" @ready="onReady" />
```

| 属性                                                   | 默认                          | 说明                                    |
| ------------------------------------------------------ | ----------------------------- | --------------------------------------- |
| `option`                                               | —                             | 必填，ECharts 配置                      |
| `height` / `width`                                     | `320` / 撑满                  | 数字按 px；容器尺寸变化自动 `resize`    |
| `renderer`                                             | `"canvas"`                    | `canvas` / `svg`                        |
| `loading` / `empty` / `emptyText` / `emptyDescription` | —                             | 加载态与空态                            |
| `lazy` / `notMerge` / `autoresize`                     | `false` / `false` / `true`    | 可视区初始化、不合并旧配置、自动 resize |
| `dark` / `followDocumentTheme` / `themeTokens`         | 跟随 `html.dark` / `true` / — | 明暗与主题令牌覆盖                      |
| `locale` / `devicePixelRatio`                          | —                             | 透传给 ECharts                          |

事件：`ready(instance)`、`click(params)`、`finished`、`error(error)`。主题跟随 `html.dark` 与 Nuxt UI 语义令牌，不需要手动调用 `echarts.registerTheme`。
