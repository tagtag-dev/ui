<!-- 此文件由 scripts/gen-api.mjs 根据组件源码自动生成，请勿手改。 -->

# @tagjs/pro API 参考

> 覆盖 `@tagjs/pro/designer` 与 `@tagjs/pro/flow` 的 15 个组件。运行 `pnpm gen:api` 更新，`pnpm check:api` 校验漂移。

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
| `binding` | `FormBinding` | `undefined` | 节点 / 场景表单绑定：只读模式与字段访问权限。 |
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
| `forms` | `Array<{ value: string; label?: string; fields?: Array<{ name: string; label?: string }>; }>` | — | 可选表单列表，用于在属性面板中配置字段权限。 |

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
| `runtime` | `FlowRuntimeOverlay` | `undefined` | — |
| `readonly` | `boolean` | `false` | 只读进度图模式：禁用编辑交互，仅保留缩放 / 平移 / 适应画布。 |
| `snapToGrid` | `boolean` | `true` | 拖拽时是否吸附 8px 网格，默认开启。 |
| `height` | `string` | `"560px"` | 画布视口高度，支持任意 CSS 长度。 |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `select-node` | `[key: string]` | — |
| `select-nodes` | `[keys: string[]]` | — |
| `toggle-node` | `[key: string]` | — |
| `select-edge` | `[key: string]` | — |
| `clear` | `[]` | — |
| `move-node` | `[key: string, x: number, y: number]` | — |
| `move-nodes` | `[positions: Record<string, { x: number; y: number }>]` | — |
| `move-end` | `[]` | — |
| `connect` | `[from: string, to: string]` | — |
| `add-node` | `[type: FlowNodeType, x: number, y: number]` | — |
| `view-change` | `[view: FlowViewport]` | — |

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
| `nodes` | `FlowNode[]` | — | — |
| `upstream` | `FlowNode \| null` | — | — |
| `downstream` | `FlowNode \| null` | — | — |
| `definition` | `FlowNodeDefinition` | — | — |
| `forms` | `Array<{ value: string; label?: string; fields?: Array<{ name: string; label?: string }>; }>` | — | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update-node` | `[patch: Partial<Omit<FlowNode, "key">>, tag: string]` | — |
| `update-edge` | `[patch: Partial<Pick<FlowEdge, "label" \| "condition">>, tag: string]` | — |
| `reconnect-edge` | `[patch: { from?: string; to?: string }]` | — |
| `remove` | `[]` | — |
| `duplicate` | `[]` | — |

## FlowProgress

源码：`packages/pro/src/flow/runtime/components/FlowProgress.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `schema` | `FlowSchemaV1` | — | — |
| `instance` | `FlowInstance \| null` | `null` | — |
| `runtime` | `FlowRuntimeOverlay` | `undefined` | — |
| `height` | `string` | `"420px"` | — |
| `autoFit` | `boolean` | `true` | 挂载与实例切换时自动适应画布，默认开启。 |

## FlowTaskList

源码：`packages/pro/src/flow/runtime/components/FlowTaskList.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `tasks` | `readonly FlowTask[]` | — | — |
| `title` | `string` | `"待办任务"` | — |
| `defaultStatus` | `FlowTaskFilterStatus` | `"open"` | — |
| `assignee` | `string` | `undefined` | — |
| `nodeKey` | `string` | `undefined` | — |
| `loading` | `boolean` | `false` | — |
| `error` | `string` | `""` | — |
| `selectable` | `boolean` | `true` | — |
| `showFilters` | `boolean` | `true` | — |
| `emptyText` | `string` | `"当前没有符合条件的任务"` | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `action` | `[action: "approve" \| "reject" \| "claim", task: FlowTask]` | — |
| `batch-action` | `[action: "approve" \| "reject", tasks: FlowTask[]]` | — |
| `open` | `[task: FlowTask]` | — |

## FlowApprovalPanel

源码：`packages/pro/src/flow/runtime/components/FlowApprovalPanel.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `task` | `FlowTask \| null` | `null` | — |
| `schema` | `FlowSchemaV1` | — | — |
| `formSchema` | `FormSchemaV1 \| null` | `null` | — |
| `loading` | `boolean` | `false` | — |
| `error` | `string` | `""` | — |
| `disabled` | `boolean` | `false` | — |
| `showActions` | `boolean` | `true` | — |
| `submitLabel` | `string` | `"通过并提交"` | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `submit` | `[ payload: { taskKey: string; outcome: FlowOutcome; comment?: string; formData?: Record<string, unknown>; attachments?: FlowAttachment[]; rejectTo?: string; }, ]` | — |
| `claim` | `[taskKey: string]` | — |
| `transfer` | `[payload: { taskKey: string; to: string }]` | — |
| `delegate` | `[payload: { taskKey: string; to: string }]` | — |
| `addSign` | `[payload: { taskKey: string; to: string }]` | — |

## FlowTimeline

源码：`packages/pro/src/flow/runtime/components/FlowTimeline.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `instance` | `FlowInstance \| null` | `null` | — |
| `entries` | `FlowHistoryEntry[]` | `undefined` | — |
| `title` | `string` | `"审批时间线"` | — |
| `reverse` | `boolean` | `false` | 倒序展示（最新在最上）。 |
| `limit` | `number` | `undefined` | — |

## FlowRuntimePanel

源码：`packages/pro/src/flow/runtime/components/FlowRuntimePanel.vue`

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `instance` | `FlowInstance` | — | — |
| `schema` | `FlowSchemaV1` | — | — |
| `formSchemas` | `Record<string, FormSchemaV1>` | `() => ({})` | 表单 Schema 字典：键为表单 id。 |
| `loading` | `boolean` | `false` | — |
| `error` | `string` | `""` | — |
| `operator` | `string` | `undefined` | 单任务操作时透传给引擎的操作人。 |
| `title` | `string` | `"流程实例"` | — |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `complete` | `[taskKey: string, options: CompleteTaskOptions]` | — |
| `batch-complete` | `[taskKeys: string[], options: CompleteTaskOptions]` | — |
| `claim` | `[taskKey: string]` | — |
| `transfer` | `[taskKey: string, to: string]` | — |
| `delegate` | `[taskKey: string, to: string]` | — |
| `addSign` | `[taskKey: string, to: string]` | — |
| `cancel` | `[]` | — |
