<script setup lang="ts">
/**
 * 错误边界：捕获子树渲染 / 生命周期异常，降级为可重试的结果页。
 *
 * <p>把异常挡在页面上而不是整屏白屏；`resetKey` 变化（如路由参数）时自动恢复。
 * 默认降级复用 `Result`，可通过 `#fallback` 插槽完全接管。
 */
import { computed, onErrorCaptured, ref, watch } from "vue";
import { uiConfig } from "../../config";
import { resolveUi, type ClassValue, type UIProp } from "../../ui";
import Result from "./Result.vue";

const props = withDefaults(
  defineProps<{
    title?: string;
    description?: string;
    /** 显示错误堆栈，便于开发排查。 */
    showDetails?: boolean;
    /** 显示「刷新页面」按钮。 */
    showReload?: boolean;
    /** 变化时自动重置错误状态（如路由参数）。 */
    resetKey?: unknown;
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    title: "",
    description: "",
    showDetails: false,
    showReload: true,
    resetKey: undefined,
    ui: undefined,
  },
);

const emit = defineEmits<{
  error: [error: unknown, info: string];
  reset: [];
}>();

const error = ref<Error | null>(null);
const info = ref("");

function normalize(value: unknown): Error {
  if (value instanceof Error) return value;
  return new Error(typeof value === "string" ? value : uiConfig.errorBoundary.unknownError);
}

onErrorCaptured((value, _instance, capturedInfo) => {
  error.value = normalize(value);
  info.value = capturedInfo;
  emit("error", value, capturedInfo);
  return false;
});

function reset(): void {
  error.value = null;
  info.value = "";
  emit("reset");
}

function reload(): void {
  if (typeof window !== "undefined") window.location.reload();
}

watch(
  () => props.resetKey,
  () => {
    if (error.value) reset();
  },
);

const fallbackDescription = computed(() => props.description || error.value?.message || "");
const detail = computed(() => error.value?.stack || info.value);

const resolvedUi = computed(() =>
  resolveUi(
    {
      root: "",
      fallback: "py-8",
      detail:
        "mt-4 w-full overflow-auto rounded-lg border border-default bg-elevated p-3 text-left font-mono text-xs leading-relaxed text-muted",
    },
    props.ui,
    props.class,
  ),
);
</script>

<template>
  <div data-slot="root" :class="resolvedUi.root">
    <slot v-if="!error" />

    <div v-else data-slot="fallback" :class="resolvedUi.fallback" role="alert">
      <slot name="fallback" :error="error" :reset="reset">
        <Result
          status="error"
          :title="title || uiConfig.errorBoundary.title"
          :description="fallbackDescription"
          bordered
        >
          <template #extra>
            <UButton type="button" color="primary" icon="i-lucide-rotate-ccw" @click="reset">
              {{ uiConfig.errorBoundary.retry }}
            </UButton>
            <UButton
              v-if="showReload"
              type="button"
              color="neutral"
              variant="outline"
              icon="i-lucide-refresh-cw"
              @click="reload"
            >
              {{ uiConfig.errorBoundary.reload }}
            </UButton>
          </template>

          <pre v-if="showDetails && detail" data-slot="detail" :class="resolvedUi.detail">{{
            detail
          }}</pre>
        </Result>
      </slot>
    </div>
  </div>
</template>
