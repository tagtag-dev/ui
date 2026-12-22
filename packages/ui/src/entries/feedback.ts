/** 反馈类组件：提示、对话框、抽屉、确认气泡、结果页与消息容器。 */
// 此文件由 scripts/gen-entries.mjs 根据 components-manifest.ts 生成，请勿手改。
export { default as Alert } from "../components/feedback/Alert.vue";
export { default as Dialog } from "../components/feedback/Dialog.vue";
export { default as Drawer } from "../components/feedback/Drawer.vue";
export { default as ErrorBoundary } from "../components/feedback/ErrorBoundary.vue";
export { default as LoadingOverlay } from "../components/feedback/LoadingOverlay.vue";
export { default as Popconfirm } from "../components/feedback/Popconfirm.vue";
export { default as Result } from "../components/feedback/Result.vue";
export { default as MessageProvider } from "../components/feedback/MessageProvider.vue";
export { default as Notification } from "../components/feedback/Notification.vue";
export { default as ContextMenu } from "../components/feedback/ContextMenu.vue";
export { default as Tour } from "../components/feedback/Tour.vue";

export {
  resolveTourPosition,
  TOUR_CARD_WIDTH,
  TOUR_FALLBACK_HEIGHT,
} from "../components/feedback/tour";
export type {
  ResolveTourPositionInput,
  TourPosition,
  TourRect,
  TourSize,
} from "../components/feedback/tour";
export {
  clearNotifications,
  DEFAULT_NOTIFICATION_DURATION,
  dismissNotification,
  MAX_NOTIFICATIONS,
  notifications,
  notify,
  notifyError,
  notifyInfo,
  notifySuccess,
  notifyWarning,
  useNotifications,
} from "../components/feedback/notification";
export type { NotificationExtra } from "../components/feedback/notification";
export type {
  DialogTone,
  DialogSize,
  TourPlacement,
  TourCloseReason,
  TourStep,
  NotificationTone,
  NotificationAction,
  NotificationOptions,
  NotificationRecord,
} from "../ui";
