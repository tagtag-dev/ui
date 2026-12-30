<script setup lang="ts">
/**
 * 侧边抽屉：`Dialog` 的滑出形态，共享「标题 / 副标题 / 正文 / 异步确认 / 关闭守卫」。
 *
 * <p>不预设业务；表单场景可用 `FormDrawer` 组合，轻量确认用 `Popconfirm`。
 * 所有文案与按钮均可覆盖或整段替换。
 */
import { computed, useId } from "vue";
import {
  resolveUi,
  type ClassValue,
  type DialogSize,
  type DialogTone,
  type UIProp,
} from "../../ui";
import { uiConfig } from "../../config";
import { useOverlayDialog } from "./dialog-shared";
import { useOverlayFocus } from "./useOverlayFocus";

const open = defineModel<boolean>("open", { default: false });

// 注意：此处刻意保留 withDefaults 与 props 对象——整体转发给组合式函数的
// props 必须保持响应式对象引用；若改为解构再打包成对象字面量传参，
// 字面量会在 setup 执行时求值一次，丢失响应性（事件处理器内读到过期快照）。
const props = withDefaults(
  defineProps<{
    title?: string;
    /** 标题下方副标题，留在 header；正文说明请用 `description`。 */
    subtitle?: string;
    description?: string;
    icon?: string;
    tone?: DialogTone;
    danger?: boolean;
    /** 滑出方向。 */
    side?: "left" | "right" | "top" | "bottom";
    size?: DialogSize;
    loading?: boolean;
    confirmLabel?: string;
    cancelLabel?: string;
    showConfirm?: boolean;
    showCancel?: boolean;
    showFooter?: boolean;
    /** 点击确定后自动关闭；异步提交场景设为 false。 */
    closeOnConfirm?: boolean;
    /** 加载中是否禁止关闭（点遮罩 / Esc / 取消）。 */
    lockWhileLoading?: boolean;
    /** 关闭前守卫：返回 false 或抛错则取消关闭。 */
    beforeClose?: () => boolean | Promise<boolean>;
    /** 逐槽位覆写 `UDrawer`。 */
    ui?: UIProp;
    /** 合并到抽屉 `content` 槽位，后写优先。 */
    class?: ClassValue;
  }>(),
  {
    subtitle: "",
    description: "",
    icon: undefined,
    tone: "primary",
    danger: false,
    side: "right",
    size: "md",
    loading: false,
    confirmLabel: undefined,
    cancelLabel: undefined,
    showConfirm: true,
    showCancel: true,
    showFooter: true,
    closeOnConfirm: true,
    lockWhileLoading: true,
    beforeClose: undefined,
    ui: undefined,
  },
);

const emit = defineEmits<{
  confirm: [];
  cancel: [];
}>();

const SIZE_WIDTH: Record<DialogSize, string> = {
  sm: "w-80 max-w-[calc(100vw-2rem)]",
  md: "w-96 max-w-[calc(100vw-2rem)]",
  lg: "w-144 max-w-[calc(100vw-2rem)]",
  xl: "w-192 max-w-[calc(100vw-2rem)]",
  full: "w-screen",
};

const SIZE_HEIGHT: Record<DialogSize, string> = {
  sm: "h-64 max-h-[calc(100dvh-2rem)]",
  md: "h-96 max-h-[calc(100dvh-2rem)]",
  lg: "h-128 max-h-[calc(100dvh-2rem)]",
  xl: "h-168 max-h-[calc(100dvh-2rem)]",
  full: "h-screen",
};

const confirmText = computed(() => props.confirmLabel ?? uiConfig.common.confirm);
const cancelText = computed(() => props.cancelLabel ?? uiConfig.common.cancel);

const isHorizontal = computed(() => props.side === "left" || props.side === "right");
const contentClass = computed(() =>
  isHorizontal.value ? SIZE_WIDTH[props.size] : SIZE_HEIGHT[props.size],
);
/** 给内容面板一个实例级类名，供焦点陷阱在 Teleport 后定位元素。 */
const instanceClass = `tagtag-drawer-${useId()}`;
const resolvedUi = computed(() => {
  const slots = resolveUi({ content: [contentClass.value, instanceClass] }, props.ui);
  // UDrawer 的 `content` 是抽屉面板本体，`class` 并入此处。
  if (props.class !== undefined) slots.content = [slots.content, props.class];
  return slots;
});

const { iconClass, resolvedTone, handleConfirm, handleCancel, handleOpenChange } = useOverlayDialog(
  props,
  open,
  (event) => {
    if (event === "confirm") emit("confirm");
    else emit("cancel");
  },
);

useOverlayFocus(open, `.${instanceClass}`);
</script>

<template>
  <UDrawer
    :open="open"
    :direction="side"
    :handle="side === 'bottom'"
    :title="title"
    :ui="resolvedUi"
    @update:open="handleOpenChange"
  >
    <template v-if="title" #title>
      <span class="flex items-center gap-2.5">
        <span
          v-if="icon"
          class="flex size-7 shrink-0 items-center justify-center rounded-lg"
          :class="iconClass"
        >
          <UIcon :name="icon" class="size-4" />
        </span>
        <span class="truncate">{{ title }}</span>
      </span>
    </template>

    <template v-if="subtitle || $slots.subtitle" #description>
      <slot name="subtitle">{{ subtitle }}</slot>
    </template>

    <template v-if="$slots['header-actions']" #actions>
      <slot name="header-actions" />
    </template>

    <template v-if="description || $slots.default" #body>
      <div class="flex h-full min-h-0 flex-col gap-3">
        <p v-if="description" class="text-sm leading-relaxed text-muted">{{ description }}</p>
        <slot />
      </div>
    </template>

    <template v-if="showFooter || $slots.footer" #footer>
      <slot name="footer">
        <div class="flex w-full flex-wrap items-center justify-end gap-2">
          <slot name="actions" />
          <UButton
            v-if="showCancel"
            type="button"
            color="neutral"
            variant="ghost"
            :disabled="loading && lockWhileLoading"
            @click="handleCancel"
          >
            {{ cancelText }}
          </UButton>
          <UButton
            v-if="showConfirm"
            type="button"
            :color="resolvedTone"
            :loading="loading"
            @click="handleConfirm"
          >
            <slot name="confirm">{{ confirmText }}</slot>
          </UButton>
        </div>
      </slot>
    </template>
  </UDrawer>
</template>
