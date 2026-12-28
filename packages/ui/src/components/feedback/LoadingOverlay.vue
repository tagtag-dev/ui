<script setup lang="ts">
/**
 * 加载遮罩：在父容器上覆盖一层半透明磨砂 + 转圈，支持整屏与只显示指示器。
 *
 * <p>无对应 Nuxt UI 原语，属纯布局组合：默认渲染为包裹容器，`loading` 时
 * 在内容之上叠加遮罩；不传默认插槽时按独立占位处理（带最小高度）。
 */
import { computed, useSlots } from "vue";
import { resolveUi, type ClassValue, type UIProp } from "../../ui";

const props = withDefaults(
  defineProps<{
    loading?: boolean;
    /** 遮罩中央文案；为空时只显示转圈。 */
    label?: string;
    /** 是否磨砂背景。 */
    blur?: boolean;
    /** 覆盖整个视口（fixed）而非父容器。 */
    fullscreen?: boolean;
    /** 透出底层内容（无底色），只保留指示器。 */
    transparent?: boolean;
    /** 逐槽位覆写。 */
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    loading: true,
    label: "",
    blur: false,
    fullscreen: false,
    transparent: false,
    ui: undefined,
  },
);

const slots = useSlots();
const standalone = computed(() => !slots.default);

const resolvedUi = computed(() =>
  resolveUi(
    {
      root: ["relative", standalone.value ? "min-h-40" : ""],
      overlay: [
        props.fullscreen ? "fixed inset-0 z-modal" : "absolute inset-0 z-overlay",
        "flex items-center justify-center rounded-[inherit]",
        props.transparent ? "bg-transparent" : "bg-default/70",
        props.blur ? "backdrop-blur-sm" : "",
      ],
      panel: [
        "flex flex-col items-center gap-2 rounded-xl border px-4 py-3 shadow-sm",
        props.transparent
          ? "border-transparent bg-transparent shadow-none"
          : "border-default bg-elevated",
      ],
      icon: "size-5 animate-spin text-primary",
      label: "text-xs font-medium text-muted",
    },
    props.ui,
    props.class,
  ),
);
</script>

<template>
  <div data-slot="root" :class="resolvedUi.root" :aria-busy="loading">
    <slot />

    <Transition
      enter-active-class="transition-opacity duration-fast"
      enter-from-class="opacity-0"
      leave-active-class="transition-opacity duration-fast"
      leave-to-class="opacity-0"
    >
      <div
        v-if="loading"
        data-slot="overlay"
        role="status"
        aria-live="polite"
        :class="resolvedUi.overlay"
      >
        <div data-slot="panel" :class="resolvedUi.panel">
          <slot name="icon">
            <UIcon name="i-lucide-loader-circle" data-slot="icon" :class="resolvedUi.icon" />
          </slot>
          <p v-if="label || $slots.label" data-slot="label" :class="resolvedUi.label">
            <slot name="label">{{ label }}</slot>
          </p>
        </div>
      </div>
    </Transition>
  </div>
</template>
