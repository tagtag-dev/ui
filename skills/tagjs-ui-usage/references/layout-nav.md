# 布局与导航基础块

## Stack

`direction`（vertical）、`gap`（4）、`align`（stretch）、`justify`（start）、`wrap`、`inline`、`as`（div）。

## Grid

`columns`（1）、`sm` / `md` / `lg` 断点列数、`gap` / `colGap` / `rowGap`（4）、`align`（stretch）、`as`。

```vue
<Grid :columns="1" :sm="2" :lg="4" gap="4">
  <Statistic v-for="item in stats" :key="item.label" v-bind="item" />
</Grid>
```

## SplitPane

| 属性                                        | 默认                | 说明                  |
| ------------------------------------------- | ------------------- | --------------------- |
| `direction`                                 | `"horizontal"`      | horizontal / vertical |
| `v-model:size`                              | `defaultSize`       | 第一栏尺寸（px）      |
| `defaultSize` / `min` / `max` / `minSecond` | 280 / 180 / — / 180 | 尺寸约束              |
| `resizable`                                 | `true`              | 是否可拖拽            |
| `storageKey`                                | —                   | 尺寸持久化键          |

- 事件：`resize`；插槽：`default`（第一栏）、`second`

## ScrollArea

`direction`（`"vertical"` / horizontal / both）、`scrollbar`（`"thin"` 默认 / default / hidden）、`maxHeight`、`maxWidth`。

## BackTop

| 属性                         | 默认                            | 说明                               |
| ---------------------------- | ------------------------------- | ---------------------------------- |
| `target`                     | —                               | 滚动容器选择器或元素，缺省监听窗口 |
| `threshold`                  | `240`                           | 出现阈值（px）                     |
| `position`                   | `"fixed"`                       | fixed / absolute                   |
| `right` / `bottom`           | `"1.5rem"`                      | 偏移                               |
| `size` / `color` / `variant` | `"md"` / `"neutral"` / `"soft"` | 外观                               |
| `icon` / `label`             | `i-lucide-arrow-up` / 配置项    | 图标与无障碍标签                   |
| `zIndex`                     | `40`                            | 层级                               |

## Watermark

`text`（必填）、`fontSize`（14）、`color`（#000000）、`opacity`（0.08）、`rotate`（-22）、`gapX` / `gapY`（160）、`position`（absolute / fixed）、`zIndex`。

## AuthLayout

| 属性                                                                        | 默认            | 说明                                     |
| --------------------------------------------------------------------------- | --------------- | ---------------------------------------- |
| `mode`                                                                      | `"split"`       | split 品牌面 + 表单面；centered 单卡居中 |
| `brand` / `tagline` / `brandEyebrow` / `brandHeadline` / `brandDescription` | —               | 品牌面                                   |
| `features`                                                                  | —               | `AuthFeature[]` 能力列表                 |
| `splitAt`                                                                   | `"md"`          | md / lg / xl                             |
| `title` / `description`                                                     | —               | 表单区标题                               |
| `maxWidth` / `card`                                                         | `"sm"` / `true` | 表单区宽度与卡片外壳                     |

## Breadcrumb

| 属性            | 默认        | 说明                                                                             |
| --------------- | ----------- | -------------------------------------------------------------------------------- |
| `items`         | —           | `BreadcrumbItem[]`，必填                                                         |
| `separatorIcon` | —           | 分隔符图标，缺省由原语按语言方向提供                                             |
| `color`         | `"neutral"` | 当前页高亮色（primary / secondary / success / info / warning / error / neutral） |
| `size`          | `"sm"`      | sm / md / lg，`sm` 适合外壳顶栏                                                  |
| `home`          | `false`     | `boolean \| { label, to, icon }`，在最前插入首页节点                             |

`BreadcrumbItem`：`label`（必填）、`to` / `href`、`icon`、`disabled`、`active`（强制当前页，默认最后一项）、`slot`、`class`、`ui`。
插槽：`item`、`item-label`、`item-leading`、`item-trailing`、`separator`。

## NavMenu

`UNavigationMenu` 的增强封装：语义化 `nav` 根节点 + 布局档位 + 折叠态浮层。

| 属性                            | 默认                  | 说明                                      |
| ------------------------------- | --------------------- | ----------------------------------------- |
| `items`                         | —                     | `NavMenuItem[]`，必填                     |
| `orientation`                   | `"horizontal"`        | horizontal / vertical                     |
| `color`                         | —                     | 选中态语义色，缺省沿用原语                |
| `variant`                       | `"pill"`              | pill / link                               |
| `size`                          | `"md"`                | sm / md / lg                              |
| `align`                         | `"start"`             | start / center / end / between            |
| `block` / `surface`             | `false`               | 横向等分宽度 / 描边外壳                   |
| `collapsed`                     | `false`               | 折叠态（纵向默认转 tooltip + 子菜单浮层） |
| `highlight`                     | `true`                | 是否高亮当前激活项                        |
| `type`                          | `"multiple"`          | single / multiple，配合 `v-model` 选中值  |
| `valueKey` / `labelKey`         | `"value"` / `"label"` | 选择模型取值字段                          |
| `trailingIcon` / `externalIcon` | — / `true`            | 尾部图标 / 外链图标                       |
| `tooltip` / `popover`           | —                     | 折叠态默认开启，可显式关闭                |
| `disabled`                      | `false`               | 整体禁用                                  |
| `as` / `ariaLabel`              | `"nav"` / 配置项      | 语义与读屏名称                            |

`NavMenuItem`：`label`、`icon`、`avatar`、`badge`、`chip`、`trailingIcon`、`description`、`type`（label / trigger / link）、`disabled`、`active`、`to`、`target`、`slot`、`children`、`popover`、`defaultOpen`、`open`、`ui`，允许透传额外字段。

## 选择建议

- 页面级分栏用 `SplitPane`，简单间距用 `Stack` / `Grid`。
- 顶部二级导航用 `NavMenu variant="link"`，侧栏用 `AppShell` 的 `nav`。
- 登录 / 注册页用 `AuthLayout`，不要手写左右分栏。
