# 表单

## Form

组合 `UForm`，内置栅格、页脚与提交态。

| 属性                                         | 默认                      | 说明                                                          |
| -------------------------------------------- | ------------------------- | ------------------------------------------------------------- |
| `state`                                      | —                         | 必填，响应式表单对象                                          |
| `schema`                                     | —                         | Standard Schema（zod / valibot 等）                           |
| `validate` / `validateOn`                    | —                         | 自定义校验与时机                                              |
| `loading` / `loadingAuto` / `disabled`       | `false`                   | 提交态 / 自动禁用字段                                         |
| `columns`                                    | `1`                       | `number`，1–4 用预设类，其余走 CSS 栅格（如 24），`sm` 起生效 |
| `showFooter` / `showCancel` / `align`        | `true` / `true` / `"end"` | 页脚                                                          |
| `submitLabel` / `cancelLabel` / `submitIcon` | —                         | 按钮                                                          |

- 事件：`submit`、`error`、`cancel`；插槽：`default`、`footer`、`actions`、`submit`

## FormItem

字段包装（`UFormField`）：`name`、`label`、`description`、`help` / `hint`、`error`、`required`、`size`、`orientation`、`span: 1|2|3|"full"`、`errorPattern`、`eagerValidation`、`validateOnInputDelay`。

## FormDialog

`Dialog` + `Form`，内置提交生命周期。

| 属性                                          | 默认                       | 说明                               |
| --------------------------------------------- | -------------------------- | ---------------------------------- |
| `v-model:open`                                | `false`                    | 开关                               |
| `title` / `subtitle` / `description` / `icon` | —                          | 标题与说明                         |
| `state`                                       | —                          | 必填，表单数据                     |
| `schema` / `validate` / `validateOn`          | —                          | 同 `Form`                          |
| `columns` / `size` / `tone`                   | `1` / `"md"` / `"primary"` | 栅格与弹层外观                     |
| `loading` / `onSubmit` / `closeOnSuccess`     | `false` / — / `true`       | 外部 loading、提交函数、成功后关闭 |
| `submitLabel` / `cancelLabel` / `formUi`      | —                          | 按钮文案与内层 `Form` 覆写         |

```vue
<FormDialog
  v-model:open="createOpen"
  title="新增用户"
  :state="draft"
  :columns="2"
  :validate="validateDraft"
  :on-submit="handleCreate"
>
  <FormItem name="name" label="姓名" required>
    <UInput v-model="draft.name" />
  </FormItem>
  <FormItem name="email" label="邮箱" span="full">
    <UInput v-model="draft.email" />
  </FormItem>
</FormDialog>
```

- 传 `onSubmit` 时组件管理 loading、成功关闭与异常；不传则抛出 `submit` 事件。
- 事件：`submit`、`success`、`error`、`cancel`；插槽：`default`、`actions`、`footer`。

## SearchForm

| 属性                                   | 默认       | 说明               |
| -------------------------------------- | ---------- | ------------------ |
| `layout`                               | `"inline"` | `inline` / `grid`  |
| `columns`                              | `3`        | 栅格模式 `2        | 3   | 4`  |
| `bordered`                             | `true`     | 边框               |
| `loading`                              | `false`    | 查询按钮 loading   |
| `live`                                 | `false`    | 即时筛选，隐藏提交 |
| `showSubmit` / `showReset`             | `true`     | 按钮显示           |
| `defaultExpanded` / `v-model:expanded` | `false`    | 进阶字段折叠       |

- 事件：`submit`、`reset`；插槽：`default`、`advanced`、`actions`

## SchemaForm

`state` + `fields: FormFieldSchema[]` 声明式表单，其余属性与 `Form` 一致。

```ts
const fields: FormFieldSchema[] = [
  { name: "name", label: "姓名", widget: "input", required: true, span: 12 },
  { name: "status", label: "状态", widget: "select", options: statusOptions, span: 12 },
  { name: "amount", label: "金额", widget: "amount", props: { currency: "¥" } },
  {
    name: "proof",
    label: "病假证明编号",
    widget: "input",
    visible: (state) => state.status === "sick",
    validate: async (value) => (value ? undefined : "请填写证明编号"),
  },
];
```

**控件**（`widget`，默认 `input`）：`input`、`textarea`、`number`、`date`、`time`、`datetime`、`color`、`select`、`remote`、`switch`、`checkbox`、`radio`、`slider`、`tags`、`rating`、`amount`、`file`、`phone`、`dict`。

**字段属性**：`name`、`label`、`description`、`help`、`hint`、`placeholder`、`widget`、`options`、`dict`、`props`（透传控件）、`span`（1–24，`"full"` 为整行）、`required`、`visible`、`disabled`、`validate`、`container`（`group` / `grid` / `tabs` / `collapse`）、`children`。

**24 栅格与容器**：页面默认按 `columns` 排布；布局容器只排版、不收集数据，容器内部同样使用 24 栅格。需要固定 24 栅格时传 `columns: 24`，字段用 `span: 12` 表示半行。

**规则**：`visible` / `disabled` 接受布尔或 `(state) => boolean`；隐藏或禁用的字段不渲染、不参与校验。`validate(value, state)` 返回错误文案表示不通过，可与表单级 `schema` / `validate` 叠加。

## 专用输入控件

| 组件               | 用途         | 关键属性                                                          |
| ------------------ | ------------ | ----------------------------------------------------------------- |
| `AmountInput`      | 金额         | `precision`（2）、`currency`（¥）、`min` / `max`、`allowNegative` |
| `NumberRangeInput` | 数值区间     | `separator`（~）、`min` / `max`、`step`                           |
| `PhoneInput`       | 中国手机号   | `countryCode`（86）、`maxlength`（11）、`format`                  |
| `DictSelect`       | 字典下拉     | `dict`（数组或注册名）、`multiple`、`max`、`showDot`              |
| `RemoteSelect`     | 异步搜索下拉 | `loader`、`debounce`（300）、`minChars`、`immediate`              |
| `FileUpload`       | 文件上传     | `accept`、`multiple`、`maxSize`、`maxFiles`、`dropzone`           |

字典注册：

```ts
registerDict("user-role", [
  { label: "管理员", value: "admin", color: "error" },
  { label: "成员", value: "member", color: "primary" },
]);

registerDicts({ "user-status": statusOptions }); // 批量
hasDict("user-role"); // true
getDict("user-role"); // DictOption[]
listDicts(); // 已注册的字典名
```

`DictOption` 在 `{ label, value }` 上补充 `color`（primary / success / warning / error / info / neutral）、`icon`、`description`、`disabled`；`DictSource` 可直接传数组或已注册的字典名。未注册的名字返回空数组，不抛错。

```vue
<DictSelect v-model="draft.role" dict="user-role" />
<DictSelect v-model="draft.tags" :dict="customOptions" multiple />
<!-- 数组直传 -->
```

手机号工具：`formatChinaPhone`、`isChinaMobile`、`normalizePhone`、`digitsOnly`。
