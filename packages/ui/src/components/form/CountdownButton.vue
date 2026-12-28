<script setup lang="ts">
/**
 * 倒计时按钮：短信验证码、邮件重发等场景的发送按钮。
 *
 * <p>点击后先执行可选的异步 `beforeSend`（返回 `false` 或抛错则取消），
 * 成功后开始倒计时；倒计时文案读取 `uiConfig.countdown.resend`，可用
 * `reset()` 手动复位。
 */
import { computed, onScopeDispose, ref } from "vue";
import { uiConfig } from "../../config";
import {
  resolveUi,
  type ClassValue,
  type ControlColor,
  type ControlSize,
  type InputVariant,
  type UIProp,
} from "../../ui";

const props = withDefaults(
  defineProps<{
    /** 倒计时秒数，默认 60。 */
    seconds?: number;
    /** 发送前钩子：返回 false 或抛错则取消发送与倒计时。 */
    beforeSend?: () => boolean | Promise<boolean>;
    /** 空闲时按钮文案，默认读 `uiConfig.countdown.send`。 */
    label?: string;
    /** 倒计时文案模板，`{seconds}` 为剩余秒数，默认读 `uiConfig.countdown.resend`。 */
    resendLabel?: string;
    icon?: string;
    size?: ControlSize;
    color?: ControlColor;
    variant?: Exclude<InputVariant, "none">;
    disabled?: boolean;
    loading?: boolean;
    block?: boolean;
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    seconds: 60,
    beforeSend: undefined,
    label: undefined,
    resendLabel: undefined,
    icon: undefined,
    size: "md",
    color: "primary",
    variant: "soft",
    disabled: false,
    loading: false,
    block: false,
    ui: undefined,
  },
);

const emit = defineEmits<{
  /** 通过 beforeSend 校验并开始倒计时。 */
  send: [];
  /** 倒计时结束。 */
  finish: [];
  /** beforeSend 抛错。 */
  error: [error: unknown];
}>();

const remaining = ref(0);
const pending = ref(false);
const counting = computed(() => remaining.value > 0);
const resolvedSeconds = computed(() =>
  Number.isFinite(props.seconds) && props.seconds > 0 ? Math.ceil(props.seconds) : 60,
);

const resolvedUi = computed(() => resolveUi({}, props.ui, props.class));

let timer: ReturnType<typeof setInterval> | null = null;
let disposed = false;

function clearTimer(): void {
  if (timer) clearInterval(timer);
  timer = null;
}

function start(): void {
  if (counting.value) return;
  clearTimer();
  remaining.value = resolvedSeconds.value;
  timer = setInterval(() => {
    if (disposed) return;
    remaining.value = Math.max(0, remaining.value - 1);
    if (remaining.value === 0) {
      clearTimer();
      emit("finish");
    }
  }, 1000);
}

function reset(): void {
  clearTimer();
  remaining.value = 0;
}

async function handleClick(): Promise<void> {
  if (props.disabled || pending.value || counting.value) return;
  if (props.beforeSend) {
    pending.value = true;
    try {
      const allowed = await props.beforeSend();
      if (allowed === false) return;
    } catch (error) {
      emit("error", error);
      return;
    } finally {
      pending.value = false;
    }
  }
  if (disposed) return;
  emit("send");
  start();
}

const buttonLabel = computed(() => {
  if (counting.value) {
    const template = props.resendLabel ?? uiConfig.countdown.resend;
    return template.replace("{seconds}", String(remaining.value));
  }
  return props.label ?? uiConfig.countdown.send;
});

onScopeDispose(() => {
  disposed = true;
  clearTimer();
});

defineExpose({ start, reset, remaining, counting });
</script>

<template>
  <UButton
    :label="buttonLabel"
    :icon="icon"
    :size="size"
    :color="color"
    :variant="variant"
    :disabled="disabled || counting"
    :loading="loading || pending"
    :block="block"
    :ui="resolvedUi"
    :class="props.class"
    data-slot="countdown-button"
    @click="handleClick"
  />
</template>
