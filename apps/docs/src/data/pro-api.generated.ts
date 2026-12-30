/* 此文件由 scripts/gen-api.mjs 根据组件源码自动生成，请勿手改。 */

import type { ApiComponent } from "./api.generated";

export const PRO_API_COMPONENTS: ApiComponent[] = [
  {
    "name": "FormDesigner",
    "source": "packages/pro/src/designer/components/FormDesigner.vue",
    "props": [
      {
        "name": "initialSchema",
        "type": "Partial<FormSchemaV1>",
        "optional": true,
        "description": ""
      },
      {
        "name": "registry",
        "type": "WidgetRegistry",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [
      {
        "name": "change",
        "type": "[schema: FormSchemaV1]",
        "optional": false,
        "description": ""
      },
      {
        "name": "export",
        "type": "[json: string]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": []
  },
  {
    "name": "SchemaRenderer",
    "source": "packages/pro/src/designer/components/SchemaRenderer.vue",
    "props": [
      {
        "name": "schema",
        "type": "FormSchemaV1",
        "optional": false,
        "description": ""
      },
      {
        "name": "binding",
        "type": "FormBinding",
        "optional": true,
        "description": "节点 / 场景表单绑定：只读模式与字段访问权限。",
        "default": "undefined"
      },
      {
        "name": "initialState",
        "type": "Record<string, unknown>",
        "optional": true,
        "description": "覆盖默认值的初始数据（例如编辑已有记录）。",
        "default": "undefined"
      },
      {
        "name": "columns",
        "type": "number",
        "optional": true,
        "description": "覆盖 Schema 的列数（默认 24 栅格）。",
        "default": "undefined"
      },
      {
        "name": "title",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "description",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "disabled",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "loading",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "showFooter",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "true"
      },
      {
        "name": "showReset",
        "type": "boolean",
        "optional": true,
        "description": "是否显示重置按钮（复用表单的取消位）。",
        "default": "false"
      },
      {
        "name": "submitLabel",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\"提交\""
      },
      {
        "name": "resetLabel",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\"重置\""
      }
    ],
    "emits": [
      {
        "name": "submit",
        "type": "[data: Record<string, unknown>, state: Record<string, unknown>]",
        "optional": false,
        "description": ""
      },
      {
        "name": "error",
        "type": "[event: unknown]",
        "optional": false,
        "description": ""
      },
      {
        "name": "change",
        "type": "[state: Record<string, unknown>]",
        "optional": false,
        "description": ""
      },
      {
        "name": "reset",
        "type": "[]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": []
  },
  {
    "name": "DesignerCanvas",
    "source": "packages/pro/src/designer/components/DesignerCanvas.vue",
    "props": [
      {
        "name": "fields",
        "type": "DesignField[]",
        "optional": false,
        "description": ""
      },
      {
        "name": "selectedKey",
        "type": "string | null",
        "optional": false,
        "description": ""
      },
      {
        "name": "addTargetKey",
        "type": "string | null",
        "optional": true,
        "description": ""
      },
      {
        "name": "showGuides",
        "type": "boolean",
        "optional": true,
        "description": ""
      },
      {
        "name": "dropTarget",
        "type": "DesignerDropTarget | null",
        "optional": false,
        "description": ""
      },
      {
        "name": "mode",
        "type": "\"design\" | \"preview\"",
        "optional": false,
        "description": ""
      },
      {
        "name": "previewFields",
        "type": "FormFieldSchema[]",
        "optional": false,
        "description": ""
      },
      {
        "name": "previewState",
        "type": "Record<string, unknown>",
        "optional": false,
        "description": ""
      },
      {
        "name": "activeTabs",
        "type": "Record<string, string>",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [
      {
        "name": "select",
        "type": "[key: string]",
        "optional": false,
        "description": ""
      },
      {
        "name": "remove",
        "type": "[key: string]",
        "optional": false,
        "description": ""
      },
      {
        "name": "duplicate",
        "type": "[key: string]",
        "optional": false,
        "description": ""
      },
      {
        "name": "preview-reset",
        "type": "[]",
        "optional": false,
        "description": ""
      },
      {
        "name": "drag-start",
        "type": "[payload: DesignerDragPayload]",
        "optional": false,
        "description": ""
      },
      {
        "name": "drag-end",
        "type": "[]",
        "optional": false,
        "description": ""
      },
      {
        "name": "drop-index",
        "type": "[target: DesignerDropTarget]",
        "optional": false,
        "description": ""
      },
      {
        "name": "drop-at",
        "type": "[target: DesignerDropTarget]",
        "optional": false,
        "description": ""
      },
      {
        "name": "tab-change",
        "type": "[key: string, tab: string]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": []
  },
  {
    "name": "DesignerPalette",
    "source": "packages/pro/src/designer/components/DesignerPalette.vue",
    "props": [
      {
        "name": "groups",
        "type": "Array<{ key: string; label: string; widgets: WidgetDefinition[] }>",
        "optional": false,
        "description": ""
      }
    ],
    "emits": [
      {
        "name": "add",
        "type": "[widget: string]",
        "optional": false,
        "description": ""
      },
      {
        "name": "drag-start",
        "type": "[widget: string]",
        "optional": false,
        "description": ""
      },
      {
        "name": "drag-end",
        "type": "[]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": []
  },
  {
    "name": "DesignerInspector",
    "source": "packages/pro/src/designer/components/DesignerInspector.vue",
    "props": [
      {
        "name": "field",
        "type": "DesignField | null",
        "optional": false,
        "description": ""
      },
      {
        "name": "fields",
        "type": "FormFieldSchema[]",
        "optional": false,
        "description": ""
      },
      {
        "name": "title",
        "type": "string",
        "optional": true,
        "description": ""
      },
      {
        "name": "fieldCount",
        "type": "number",
        "optional": true,
        "description": ""
      },
      {
        "name": "containerCount",
        "type": "number",
        "optional": true,
        "description": ""
      },
      {
        "name": "showGuides",
        "type": "boolean",
        "optional": true,
        "description": ""
      },
      {
        "name": "valueType",
        "type": "WidgetValueType",
        "optional": true,
        "description": ""
      },
      {
        "name": "propFields",
        "type": "FormFieldSchema[]",
        "optional": true,
        "description": ""
      },
      {
        "name": "siblings",
        "type": "DesignField[]",
        "optional": true,
        "description": ""
      },
      {
        "name": "parent",
        "type": "DesignField | null",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [
      {
        "name": "update",
        "type": "[patch: Partial<Omit<DesignField, \"key\">>, tag?: string]",
        "optional": false,
        "description": ""
      },
      {
        "name": "remove",
        "type": "[]",
        "optional": false,
        "description": ""
      },
      {
        "name": "duplicate",
        "type": "[]",
        "optional": false,
        "description": ""
      },
      {
        "name": "shift",
        "type": "[delta: number]",
        "optional": false,
        "description": ""
      },
      {
        "name": "select",
        "type": "[key: string]",
        "optional": false,
        "description": ""
      },
      {
        "name": "update-page",
        "type": "[title: string]",
        "optional": false,
        "description": ""
      },
      {
        "name": "update-guides",
        "type": "[value: boolean]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": []
  },
  {
    "name": "DesignerCondition",
    "source": "packages/pro/src/designer/components/DesignerCondition.vue",
    "props": [
      {
        "name": "label",
        "type": "string",
        "optional": false,
        "description": ""
      },
      {
        "name": "hint",
        "type": "string",
        "optional": true,
        "description": ""
      },
      {
        "name": "rule",
        "type": "boolean | SchemaRule",
        "optional": true,
        "description": ""
      },
      {
        "name": "siblings",
        "type": "DesignField[]",
        "optional": false,
        "description": ""
      },
      {
        "name": "selfKey",
        "type": "string",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [
      {
        "name": "update",
        "type": "[rule: SchemaRule | undefined]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": []
  },
  {
    "name": "FlowDesigner",
    "source": "packages/pro/src/flow/components/FlowDesigner.vue",
    "props": [
      {
        "name": "initialSchema",
        "type": "Partial<FlowSchemaV1>",
        "optional": true,
        "description": ""
      },
      {
        "name": "runtime",
        "type": "FlowRuntimeOverlay",
        "optional": true,
        "description": ""
      },
      {
        "name": "forms",
        "type": "Array<{ value: string; label?: string; fields?: Array<{ name: string; label?: string }>; }>",
        "optional": true,
        "description": "可选表单列表，用于在属性面板中配置字段权限。"
      }
    ],
    "emits": [
      {
        "name": "change",
        "type": "[schema: FlowSchemaV1]",
        "optional": false,
        "description": ""
      },
      {
        "name": "export",
        "type": "[json: string]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": []
  },
  {
    "name": "FlowCanvas",
    "source": "packages/pro/src/flow/components/FlowCanvas.vue",
    "props": [
      {
        "name": "schema",
        "type": "FlowSchemaV1",
        "optional": false,
        "description": ""
      },
      {
        "name": "selection",
        "type": "FlowSelection",
        "optional": false,
        "description": ""
      },
      {
        "name": "runtime",
        "type": "FlowRuntimeOverlay",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "readonly",
        "type": "boolean",
        "optional": true,
        "description": "只读进度图模式：禁用编辑交互，仅保留缩放 / 平移 / 适应画布。",
        "default": "false"
      },
      {
        "name": "snapToGrid",
        "type": "boolean",
        "optional": true,
        "description": "拖拽时是否吸附 8px 网格，默认开启。",
        "default": "true"
      },
      {
        "name": "height",
        "type": "string",
        "optional": true,
        "description": "画布视口高度，支持任意 CSS 长度。",
        "default": "\"560px\""
      }
    ],
    "emits": [
      {
        "name": "select-node",
        "type": "[key: string]",
        "optional": false,
        "description": ""
      },
      {
        "name": "select-nodes",
        "type": "[keys: string[]]",
        "optional": false,
        "description": ""
      },
      {
        "name": "toggle-node",
        "type": "[key: string]",
        "optional": false,
        "description": ""
      },
      {
        "name": "select-edge",
        "type": "[key: string]",
        "optional": false,
        "description": ""
      },
      {
        "name": "clear",
        "type": "[]",
        "optional": false,
        "description": ""
      },
      {
        "name": "move-node",
        "type": "[key: string, x: number, y: number]",
        "optional": false,
        "description": ""
      },
      {
        "name": "move-nodes",
        "type": "[positions: Record<string, { x: number; y: number }>]",
        "optional": false,
        "description": ""
      },
      {
        "name": "move-end",
        "type": "[]",
        "optional": false,
        "description": ""
      },
      {
        "name": "connect",
        "type": "[from: string, to: string]",
        "optional": false,
        "description": ""
      },
      {
        "name": "add-node",
        "type": "[type: FlowNodeType, x: number, y: number]",
        "optional": false,
        "description": ""
      },
      {
        "name": "view-change",
        "type": "[view: FlowViewport]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": []
  },
  {
    "name": "FlowPalette",
    "source": "packages/pro/src/flow/components/FlowPalette.vue",
    "props": [],
    "emits": [
      {
        "name": "add",
        "type": "[type: FlowNodeType]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": []
  },
  {
    "name": "FlowInspector",
    "source": "packages/pro/src/flow/components/FlowInspector.vue",
    "props": [
      {
        "name": "node",
        "type": "FlowNode | null",
        "optional": false,
        "description": ""
      },
      {
        "name": "edge",
        "type": "FlowEdge | null",
        "optional": false,
        "description": ""
      },
      {
        "name": "nodes",
        "type": "FlowNode[]",
        "optional": true,
        "description": ""
      },
      {
        "name": "upstream",
        "type": "FlowNode | null",
        "optional": true,
        "description": ""
      },
      {
        "name": "downstream",
        "type": "FlowNode | null",
        "optional": true,
        "description": ""
      },
      {
        "name": "definition",
        "type": "FlowNodeDefinition",
        "optional": true,
        "description": ""
      },
      {
        "name": "forms",
        "type": "Array<{ value: string; label?: string; fields?: Array<{ name: string; label?: string }>; }>",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [
      {
        "name": "update-node",
        "type": "[patch: Partial<Omit<FlowNode, \"key\">>, tag: string]",
        "optional": false,
        "description": ""
      },
      {
        "name": "update-edge",
        "type": "[patch: Partial<Pick<FlowEdge, \"label\" | \"condition\">>, tag: string]",
        "optional": false,
        "description": ""
      },
      {
        "name": "reconnect-edge",
        "type": "[patch: { from?: string; to?: string }]",
        "optional": false,
        "description": ""
      },
      {
        "name": "remove",
        "type": "[]",
        "optional": false,
        "description": ""
      },
      {
        "name": "duplicate",
        "type": "[]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": []
  },
  {
    "name": "FlowProgress",
    "source": "packages/pro/src/flow/runtime/components/FlowProgress.vue",
    "props": [
      {
        "name": "schema",
        "type": "FlowSchemaV1",
        "optional": false,
        "description": ""
      },
      {
        "name": "instance",
        "type": "FlowInstance | null",
        "optional": true,
        "description": "",
        "default": "null"
      },
      {
        "name": "runtime",
        "type": "FlowRuntimeOverlay",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "height",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\"420px\""
      },
      {
        "name": "autoFit",
        "type": "boolean",
        "optional": true,
        "description": "挂载与实例切换时自动适应画布，默认开启。",
        "default": "true"
      }
    ],
    "emits": [],
    "slots": []
  },
  {
    "name": "FlowTaskList",
    "source": "packages/pro/src/flow/runtime/components/FlowTaskList.vue",
    "props": [
      {
        "name": "tasks",
        "type": "readonly FlowTask[]",
        "optional": false,
        "description": ""
      },
      {
        "name": "title",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\"待办任务\""
      },
      {
        "name": "defaultStatus",
        "type": "FlowTaskFilterStatus",
        "optional": true,
        "description": "",
        "default": "\"open\""
      },
      {
        "name": "assignee",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "nodeKey",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "loading",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "error",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\"\""
      },
      {
        "name": "selectable",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "true"
      },
      {
        "name": "showFilters",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "true"
      },
      {
        "name": "emptyText",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\"当前没有符合条件的任务\""
      }
    ],
    "emits": [
      {
        "name": "action",
        "type": "[action: \"approve\" | \"reject\" | \"claim\", task: FlowTask]",
        "optional": false,
        "description": ""
      },
      {
        "name": "batch-action",
        "type": "[action: \"approve\" | \"reject\", tasks: FlowTask[]]",
        "optional": false,
        "description": ""
      },
      {
        "name": "open",
        "type": "[task: FlowTask]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": []
  },
  {
    "name": "FlowApprovalPanel",
    "source": "packages/pro/src/flow/runtime/components/FlowApprovalPanel.vue",
    "props": [
      {
        "name": "task",
        "type": "FlowTask | null",
        "optional": true,
        "description": "",
        "default": "null"
      },
      {
        "name": "schema",
        "type": "FlowSchemaV1",
        "optional": false,
        "description": ""
      },
      {
        "name": "formSchema",
        "type": "FormSchemaV1 | null",
        "optional": true,
        "description": "",
        "default": "null"
      },
      {
        "name": "loading",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "error",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\"\""
      },
      {
        "name": "disabled",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "showActions",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "true"
      },
      {
        "name": "submitLabel",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\"通过并提交\""
      }
    ],
    "emits": [
      {
        "name": "submit",
        "type": "[ payload: { taskKey: string; outcome: FlowOutcome; comment?: string; formData?: Record<string, unknown>; attachments?: FlowAttachment[]; rejectTo?: string; }, ]",
        "optional": false,
        "description": ""
      },
      {
        "name": "claim",
        "type": "[taskKey: string]",
        "optional": false,
        "description": ""
      },
      {
        "name": "transfer",
        "type": "[payload: { taskKey: string; to: string }]",
        "optional": false,
        "description": ""
      },
      {
        "name": "delegate",
        "type": "[payload: { taskKey: string; to: string }]",
        "optional": false,
        "description": ""
      },
      {
        "name": "addSign",
        "type": "[payload: { taskKey: string; to: string }]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": []
  },
  {
    "name": "FlowTimeline",
    "source": "packages/pro/src/flow/runtime/components/FlowTimeline.vue",
    "props": [
      {
        "name": "instance",
        "type": "FlowInstance | null",
        "optional": true,
        "description": "",
        "default": "null"
      },
      {
        "name": "entries",
        "type": "FlowHistoryEntry[]",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "title",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\"审批时间线\""
      },
      {
        "name": "reverse",
        "type": "boolean",
        "optional": true,
        "description": "倒序展示（最新在最上）。",
        "default": "false"
      },
      {
        "name": "limit",
        "type": "number",
        "optional": true,
        "description": "",
        "default": "undefined"
      }
    ],
    "emits": [],
    "slots": []
  },
  {
    "name": "FlowRuntimePanel",
    "source": "packages/pro/src/flow/runtime/components/FlowRuntimePanel.vue",
    "props": [
      {
        "name": "instance",
        "type": "FlowInstance",
        "optional": false,
        "description": ""
      },
      {
        "name": "schema",
        "type": "FlowSchemaV1",
        "optional": false,
        "description": ""
      },
      {
        "name": "formSchemas",
        "type": "Record<string, FormSchemaV1>",
        "optional": true,
        "description": "表单 Schema 字典：键为表单 id。",
        "default": "() => ({})"
      },
      {
        "name": "loading",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "error",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\"\""
      },
      {
        "name": "operator",
        "type": "string",
        "optional": true,
        "description": "单任务操作时透传给引擎的操作人。",
        "default": "undefined"
      },
      {
        "name": "title",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\"流程实例\""
      }
    ],
    "emits": [
      {
        "name": "complete",
        "type": "[taskKey: string, options: CompleteTaskOptions]",
        "optional": false,
        "description": ""
      },
      {
        "name": "batch-complete",
        "type": "[taskKeys: string[], options: CompleteTaskOptions]",
        "optional": false,
        "description": ""
      },
      {
        "name": "claim",
        "type": "[taskKey: string]",
        "optional": false,
        "description": ""
      },
      {
        "name": "transfer",
        "type": "[taskKey: string, to: string]",
        "optional": false,
        "description": ""
      },
      {
        "name": "delegate",
        "type": "[taskKey: string, to: string]",
        "optional": false,
        "description": ""
      },
      {
        "name": "addSign",
        "type": "[taskKey: string, to: string]",
        "optional": false,
        "description": ""
      },
      {
        "name": "cancel",
        "type": "[]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": []
  }
];
