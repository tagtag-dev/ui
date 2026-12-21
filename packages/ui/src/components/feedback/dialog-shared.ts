/**
 * `Dialog` 与 `Drawer` 共用的弹层语义：props 契约、语义色 → 图标底色、
 * danger 简写、关闭守卫与操作处理。两个组件只复用这些纯逻辑，
 * 结构仍各自交给 `UModal` / `UDrawer` 原语。
 */
import { computed, type Ref } from "vue";
import type { ClassValue, DialogSize, DialogTone, UIProp } from "../../ui";

/** `Dialog` / `Drawer` 除滑出方向外完全一致的属性。 */
export interface OverlayDialogProps {
  title?: string;
  subtitle?: string;
  description?: string;
  icon?: string;
  tone?: DialogTone;
  danger?: boolean;
  size?: DialogSize;
  loading?: boolean;
  confirmLabel?: string;
  cancelLabel?: string;
  showConfirm?: boolean;
  showCancel?: boolean;
  showFooter?: boolean;
  closeOnConfirm?: boolean;
  lockWhileLoading?: boolean;
  beforeClose?: () => boolean | Promise<boolean>;
  ui?: UIProp;
  /** 合并到弹层 `content` 槽位，后写优先。 */
  class?: ClassValue;
}

/** 语义色 → 图标底（浅底 + 同色字），弹层 header 统一使用。 */
export const DIALOG_ICON_TILE: Record<DialogTone, string> = {
  primary: "bg-primary/10 text-primary",
  success: "bg-success/10 text-success",
  info: "bg-info/10 text-info",
  warning: "bg-warning/10 text-warning",
  error: "bg-error/10 text-error",
  neutral: "bg-elevated text-muted",
};

/** `danger` 是 `tone="error"` 的语法糖；未知语义色回退 `primary`。 */
export function dialogTone(danger: boolean | undefined, tone: DialogTone): DialogTone {
  if (danger) return "error";
  return tone && tone in DIALOG_ICON_TILE ? tone : "primary";
}

/** 关闭守卫：`beforeClose` 返回 false 或抛错都视为取消关闭。 */
export async function runCloseGuard(
  beforeClose?: () => boolean | Promise<boolean>,
): Promise<boolean> {
  if (!beforeClose) return true;
  try {
    return await beforeClose();
  } catch {
    return false;
  }
}

/**
 * 弹层交互逻辑：语义色/图标底色/主按钮色 + 确认、取消、遮罩关闭与关闭守卫。
 * 不涉及模板骨架，供 `Dialog` / `Drawer` 直接复用。
 */
export function useOverlayDialog(
  props: OverlayDialogProps,
  open: Ref<boolean>,
  emit: (event: "confirm" | "cancel") => void,
) {
  const resolvedTone = computed<DialogTone>(() =>
    dialogTone(props.danger, props.tone ?? "primary"),
  );
  const iconClass = computed(() => DIALOG_ICON_TILE[resolvedTone.value]);

  async function requestClose(): Promise<void> {
    if (props.loading && props.lockWhileLoading) return;
    if (await runCloseGuard(props.beforeClose)) open.value = false;
  }

  let confirming = false;
  async function handleConfirm(): Promise<void> {
    if (props.loading || confirming) return;
    confirming = true;
    try {
      emit("confirm");
      if (!props.closeOnConfirm) return;
      if (await runCloseGuard(props.beforeClose)) open.value = false;
    } finally {
      confirming = false;
    }
  }

  function handleCancel(): void {
    emit("cancel");
    void requestClose();
  }

  function handleOpenChange(value: boolean): void {
    if (value) {
      open.value = true;
      return;
    }
    void requestClose();
  }

  return {
    resolvedTone,
    iconClass,
    requestClose,
    handleConfirm,
    handleCancel,
    handleOpenChange,
  };
}
