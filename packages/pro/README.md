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

宿主已通过 `@tagjs/ui` 安装 Nuxt UI 插件时可直接使用。请在宿主 CSS 中 `@import "@tagjs/ui";` 之后追加：

```css
@import "@tagjs/pro/styles.css";
```

该入口会让 Tailwind 扫描 Pro 组件使用的类名，无需在宿主再手写 `@source`。组件内部只依赖 `@nuxt/ui` 原语与 `@tagjs/ui/form` 的 `SchemaForm`。

### 设计器能力

- **物料面板**：按分组展示内置物料，支持关键词搜索、拖拽添加或点击插入——选中普通字段时插到其后（字段卡片显示「插入到此之后」徽标），选中容器时落入容器（容器头部显示「新增到此」徽标），未选中时追加到末尾；面板底部提示文案随真实落点动态更新；「结构」页签用树形大纲列出全部容器与字段，点击自动滚动画布定位。
- **画布**：真实控件预览、统一 24 栅格、拖拽排序与插入指示；拖拽字段或容器右缘即可实时调整列宽（自动吸附 1–24 栅格并高亮所在网格轨道与对齐参考线，Esc 取消，双击手柄恢复整行，手柄支持 ← / → 微调），属性面板仅显示当前宽度比例；选中字段后可快速上移、下移、复制、删除；支持 `Shift` / `⌘` / `Ctrl` + 点击多选同父级字段，多选可整体拖动排序、批量复制、批量删除（右侧汇总面板展示已选项，整批操作一步撤销，跨父级点击自动改为单选）；容器标题会标记「新增到此」，明确点击物料的落点。
- **实时校验**：顶部问题条列出空字段名、非法字段名、重复字段名、非法范围 / 正则与失效条件引用；点击问题直接选中并滚动到对应字段。
- **页面设置**：未选中节点时配置表单标题、查看字段 / 容器统计、切换 24 栅格参考线，并提示移动端单列行为。
- **属性面板**：自动记住上次停留页签（切到仅基础页签的容器时临时显示基础，切回字段恢复原页签）；包含基础属性、选项增删改与上移 / 下移排序、按行批量粘贴选项（`名称,值` 或仅名称，支持追加 / 覆盖，`select` / `radio`）、标签页上移 / 下移排序、控件属性（滑块范围 / 步长、文本行数、最大字符数、文件类型与上传限制等）、校验规则（范围、长度、正则、错误提示）与显示 / 禁用条件；条件参考字段按所在容器分组、label 附带存储的 `name`，未命名字段置灰提示「请先填写字段名」，比较值按参考字段控件联动（下拉 / 单选给选项多选下拉、开关给布尔下拉、日期给日期输入、数字给数字输入）；宽度支持预设比例与可点击的 24 格标尺。
- **内置物料**：单行文本、多行文本、颜色、数字、下拉、单选、复选框、开关、日期、时间、日期时间、滑块、评分、金额、手机号、标签输入、文件上传。
- **预览**：预览态可直接校验字段与重置，校验通过后展示可复制的提交数据 JSON（仅包含可见字段），并在桌面 / 平板 / 手机三种宽度间切换，验证 24 栅格在窄屏下的单列回退。
- **历史与持久化**：同一字段的连续输入合并为一步撤销（默认 50 步），支持导出 JSON、下载 JSON 文件，以及在弹窗中粘贴或选择本地文件导入 Schema。
- **快捷键**（焦点不在输入框时）：

| 操作        | 快捷键                                          |
| ----------- | ----------------------------------------------- |
| 撤销 / 重做 | `⌘/Ctrl + Z` / `⌘/Ctrl + Shift + Z`、`Ctrl + Y` |
| 复制字段    | `⌘/Ctrl + D`                                    |
| 删除字段    | `Delete` / `Backspace`（多选时批量删除）        |
| 多选字段    | `Shift` / `⌘` / `Ctrl` + 点击（限同父级）       |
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

- **节点**：开始、结束、任务、审批、条件分支、并行分支（fork）、并行汇聚（join）、抄送、服务调用；支持拖入画布或点击追加，并可通过注册表扩展自定义节点。
- **自定义节点**：`registerFlowNodeDefinition` 注册新类型，可配置标题、说明、图标、色调（`tone`）、出入端口（`inputs` / `outputs`）、是否进入物料面板（`palette`）、默认值（`defaults`）、画布渲染组件（`renderer`）、属性面板组件（`inspector`）与自定义校验（`validate`）；`FlowDesigner` 还提供 `#node` / `#inspector` 插槽做整体替换，返回的注销函数或 `unregisterFlowNodeDefinition` / `resetFlowNodeRegistry` 可回收定义。

```ts
import { defineComponent, h } from "vue";
import { registerFlowNodeDefinition, type FlowNode } from "@tagjs/pro/flow";

const RiskInspector = defineComponent({
  props: { node: { type: Object as () => FlowNode, required: true } },
  emits: ["update"],
  setup(props, { emit }) {
    return () =>
      h("input", {
        value: String(props.node.props?.level ?? ""),
        placeholder: "审核级别",
        onInput: (event: Event) =>
          emit("update", {
            props: {
              ...props.node.props,
              level: (event.target as HTMLInputElement).value,
            },
          }),
      });
  },
});

registerFlowNodeDefinition({
  type: "risk-check",
  label: "风控校验",
  description: "宿主自定义节点",
  icon: "i-lucide-shield-check",
  tone: "error",
  defaults: { props: { level: "L1" } },
  inspector: RiskInspector,
  validate: (node) => (node.props?.level ? [] : ["请填写审核级别"]),
});
```

> 自定义节点需在同一运行环境先完成注册再解析 / 导入 Schema；未注册类型会在导入时被丢弃。运行态引擎对未内置的自定义节点按自动通过处理，业务动作可在 `props` 中声明并由宿主或运行态回调接管。

- **连线**：点击节点右侧圆点（或左侧输入圆点）开始连线，再点击目标节点主体或左侧圆点完成连线；连线中合法目标与输入端口高亮、非法目标置灰，端口热区扩大但视觉尺寸不变；非法连线（自环、重复、无对应端口、节点不存在）在浮动提示条显示具体原因并保持连线态；连线中点击空白区域或按 `Esc` 直接取消且不触发框选；自动拒绝自环、重复连线与开始 / 结束端口不匹配。
- **属性面板**：标题、说明、审批模式（或签 / 会签 / 依次审批）、处理人规则（用户 / 角色 / 部门 / 发起人 / 发起人主管 / 表单字段 / 表达式）、处理时限、绑定表单（传入 `forms` 时下拉选择「未绑定表单 / 具体表单」，当前值不在候选中时保留回显；未传 `forms` 时回退文本输入）、绑定表单覆盖与字段权限（按字段 `name`）、条件表达式；连线可编辑标签与分支条件。
- **画布交互**：拖拽节点、`Delete` 删除、`⌘/Ctrl + D` 复制（支持多选复制）、`Alt + 方向键` 按 8px 网格微调（`Alt + Shift + 方向键` 1px 细调，长按连续微调合并为一步撤销）、`Escape` 取消选择与连线；滚轮 / 工具栏缩放、按住空格或中键平移、双击空白处复位视图、一键适应画布；快捷键弹窗完整列出全部操作；空白处框选多选、Shift 点击增减，选中后整体拖动并支持六向对齐与水平 / 垂直分布；拖动时按 8px 网格吸附并显示对齐参考线；属性面板可重连连线起点 / 终点；自动布局按开始节点分层。触摸设备支持单指平移 / 拖动节点、双指捏合缩放与点按空白取消选择；设计器与运行态组件在窄屏自动单列堆叠并放大触控目标。
- **校验**：缺少开始 / 结束、重复开始、不可达节点、未知端点、自环与重复连线、fork / join 出入度、处理人规则完整性与自定义节点校验器实时提示；`path` 指向 `nodes[i]` / `edges[i]` 的问题可点击（可键盘聚焦），点击后选中对应节点或连线并聚焦画布位置，schema 级问题保持纯文本。
- **导入导出**：Flow Schema 保留节点 key（连线依赖 key），支持下载 `{id}.json` 本地文件、弹窗内粘贴 JSON 或选择本地 JSON 文件（带读取竞态令牌与失败提示），导入时重新归一化并丢弃非法连线；物料面板支持按节点名称 / 类型 / 说明搜索并带空结果提示。演示站（`apps/pro`）自动把最近设计稿草稿写入 localStorage（`tagjs-pro-form-draft` / `tagjs-pro-flow-draft`），刷新后恢复，「重置为示例」清除草稿键，运行态实例存储互不影响。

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

- **自动推进**：开始、条件、抄送、服务、fork、join 节点自动通过；`task` / `approval` 生成待办并暂停。
- **并行与审批模式**：`fork` 把令牌复制到所有出边，`join` 等待全部入边到达后汇聚；人工节点支持 `any`（或签）、`all`（会签）、`sequential`（依次审批），实例以 `tokens` 记录多令牌进度。
- **处理人规则**：节点 `assignees` 支持 `user` / `role` / `dept` / `initiator` / `initiatorLeader` / `formField` / `expression`；角色、部门与主管由宿主注入 `directory`（`expandRole` / `expandDept` / `getLeader`），也支持 `resolver` 自定义解析；解析失败写入 `unresolved-assignee`。
- **条件分支**：连线 `condition` 优先，其次条件节点 `expression`；支持 `&&`、`||`、`!`、比较运算、括号与 `a.b` 路径取值，不执行 `eval`。
- **审批结果**：`approve` / `submit` / `skip` 继续推进；`reject` 配合 `rejectTo` 回退到指定任务 / 审批节点并开启新一轮 `attempt`，历史、任务与 `nodeData` 表单快照都会保留，缺省 `rejectTo` 时直接取消；也可 `cancelFlowInstance` 手动取消。
- **任务协作**：`claimTask` 认领、`transferTask` 转办、`delegateTask` 委派（处理后返回原处理人）、`addSignTask` 加签、`withdrawFlowInstance` 撤回、`expireTask` 超时取消 / 自动通过、`markCcRead` 抄送已读回执；`getPendingTasks` / `getPendingTasksFor` / `listPendingTasks` 用于待办查询。
- **表单绑定**：节点 `formBinding` 声明表单、模式（create / edit / readonly）与字段权限（visible / readonly / required / hidden）；运行态 `SchemaRenderer` 接收 `binding` 后自动套用，`applyFormBinding` 可单独使用。
- **领域事件与存储**：实例追加 `events`（`task-created`、`task-completed`、`instance-withdrawn` 等）；`createProcessDefinition` / `publishProcessDefinition` 管理不可变发布版本与校验和，`InMemoryFlowDefinitionStore` / `InMemoryFlowInstanceStore` 提供版本化定义与带 `revision` 乐观锁的实例存储。
- **可观测**：实例包含 `tokens`、`history` 轨迹、`issues` 运行问题、`ccs` 抄送记录、`nodeData` 节点数据、`completedNodeKeys` 与 `variables`，整体可 JSON 持久化。
- **持久化**：`serializeFlowInstanceToString` / `parseFlowInstance` 提供 v2 快照，并兼容读取 v1 旧快照（自动迁移为单令牌）；恢复时逐项校验并丢弃非法任务、轨迹与问题。
- **画布联动**：把实例派生的 `FlowRuntimeOverlay` 传给 `FlowDesigner`（或 `FlowCanvas`），即可高亮当前 / 已完成 / 异常节点，并把已走过的连线转为绿色；`buildFlowRuntimeOverlay` 可直接生成该叠加。
- **前端服务节点**：`startFlowInstance` / `completeFlowTask` 支持传入 `services` 执行器表（键为节点 `props.handler` 或节点 key），同步执行宿主接口并可写回变量与审计输出；抛错记录 `service-error` 并暂停令牌，设计器属性面板可直接配置 handler 名称。
- **运行态组件**：`FlowRuntimePanel` 组合进度图、待办列表、审批面板、时间线与变量快照；亦可按需单独使用 `FlowProgress`（只读进度图）、`FlowTaskList`（状态 / 关键词筛选、批量通过 / 驳回）、`FlowApprovalPanel`（表单字段权限、意见、驳回到上游、认领 / 转办 / 委派 / 加签）、`FlowTimeline`（审批记录）。辅助函数 `filterFlowTasks`、`findFlowRejectTargets`、`toFlowFormBinding`、`getNodeLatestData`、`batchCompleteFlowTasks`、`summarizeFlowInstance` 可脱离组件独立使用。
- **异常兜底**：缺少开始节点抛 `FlowRuntimeError`；环路触发 `loop-guard`，死胡同与表达式错误写入 `issues` 而不丢轨迹。

```vue
<script setup lang="ts">
import {
  FlowRuntimePanel,
  completeFlowTask,
  type CompleteTaskOptions,
  type FlowInstance,
  type FlowSchemaV1,
} from "@tagjs/pro/flow";
import type { FormSchemaV1 } from "@tagjs/pro/designer";

const props = defineProps<{
  instance: FlowInstance;
  schema: FlowSchemaV1;
  formSchemas: Record<string, FormSchemaV1>;
}>();

function onComplete(taskKey: string, options: CompleteTaskOptions) {
  // 推演新实例并持久化，父组件回传新的 instance
  const next = completeFlowTask(props.instance, props.schema, taskKey, options);
  emit("update:instance", next);
}
</script>

<template>
  <FlowRuntimePanel
    :instance="instance"
    :schema="schema"
    :form-schemas="formSchemas"
    @complete="onComplete"
    @batch-complete="onBatchComplete"
    @claim="onClaim"
    @transfer="onTransfer"
    @delegate="onDelegate"
    @add-sign="onAddSign"
    @cancel="onCancel"
  />
</template>
```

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
