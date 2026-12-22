# 数据展示

## Tree

| 属性                                        | 默认                 | 说明                                                   |
| ------------------------------------------- | -------------------- | ------------------------------------------------------ |
| `items`                                     | —                    | `TreeNode[]`，必填                                     |
| `multiple` / `nested`                       | `false` / `true`     | 多选 / 按 `children` 递归                              |
| `labelKey` / `getKey`                       | `"label"` / —        | 字段与主键访问器                                       |
| `size` / `color`                            | `"md"` / `"primary"` | 尺寸与语义色                                           |
| `selectionBehavior`                         | —                    | `toggle` / `replace`                                   |
| `propagateSelect` / `bubbleSelect` / `loop` | —                    | 选择传播与键盘循环                                     |
| `disabled` / `virtualize`                   | `false`              | 整体禁用 / 大数据虚拟滚动                              |
| `searchable` / `searchPlaceholder`          | `false` / —          | 搜索框：按 `labelKey` 过滤并自动展开命中分支           |
| `checkable`                                 | `false`              | 渲染勾选框并启用多选                                   |
| `loadData`                                  | —                    | 异步加载子节点；节点标记 `lazy: true` 或 `leaf: false` |
| `draggable` / `canDrop`                     | `false` / —          | 开启拖拽排序 / 落点守卫返回 `false` 禁止放置           |

事件：`search(query)`、`load(item, children)`、`load-error(item, error)`、`drag-start(item)`、`drag-over(item, position)`、`drag-end`、`drop(event)`、`reorder(items)`。拖拽位置为 `"before" | "inside" | "after"`，`TreeDropEvent` 含 `{ item, target, position, items }`，`reorder` 直接给出新树。插槽：`item-wrapper`、`item`、`item-leading`、`item-label`、`item-trailing`。

## List

通用数据列表：受控选择、三态与插槽，不绑定请求。

| 属性                                              | 默认                        | 说明                       |
| ------------------------------------------------- | --------------------------- | -------------------------- |
| `items`                                           | —                           | 必填，数据数组             |
| `itemKey`                                         | —                           | 字段路径或函数，缺省用索引 |
| `title` / `description`                           | —                           | 头部标题与描述             |
| `loading` / `loadingText` / `loadingRows`         | `false` / — / `3`           | 加载态与骨架行数           |
| `error` / `errorText` / `retryable` / `retryText` | `null` / — / `true` / —     | 错误态与重试               |
| `emptyText` / `emptyDescription` / `emptyIcon`    | — / — / 配置项              | 空态                       |
| `bordered` / `divided` / `dense`                  | `true` / `true` / `false`   | 外观密度                   |
| `selectable` / `multiple` / `disabled`            | `false` / `false` / `false` | 选择模式与禁用             |

- `v-model`：单选为 key，多选为 key 数组；事件 `select(item, index)`、`retry`。
- 插槽：`default({ item, index, selected, toggle })`、`header`、`actions`、`loading`、`error`、`empty`、`footer`。

## VirtualList

固定行高的虚拟列表：仅渲染视口附近条目与占位高度，适合日志、消息、长清单。

| 属性                       | 默认      | 说明                                        |
| -------------------------- | --------- | ------------------------------------------- |
| `items`                    | —         | 必填，大数据数组                            |
| `itemHeight`               | `44`      | 固定行高（px）                              |
| `height`                   | `320`     | 视口高度：数字按 px，字符串原样作为 CSS 值  |
| `overscan`                 | `3`       | 视口上下额外渲染条目数                      |
| `itemKey` / 选择与三态属性 | 同 `List` | `selectable`、`multiple`、`disabled` 等复用 |

- 暴露 `scrollToIndex(index, align?)`（`start` / `center` / `end` / `auto`）与 `scrollToTop()`。
- 事件：`select(item, index)`、`retry`、`scroll(scrollTop)`；插槽同 `List`。

## Calendar

月视图日期选择：6×7 网格、上下月切换与「今天」快捷按钮。

| 属性             | 默认      | 说明                                                       |
| ---------------- | --------- | ---------------------------------------------------------- |
| `v-model`        | `null`    | `CalendarValue`：Date、可解析字符串或时间戳；选中抛出 Date |
| `locale`         | `"zh-CN"` | 月份与星期区域语言                                         |
| `firstDayOfWeek` | `1`       | 一周起始：0 周日 / 1 周一                                  |
| `min` / `max`    | —         | 可选日期范围                                               |
| `disabledDate`   | —         | 自定义禁用规则 `(date: Date) => boolean`                   |
| `showToday`      | `true`    | 是否展示「今天」按钮                                       |

事件：`change(date)`、`select(date)`、`month-change(month)`。

## Image

图片组件：加载 / 错误状态、填充方式、尺寸圆角与可选灯箱。

| 属性                   | 默认        | 说明                                                 |
| ---------------------- | ----------- | ---------------------------------------------------- |
| `src` / `alt`          | `""` / `""` | 图片地址与替代文本                                   |
| `fit`                  | `"cover"`   | `cover` / `contain` / `fill` / `none` / `scale-down` |
| `width` / `height`     | —           | 数字按 px，字符串原样作为 CSS 值                     |
| `radius`               | `"md"`      | `none` / `sm` / `md` / `lg` / `full`                 |
| `lazy` / `placeholder` | `true` / —  | 懒加载 / 加载中占位背景图                            |
| `preview`              | `false`     | 点击打开 `ImagePreview` 灯箱                         |

事件：`load(event)`、`error(event)`、`preview`；插槽：`error`（加载失败回退）。

## ImagePreview

图片灯箱：通过 `v-model:open` 控制，Teleport 到 body，遮罩与 Esc 可关闭。

| 属性                      | 默认          | 说明                 |
| ------------------------- | ------------- | -------------------- |
| `open`                    | `false`       | 受控打开状态         |
| `src` / `alt`             | `""` / `""`   | 图片地址与无障碍名称 |
| `minScale` / `maxScale`   | `0.5` / `4`   | 缩放范围             |
| `zoomStep` / `rotateStep` | `0.25` / `90` | 缩放步长 / 旋转角度  |
| `downloadable`            | `true`        | 是否提供下载按钮     |
| `closeOnOverlay`          | `true`        | 点击遮罩是否关闭     |

事件：`close`；工具栏提供放大、缩小、旋转、重置、下载与关闭。

## AvatarGroup

头像组：重叠展示成员，超出 `max` 后折叠为 `+N`。

| 属性    | 默认   | 说明                                                       |
| ------- | ------ | ---------------------------------------------------------- |
| `items` | —      | 必填，`AvatarGroupItem[]`（`id` / `name` / `src` / `alt`） |
| `max`   | `4`    | 最多展示的头像数，超出折叠                                 |
| `size`  | `"md"` | `sm` / `md` / `lg`                                         |

事件：`click(item, index)`；折叠文案使用 `uiConfig.avatarGroup.more`（`{count}` 占位）。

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

## DiffViewer

逐行文本差异，内置 LCS 算法，无外部依赖。

| 属性                            | 默认        | 说明                                  |
| ------------------------------- | ----------- | ------------------------------------- |
| `before` / `after`              | `""`        | 变更前 / 变更后文本                   |
| `mode`                          | `"unified"` | unified（单列）或 split（左右并排）   |
| `title`                         | `""`        | 顶部标题，通常为文件名                |
| `showLineNumbers` / `showStats` | `true`      | 行号与 `+N -M` 统计                   |
| `emptyText` / `maxHeight`       | —           | 空态文案与内容区最大高度（数字按 px） |

插槽：`header`（`stats`）、`empty`。工具函数：`computeLineDiff(before, after)`、`diffStats(lines)`、`buildDiffSplitRows(lines)`、`splitDiffLines(text)`。

## Kanban

按列展示卡片，支持原生拖拽跨列移动与列内排序。

| 属性              | 默认  | 说明                                                      |
| ----------------- | ----- | --------------------------------------------------------- |
| `v-model:columns` | `[]`  | `KanbanColumn[]`，列含 `id` / `title` / `items` / `limit` |
| `disabled`        | false | 禁用拖拽                                                  |

- `KanbanColumn`：`id`、`title`、`items: KanbanItem[]`、`limit?`、`color?`。
- `KanbanItem`：`id`、`title`、`description?`、`tags?`，允许扩展字段。
- 事件：`move({ item, from, to, index })`、`change(columns)`；插槽：`column-header`、`card`。
- 目标列达到 `limit` 时拒绝拖入；同列拖拽按卡片下标插入。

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
