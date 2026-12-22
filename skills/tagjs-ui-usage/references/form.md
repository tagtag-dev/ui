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

## FormDrawer

`Drawer` + `Form`，与 `FormDialog` 共享提交生命周期，适合字段较多或需要保留列表上下文的侧边编辑。

| 属性                                      | 默认                                   | 说明                               |
| ----------------------------------------- | -------------------------------------- | ---------------------------------- |
| `v-model:open`                            | `false`                                | 开关                               |
| `title` / `subtitle` / `description`      | —                                      | 标题与说明                         |
| `state`                                   | —                                      | 必填，表单数据                     |
| `schema` / `validate` / `validateOn`      | —                                      | 同 `Form`                          |
| `columns` / `size` / `tone` / `side`      | `1` / `"md"` / `"primary"` / `"right"` | 栅格、尺寸、色调与方向             |
| `loading` / `onSubmit` / `closeOnSuccess` | `false` / — / `true`                   | 外部 loading、提交函数、成功后关闭 |
| `submitLabel` / `cancelLabel` / `formUi`  | —                                      | 按钮文案与内层 `Form` 覆写         |

- 事件：`submit`、`success`、`error`、`cancel`；插槽：`default`、`actions`、`footer`。
- 与 `FormDialog` 的差异只在容器形态，提交生命周期、校验与关闭策略一致。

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
- 行内模式按容器宽度排成自适应栅格（列宽 8rem–14rem，桌面最多 4 列），操作区固定在首行右侧；首行放不下的字段自动折叠，展开后常显与 `#advanced` 字段在同一栅格连续排成多行
- `ui` 槽位：`root` / `grid` / `actions` / `advanced`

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

| 组件                 | 用途         | 关键属性                                                                                              |
| -------------------- | ------------ | ----------------------------------------------------------------------------------------------------- |
| `AmountInput`        | 金额         | `precision`（2）、`currency`（¥）、`min` / `max`、`allowNegative`                                     |
| `DateInput`          | 日期输入     | `granularity`（day / month / quarter / year）、`min` / `max`、`clearable`（true），绑定对应粒度字符串 |
| `DateRangeInput`     | 日期区间     | 绑定 `{ start, end }` 字符串、`granularity`、`min` / `max`、`presets`、`separator`、`clearable`       |
| `MonthPicker`        | 月份选择     | `DateInput` 的月粒度封装，绑定 `YYYY-MM`，透传 `min` / `max` / `clearable`                            |
| `YearPicker`         | 年份选择     | `DateInput` 的年粒度封装，绑定 `YYYY`，透传 `min` / `max` / `clearable`                               |
| `DateTimeRangeInput` | 日期时间区间 | 绑定 `{ start, end }`，`min` / `max`、`format`（iso / space）、`presets`、`separator`                 |
| `TimeInput`          | 时间输入     | 绑定 `HH:mm` 字符串（24 小时制）、`min` / `max`、`clearable`                                          |
| `DateTimeInput`      | 日期时间     | 绑定 `YYYY-MM-DDTHH:mm`，`format="space"` 输出空格分隔，弹层内日历选日期 + 时 / 分列选时间，24 小时制 |
| `TreeSelect`         | 树形选择     | `items`、`multiple` / `checkable`、`searchable`、`clearable`、`labelKey` / `getKey`                   |
| `TreeTransfer`       | 树形穿梭     | `items`（树）、`titles`、`searchable`、`height`，父子联动与禁用节点过滤，绑定已选 key 数组            |
| `Transfer`           | 穿梭框       | `items`、`titles`、`searchable`、`height`，绑定已选 key 数组                                          |
| `AutoComplete`       | 自动补全     | `items` 本地建议或 `loader` 远程建议、`debounce`、`minChars`、`immediate`，键盘选择                   |
| `VirtualSelect`      | 大数据下拉   | `items` 或 `loader`、`multiple`、`virtualize`（默认开启）、`debounce`、`minChars`                     |
| `CountdownButton`    | 倒计时按钮   | `seconds`、异步 `beforeSend`、`label` / `resendLabel`，`send` / `finish` / `error` 事件               |
| `PinInput`           | 验证码输入   | `length`（6）、`type`（text / number）、`mask`、`otp`、`separator`、`complete` 事件                   |
| `Cascader`           | 级联选择     | `options`（`CascaderOption[]`）、`changeOnSelect`、`separator`、`clearable`，绑定路径数组             |
| `ColorInput`         | 颜色输入     | 绑定字符串，`presets`、`format`（hex / rgb / hsl）、`clearable`，内置取色器弹层                       |
| `PasswordInput`      | 密码输入     | 绑定字符串，`showStrength`、`hideToggle`、`autocomplete`、`maxlength`，明文切换                       |
| `NumberRangeInput`   | 数值区间     | `separator`（~）、`min` / `max`、`step`                                                               |
| `PhoneInput`         | 中国手机号   | `countryCode`（86）、`maxlength`（11）、`format`                                                      |
| `DictSelect`         | 字典下拉     | `dict`（数组或注册名）、`multiple`、`max`、`showDot`                                                  |
| `RemoteSelect`       | 异步搜索下拉 | `loader`、`debounce`（300）、`minChars`、`immediate`                                                  |
| `FileUpload`         | 文件上传     | `accept`、`multiple`、`maxSize`、`maxFiles`、`dropzone`、`crop`、`paste`、`upload`                    |
| `Cropper`            | 图片裁剪     | `src`、`aspectRatio`、`frameWidth`、`outputWidth` / `outputHeight`、`quality`、`type`                 |

`FileUpload` 图片裁剪：`crop` 传 `true` 使用正方形裁剪，或传 `{ aspectRatio, outputWidth, outputHeight, quality, type }`；图片文件选中后先打开裁剪弹窗（拖拽平移、缩放滑块、确认输出新 `File` / 取消恢复旧值），非图片文件直接提交；确认抛出 `crop(file, source)`，取消抛出 `crop-cancel(source)`。`paste` 开启粘贴、`upload` 注入上传函数后自动上报进度并支持失败重试。

`Cropper` 独立裁剪：传入 `src`（URL / data URL / blob URL），按 `aspectRatio` 与 `frameWidth` 渲染内联裁剪框（默认 320px 宽），支持拖拽平移、缩放滑块、重置与确认；确认通过 Canvas 导出 `{ dataUrl, blob, width, height }` 并抛出 `confirm(result, layout)`，加载 / 导出失败抛出 `error` 并展示提示；`showControls=false` 可隐藏默认控件并接管 `actions` 插槽；暴露 `reset()`、`confirm()`、`getLayout()`；工具函数 `cropImageOutput` / `drawCropCanvas` / `createCropLayout` 等可从 `@tagjs/ui` 导入。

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

`DateInput` 的 `granularity` 支持 `day` / `month` / `quarter` / `year`：日粒度输出 `YYYY-MM-DD`，月粒度输出 `YYYY-MM`，季粒度输出 `YYYY-Q1`–`YYYY-Q4`，年粒度输出 `YYYY`；`MonthPicker` / `YearPicker` 为月、年粒度的轻量封装，`DateRangeInput` 同样透传 `granularity`。`DateTimeInput` / `DateTimeRangeInput` 展示为紧凑的 `YYYY-MM-DD, HH:mm`（24 小时制），弹层内日历只改日期、时 / 分列只改时间，互不影响，由「完成」关闭弹层；`DateTimeRangeInput` 用于日志审计等精确到分钟的范围筛选，默认 `iso` 格式，`format="space"` 输出空格分隔。

`AutoComplete` / `VirtualSelect` 共享远程加载语义：传入 `loader(query)` 时开启防抖与过期响应丢弃，`minChars` 控制触发阈值，`immediate` 在挂载时加载空查询；`CountdownButton` 点击时先执行可选的异步 `beforeSend`（返回 `false` 或抛错则不启动），成功后开始倒计时并抛出 `send`，结束抛出 `finish`，支持 `reset()` / `start()`。

`Cascader` 绑定 `CascaderValue[]`（各级 value 组成的路径），默认必须选到末级才提交，`changeOnSelect` 允许任意一级选中；`v-model` 为路径数组，`separator` 控制触发区展示分隔符。

`ColorInput` / `PasswordInput` 均对外绑定字符串：`ColorInput` 支持预设色板、`UColorPicker` 弹层与清空；`PasswordInput` 提供明文切换（`toggle` 事件）与可选强度条（`showStrength`，`PasswordStrength`：weak / medium / strong）。
