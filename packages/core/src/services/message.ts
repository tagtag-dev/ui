/**
 * 全局消息服务 —— 默认上下文的消息总线门面。
 *
 * <p>业务代码调用 `message.success(...)` 等方法；`@tagjs/ui` 的 `MessageProvider`
 * 通过 `connectMessageDriver` 接入渲染驱动。多实例场景可使用
 * `createTagTag().messages` 获得独立总线，本模块始终指向默认实例。
 */
import { createMessageBus, type MessageBus } from "./create-message-bus";

export type {
  MessageAction,
  MessageDriver,
  MessageHandle,
  MessageOptions,
  MessagePatch,
  MessagePromiseOptions,
  MessageTone,
  ResolvedMessage,
} from "./create-message-bus";

/** 默认消息总线（@tagjs/core 的 `message` 与 `connectMessageDriver` 共用）。 */
export const defaultMessageBus: MessageBus = createMessageBus();

// 用箭头函数转一层：直接导出 `defaultMessageBus.open` 拿到的只是未绑定的方法引用，
// 后续实现若用到 `this` 就会丢失上下文（当前实现是闭包，仍然显式绑定更稳妥）。
export const open: MessageBus["open"] = (input) => defaultMessageBus.open(input);
export const update: MessageBus["update"] = (id, patch) => defaultMessageBus.update(id, patch);
export const dismiss: MessageBus["dismiss"] = (id) => defaultMessageBus.dismiss(id);
export const clear: MessageBus["clear"] = () => defaultMessageBus.clear();
export const connectMessageDriver: MessageBus["connectDriver"] = (next) =>
  defaultMessageBus.connectDriver(next);
export const promise: MessageBus["promise"] = (task, options) =>
  defaultMessageBus.promise(task, options);

/** 便捷入口。 */
export const message: Pick<
  MessageBus,
  | "open"
  | "success"
  | "info"
  | "warning"
  | "error"
  | "loading"
  | "promise"
  | "update"
  | "dismiss"
  | "clear"
> = {
  open,
  success: (title, options) => defaultMessageBus.success(title, options),
  info: (title, options) => defaultMessageBus.info(title, options),
  warning: (title, options) => defaultMessageBus.warning(title, options),
  error: (title, options) => defaultMessageBus.error(title, options),
  loading: (title, options) => defaultMessageBus.loading(title, options),
  promise,
  update,
  dismiss,
  clear,
};
