# 反馈与确认

## Alert

| 属性                       | 默认                   | 说明                                                               |
| -------------------------- | ---------------------- | ------------------------------------------------------------------ |
| `title` / `description`    | `""`                   | 文案                                                               |
| `tone`                     | `"info"`               | `DialogTone`：primary / success / info / warning / error / neutral |
| `variant`                  | `"soft"`               | solid / outline / soft / subtle                                    |
| `icon` / `showIcon`        | — / `true`             | 图标                                                               |
| `closable` / `orientation` | `false` / `"vertical"` | 关闭按钮与排列                                                     |

事件：`close`；插槽：`leading`、`title`、`description`、`actions`、`close`。

```vue
<Alert tone="info" title="推荐从这里开始" description="CLI 生成的入口已包含全部装配。" />
```

## Dialog

| 属性                                          | 默认                  | 说明                           |
| --------------------------------------------- | --------------------- | ------------------------------ |
| `v-model:open`                                | `false`               | 开关                           |
| `title` / `subtitle` / `description` / `icon` | —                     | 标题与说明                     |
| `tone` / `danger`                             | `"primary"` / `false` | 语义色                         |
| `size`                                        | `"md"`                | sm / md / lg / xl / full       |
| `loading` / `lockWhileLoading`                | `false` / `true`      | 异步确认                       |
| `confirmLabel` / `cancelLabel`                | —                     | 按钮文案                       |
| `showConfirm` / `showCancel` / `showFooter`   | `true`                | 按钮与页脚                     |
| `closeOnConfirm`                              | `true`                | 确认后关闭；异步场景设 `false` |
| `beforeClose`                                 | —                     | 关闭守卫，返回 `false` 取消    |

- 事件：`confirm`、`cancel`；插槽：`default`、`subtitle`、`header-actions`、`footer`、`actions`、`confirm`。
- `Drawer` 同 `Dialog`，额外 `side: "left" \| "right" \| "top" \| "bottom"`（默认 right）。

## ConfirmDialog

二次确认预设（`Dialog` 语义化）：

`title`（必填）、`subtitle`、`description`、`confirmLabel`、`cancelLabel`、`danger`、`loading`、`closeOnConfirm`；事件 `confirm` / `cancel`。

```vue
<ConfirmDialog
  v-model:open="deleteOpen"
  :title="`删除「${pendingDelete?.name}」？`"
  description="删除后不可恢复。"
  danger
  :loading="deleting"
  @confirm="confirmDelete"
/>
```

## Popconfirm

气泡确认：默认插槽为触发器；`title`、`description`、`confirmLabel`、`cancelLabel`、`tone`、`danger`、`loading`、`placement`（top / right / bottom / left）、`closeOnConfirm`；事件 `confirm` / `cancel`。适合表格行内轻量操作。

## Result

结果页 / 结果块：`status`（`success` / `error` / `warning` / `info`（默认）/ `403` / `404` / `500` / `empty`）、`title`、`description`、`icon`、`bordered`（`false`）、`level`（`"h3"`，整页 404 可提升为 `h1`）；插槽 `icon`、`title`、`description`、`extra`、`default`。状态自带图标与默认文案（可被同名字段覆盖）。

## 全局消息

```ts
import { useTagTag } from "@tagjs/core";

const { messages } = useTagTag();

messages.success("已保存");
messages.error("保存失败", { description: "请检查网络" });
messages.promise(save(), { loading: "提交中", success: "已完成", error: "提交失败" });
```

`messages` 是当前应用上下文的命令总线，只维护状态，展示由 `@tagjs/ui` 的 `MessageProvider` 渲染（`TagTagRoot` 已内置，自动连接当前上下文）。

## Tour

新手引导 / 产品漫游，高亮页面目标并展示步骤卡片。

| 属性                                                                 | 默认       | 说明                                                                                                    |
| -------------------------------------------------------------------- | ---------- | ------------------------------------------------------------------------------------------------------- |
| `steps`                                                              | —          | 必填，`TourStep[]`：`target`（选择器或函数）、`title`、`description`、`placement`、`mask`、`beforeNext` |
| `v-model:open`                                                       | `false`    | 是否打开                                                                                                |
| `v-model:current`                                                    | `0`        | 当前步骤下标                                                                                            |
| `placement`                                                          | `"bottom"` | 默认方位；空间不足自动按 上→右→左 翻转                                                                  |
| `mask` / `closeOnOverlay` / `closeOnEsc`                             | `true`     | 遮罩、点击遮罩关闭、Esc 关闭                                                                            |
| `scrollIntoView`                                                     | `true`     | 打开 / 切换步骤时滚动目标到可视区                                                                       |
| `showSkip` / `nextLabel` / `prevLabel` / `finishLabel` / `skipLabel` | `true` / — | 跳过按钮与按钮文案（默认取 `uiConfig.tour`）                                                            |

事件：`change(index, step)`、`finish`、`skip`、`close(reason: "finish" | "skip" | "overlay" | "escape" | "action")`。插槽：`title`、`description`、`footer`。纯函数 `resolveTourPosition` 可用于自定义定位。

## ContextMenu

右键菜单：封装 `UContextMenu`，默认插槽为触发区域，`items` 支持分隔线（`type: "separator"`）、标签（`type: "label"`）、禁用与嵌套 `children`；`disabled`、`size`、`ui`、`class`，支持 `v-model:open`。

事件：`select(item)`（点击可操作项时抛出原始 item，原有 `onSelect` 仍会执行）；非默认插槽透传给 `UContextMenu`。

```vue
<ContextMenu :items="items" @select="onSelect">
  <div class="rounded border p-4">在此区域右键</div>
</ContextMenu>
```

## 编程式通知

`Notification` 是通知队列的渲染宿主（Teleport 到 body，默认右上角），支持 `position`：`top-right` / `top-left` / `bottom-right` / `bottom-left`。`TagTagRoot` 已内置，自定义根组件时在 `UApp` 内挂载一次即可。业务代码通过 `notification.ts` 的命令入队：

```ts
import { notifySuccess, notifyError, dismissNotification, clearNotifications } from "@tagjs/ui";

const id = notifySuccess("发布成功", {
  description: "新版本已推送到全部节点。",
  duration: 4500, // 0 表示常驻
  actions: [{ label: "查看详情", onClick: () => {} }],
});
notifyError("同步失败", { closable: false });
dismissNotification(id);
```

- `notify(options)` / `notifySuccess` / `notifyError` / `notifyWarning` / `notifyInfo`；`notify` 返回 id。
- `NotificationOptions`：`title`（必填）、`description`、`icon`、`tone`（primary / success / warning / error / info / neutral）、`duration`（默认 4500，0 常驻）、`closable`、`actions`（`{ label, onClick?, closeOnClick? }`）。
- `notifications` 只读队列、`useNotifications()` 组合式入口；队列最多保留 `MAX_NOTIFICATIONS`（5）条，超出丢弃最早一条；`clearNotifications()` 清空并停止计时。
- 与 `messages` / `MessageProvider` 的区别：消息适合轻量 toast，通知支持标题、操作按钮与更长停留。

## 其他

- `LoadingOverlay`：局部遮罩加载。
- `ErrorBoundary`：捕获子树渲染错误并展示兜底。
- `MessageProvider`：消息容器，无自有 DOM。
