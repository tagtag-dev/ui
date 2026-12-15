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

export const open = defaultMessageBus.open;
export const update = defaultMessageBus.update;
export const dismiss = defaultMessageBus.dismiss;
export const clear = defaultMessageBus.clear;
export const connectMessageDriver = defaultMessageBus.connectDriver;
export const promise = defaultMessageBus.promise;

/** 便捷入口。 */
export const message = {
  open: defaultMessageBus.open,
  success: defaultMessageBus.success,
  info: defaultMessageBus.info,
  warning: defaultMessageBus.warning,
  error: defaultMessageBus.error,
  loading: defaultMessageBus.loading,
  promise: defaultMessageBus.promise,
  update: defaultMessageBus.update,
  dismiss: defaultMessageBus.dismiss,
  clear: defaultMessageBus.clear,
};
