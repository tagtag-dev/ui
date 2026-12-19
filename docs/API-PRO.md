<!-- 此文件由 scripts/gen-api.mjs 根据组件源码自动生成，请勿手改。 -->

# @tagjs/pro API 参考

> 覆盖 `@tagjs/pro/designer` 与 `@tagjs/pro/flow` 的 10 个组件。运行 `pnpm gen:api` 更新，`pnpm check:api` 校验漂移。

## FormDesigner

源码：`packages/pro/src/designer/components/FormDesigner.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `initialSchema` | `Partial<FormSchemaV1>` | — | — |
| `registry` | `WidgetRegistry` | — | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `change` | `[schema: FormSchemaV1]` | — |
| `export` | `[json: string]` | — |

## SchemaRenderer

源码：`packages/pro/src/designer/components/SchemaRenderer.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `schema` | `FormSchemaV1` | — | — |
| `initialState` | `Record<string, unknown>` | `undefined` | 覆盖默认值的初始数据（例如编辑已有记录）。 |
| `columns` | `number` | `undefined` | 覆盖 Schema 的列数（默认 24 栅格）。 |
| `title` | `string` | `undefined` | — |
| `description` | `string` | `undefined` | — |
| `disabled` | `boolean` | `false` | — |
| `loading` | `boolean` | `false` | — |
| `showFooter` | `boolean` | `true` | — |
| `showReset` | `boolean` | `false` | 是否显示重置按钮（复用表单的取消位）。 |
| `submitLabel` | `string` | `"提交"` | — |
| `resetLabel` | `string` | `"重置"` | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `submit` | `[data: Record<string, unknown>, state: Record<string, unknown>]` | — |
| `error` | `[event: unknown]` | — |
| `change` | `[state: Record<string, unknown>]` | — |
| `reset` | `[]` | — |

## DesignerCanvas

源码：`packages/pro/src/designer/components/DesignerCanvas.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `fields` | `DesignField[]` | — | — |
| `selectedKey` | `string \| null` | — | — |
| `addTargetKey` | `string \| null` | — | — |
| `showGuides` | `boolean` | — | — |
| `dropTarget` | `DesignerDropTarget \| null` | — | — |
| `mode` | `"design" \| "preview"` | — | — |
| `previewFields` | `FormFieldSchema[]` | — | — |
| `previewState` | `Record<string, unknown>` | — | — |
| `activeTabs` | `Record<string, string>` | — | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `select` | `[key: string]` | — |
| `remove` | `[key: string]` | — |
| `duplicate` | `[key: string]` | — |
| `preview-reset` | `[]` | — |
| `drag-start` | `[payload: DesignerDragPayload]` | — |
| `drag-end` | `[]` | — |
| `drop-index` | `[target: DesignerDropTarget]` | — |
| `drop-at` | `[target: DesignerDropTarget]` | — |
| `tab-change` | `[key: string, tab: string]` | — |

## DesignerPalette

源码：`packages/pro/src/designer/components/DesignerPalette.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `groups` | `Array<{ key: string; label: string; widgets: WidgetDefinition[] }>` | — | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `add` | `[widget: string]` | — |
| `drag-start` | `[widget: string]` | — |
| `drag-end` | `[]` | — |

## DesignerInspector

源码：`packages/pro/src/designer/components/DesignerInspector.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `field` | `DesignField \| null` | — | — |
| `fields` | `FormFieldSchema[]` | — | — |
| `title` | `string` | — | — |
| `fieldCount` | `number` | — | — |
| `containerCount` | `number` | — | — |
| `showGuides` | `boolean` | — | — |
| `valueType` | `WidgetValueType` | — | — |
| `propFields` | `FormFieldSchema[]` | — | — |
| `siblings` | `DesignField[]` | — | — |
| `parent` | `DesignField \| null` | — | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update` | `[patch: Partial<Omit<DesignField, "key">>, tag?: string]` | — |
| `remove` | `[]` | — |
| `duplicate` | `[]` | — |
| `shift` | `[delta: number]` | — |
| `select` | `[key: string]` | — |
| `update-page` | `[title: string]` | — |
| `update-guides` | `[value: boolean]` | — |

## DesignerCondition

源码：`packages/pro/src/designer/components/DesignerCondition.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `label` | `string` | — | — |
| `hint` | `string` | — | — |
| `rule` | `boolean \| SchemaRule` | — | — |
| `siblings` | `DesignField[]` | — | — |
| `selfKey` | `string` | — | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update` | `[rule: SchemaRule \| undefined]` | — |

## FlowDesigner

源码：`packages/pro/src/flow/components/FlowDesigner.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `initialSchema` | `Partial<FlowSchemaV1>` | — | — |
| `runtime` | `FlowRuntimeOverlay` | — | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `change` | `[schema: FlowSchemaV1]` | — |
| `export` | `[json: string]` | — |

## FlowCanvas

源码：`packages/pro/src/flow/components/FlowCanvas.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `schema` | `FlowSchemaV1` | — | — |
| `selection` | `FlowSelection` | — | — |
| `runtime` | `FlowRuntimeOverlay` | — | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `select-node` | `[key: string]` | — |
| `select-edge` | `[key: string]` | — |
| `clear` | `[]` | — |
| `move-node` | `[key: string, x: number, y: number]` | — |
| `move-end` | `[]` | — |
| `connect` | `[from: string, to: string]` | — |
| `add-node` | `[type: FlowNodeType, x: number, y: number]` | — |

## FlowPalette

源码：`packages/pro/src/flow/components/FlowPalette.vue`

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `add` | `[type: FlowNodeType]` | — |

## FlowInspector

源码：`packages/pro/src/flow/components/FlowInspector.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `node` | `FlowNode \| null` | — | — |
| `edge` | `FlowEdge \| null` | — | — |
| `upstream` | `FlowNode \| null` | — | — |
| `downstream` | `FlowNode \| null` | — | — |
| `definition` | `FlowNodeDefinition` | — | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update-node` | `[patch: Partial<Omit<FlowNode, "key">>, tag: string]` | — |
| `update-edge` | `[patch: Partial<Pick<FlowEdge, "label" \| "condition">>, tag: string]` | — |
| `remove` | `[]` | — |
| `duplicate` | `[]` | — |
