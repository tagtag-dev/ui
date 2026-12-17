# @tagjs/pro

TagTag Framework 的**免费开源增强层**（MIT）。以可选包的形式在 Core / UI / Admin 之上叠加通用增强组件，不侵入核心代码，不设置付费或授权门槛。

## 能力

| 能力                 | 说明                                                                                               |
| -------------------- | -------------------------------------------------------------------------------------------------- |
| 低代码通用拖拽设计器 | 表单设计器 + 运行态渲染器 + 流程设计器 + 流程运行态引擎，产出可持久化的 JSON Schema，可导出 / 导入 |

> 后续基于这些组件构建的 BPM 系统独立演进。

## 表单设计器

完整示例见 `apps/pro`：`pnpm dev:pro` 启动后访问 http://localhost:5190 。

```vue
<script setup lang="ts">
import { FormDesigner, defaultWidgetRegistry } from "@tagjs/pro/designer";
import type { FormSchemaV1 } from "@tagjs/pro/designer";

function onChange(schema: FormSchemaV1) {
  // 设计态变更：可用于自动保存
}

function onExport(json: string) {
  // 导出 Schema JSON（已剥离设计期 key）
}
</script>

<template>
  <FormDesigner @change="onChange" @export="onExport" />
</template>
```

宿主已通过 `@tagjs/ui` 安装 Nuxt UI 插件时可直接使用；组件内部只依赖 `@nuxt/ui` 原语与 `@tagjs/ui/form` 的 `SchemaForm`。

### 设计器能力

- **物料面板**：按分组展示内置物料，支持关键词搜索、拖拽添加或点击插入——选中字段时插到其后，选中容器时落入容器；「结构」页签用树形大纲列出全部容器与字段，点击自动滚动画布定位。
- **画布**：真实控件预览、统一 24 栅格、拖拽排序与插入指示；选中字段后可快速上移、下移、复制、删除；容器标题会标记「新增到此」，明确点击物料的落点。
- **实时校验**：顶部问题条列出空字段名、非法字段名、重复字段名、非法范围 / 正则与失效条件引用；点击问题直接选中并滚动到对应字段。
- **页面设置**：未选中节点时配置表单标题、查看字段 / 容器统计、切换 24 栅格参考线，并提示移动端单列行为。
- **属性面板**：基础属性、选项增删改（`select` / `radio`）、控件属性（滑块范围 / 步长、文本行数、最大字符数、文件类型与上传限制等）、校验规则（范围、长度、正则、错误提示）与显示 / 禁用条件（字段 / 操作符 / 比较值）；宽度支持预设比例与可点击的 24 格标尺。
- **内置物料**：单行文本、多行文本、颜色、数字、下拉、单选、复选框、开关、日期、时间、日期时间、滑块、评分、金额、手机号、标签输入、文件上传。
- **预览**：预览态可直接校验字段与重置，校验通过后展示可复制的提交数据 JSON（仅包含可见字段），并在桌面 / 平板 / 手机三种宽度间切换，验证 24 栅格在窄屏下的单列回退。
- **历史与持久化**：同一字段的连续输入合并为一步撤销（默认 50 步），支持导出 JSON、下载 JSON 文件，以及在弹窗中粘贴或选择本地文件导入 Schema。
- **快捷键**（焦点不在输入框时）：

| 操作        | 快捷键                                          |
| ----------- | ----------------------------------------------- |
| 撤销 / 重做 | `⌘/Ctrl + Z` / `⌘/Ctrl + Shift + Z`、`Ctrl + Y` |
| 复制字段    | `⌘/Ctrl + D`                                    |
| 删除字段    | `Delete` / `Backspace`                          |
| 取消选择    | `Escape`                                        |
| 调整顺序    | `Alt + ↑` / `Alt + ↓`                           |

### 运行态渲染

设计器导出的 Schema 可直接交给 `SchemaRenderer`，条件、校验与 24 栅格布局自动生效：

```vue
<script setup lang="ts">
import { SchemaRenderer } from "@tagjs/pro/designer";
import type { FormSchemaV1 } from "@tagjs/pro/designer";

const schema: FormSchemaV1 = JSON.parse(savedJSON);

function onSubmit(data: Record<string, unknown>) {
  // 只包含当前可见字段，隐藏分支不会提交
  console.log(data);
}
</script>

<template>
  <SchemaRenderer
    :schema="schema"
    :initial-state="{ name: '张三' }"
    title="请假申请"
    submit-label="提交申请"
    show-reset
    @submit="onSubmit"
  />
</template>
```

`SchemaRenderer` 暴露 `state` 与 `reset()`；`toRuntimeForm` / `createRuntimeState` / `toSubmitData` 也可单独使用，适配宿主自有的表单外壳。

### 也可以只用逻辑层

```ts
import { useFormDesigner, parseFormSchema, toFormFields } from "@tagjs/pro/designer";

const designer = useFormDesigner();
designer.add("input");
designer.update(designer.fields.value[0]!.key, { label: "姓名", required: true });

// 运行态：编译为 SchemaForm 字段
const fields = toFormFields(designer.fields.value);

// 持久化
const json = designer.exportJSON();
const schema = parseFormSchema(json);
```

## 流程设计器

示例见 `apps/pro`：`pnpm dev:pro` 启动后访问 http://localhost:5190/flow 。

```vue
<script setup lang="ts">
import { FlowDesigner } from "@tagjs/pro/flow";
import type { FlowSchemaV1 } from "@tagjs/pro/flow";

const schema: FlowSchemaV1 = {
  version: 1,
  id: "leave-flow",
  nodes: [],
  edges: [],
};

function onChange(next: FlowSchemaV1) {
  // 设计态变更：可用于自动保存
}
</script>

<template>
  <FlowDesigner :initial-schema="schema" @change="onChange" />
</template>
```

### 流程能力

- **节点**：开始、结束、任务、审批、条件分支、抄送、服务调用；支持拖入画布或点击追加。
- **连线**：点击节点右侧圆点，再点目标节点左侧圆点；自动拒绝自环、重复连线与开始 / 结束端口不匹配。
- **属性面板**：标题、说明、处理人 / 角色、绑定表单 ID、条件表达式；连线可编辑标签与分支条件。
- **画布交互**：拖拽节点、`Delete` 删除、`⌘/Ctrl + D` 复制、`Alt + 方向键` 微调、`Escape` 取消；自动布局按开始节点分层。
- **校验**：缺少开始 / 结束、重复开始、不可达节点、未知端点、自环与重复连线实时提示。
- **导入导出**：Flow Schema 保留节点 key（连线依赖 key），导入时重新归一化并丢弃非法连线。

```ts
interface FlowSchemaV1 {
  version: 1;
  id: string;
  title?: string;
  nodes: FlowNode[];
  edges: FlowEdge[];
}
```

### 流程运行态

引擎是纯函数：输入 Schema 与实例快照，返回新的实例，不依赖 Vue 与后端，可直接落到任意存储。

```ts
import {
  startFlowInstance,
  completeFlowTask,
  cancelFlowInstance,
  getPendingTask,
  parseFlowInstance,
  serializeFlowInstanceToString,
  type FlowInstance,
} from "@tagjs/pro/flow";

let instance: FlowInstance = startFlowInstance(schema, {
  variables: { days: 5 },
});

const task = getPendingTask(instance); // 主管审批
instance = completeFlowTask(instance, schema, task!.key, {
  outcome: "approve",
  operator: "alice",
});

// 驳回回退：目标必须是 task / approval 节点
instance = completeFlowTask(instance, schema, task!.key, {
  outcome: "reject",
  rejectTo: "n2",
  comment: "请补充证明材料",
});

// 持久化与恢复
const saved = serializeFlowInstanceToString(instance);
instance = parseFlowInstance(saved);
```

- **自动推进**：开始、条件、抄送、服务节点自动通过；`task` / `approval` 生成待办并暂停。
- **条件分支**：连线 `condition` 优先，其次条件节点 `expression`；支持 `&&`、`||`、`!`、比较运算、括号与 `a.b` 路径取值，不执行 `eval`。
- **审批结果**：`approve` / `submit` 继续推进；`reject` 配合 `rejectTo` 回退到指定任务 / 审批节点并重置其下游进度，缺省 `rejectTo` 时直接取消；也可 `cancelFlowInstance` 手动取消。
- **可观测**：实例包含 `history` 轨迹、`issues` 运行问题、`completedNodeKeys` 与 `variables`，整体可 JSON 持久化。
- **持久化**：`serializeFlowInstanceToString` / `parseFlowInstance` 提供版本化快照，恢复时逐项校验并丢弃非法任务、轨迹与问题。
- **画布联动**：把实例派生的 `FlowRuntimeOverlay` 传给 `FlowDesigner`（或 `FlowCanvas`），即可高亮当前 / 已完成 / 异常节点，并把已走过的连线转为绿色。
- **异常兜底**：缺少开始节点抛 `FlowRuntimeError`；环路触发 `loop-guard`，死胡同与表达式错误写入 `issues` 而不丢轨迹。

## Schema v1

```ts
interface FormSchemaV1 {
  version: 1;
  id: string;
  title?: string;
  columns: number; // 固定 24，旧数据导入时自动迁移
  fields: DesignField[];
}
```

- `DesignField.key` 是设计期稳定标识，**导出时剥离**，导入时重新生成。
- `visible` / `disabled` 用声明式规则（`eq`、`neq`、`in`、`notIn`、`empty`、`notEmpty`、`gt`、`lt`、`contains`），运行前编译为 `SchemaForm` 需要的函数。
- `rules` 描述长度、范围与正则校验，编译为字段级 `validate`；必填仍由 `required` 承担。

## 自定义物料

```ts
import { createWidgetRegistry, registerWidget, useFormDesigner } from "@tagjs/pro/designer";

registerWidget({
  widget: "rate",
  label: "评分",
  group: "advanced",
  defaults: { label: "评分" },
});

const designer = useFormDesigner({ registry: createWidgetRegistry([/* ... */]) });
```

物料面板、画布与属性面板均由注册表驱动；`inspector` 可传入 `FormFieldSchema[]` 覆盖基础属性项，`propFields` 声明写入 `field.props` 的控件属性项。

## 现有导出

`@tagjs/pro` 另保留 `useLicenseStore`、`parseLicenseKey` 等工具，仅作为可选的功能开关与信息展示辅助，不再承担商业授权或收费校验。
