<script setup lang="ts">
/**
 * 状态：圆点 + 文案；列表默认点，详情记录头可用 pill。
 *
 * <p>pill 形态基于 `UBadge`（soft 变体 + 圆角），dot 形态保持轻量原生行。
 */
import { computed } from "vue";
import { resolveUi, type ClassValue, type UIProp } from "../../ui";

type Tone = "run" | "done" | "ended" | "warn" | "error" | "idle";

const {
  tone = "idle",
  variant = "dot",
  ui,
  class: klass,
} = defineProps<{
  label: string;
  tone?: Tone;
  variant?: "dot" | "pill";
  ui?: UIProp;
  class?: ClassValue;
}>();

const dot: Record<Tone, string> = {
  run: "bg-primary",
  done: "bg-success",
  ended: "bg-dimmed",
  warn: "bg-warning",
  error: "bg-error",
  idle: "bg-dimmed",
};

const badgeColor: Record<Tone, "primary" | "success" | "warning" | "error" | "neutral"> = {
  run: "primary",
  done: "success",
  ended: "neutral",
  warn: "warning",
  error: "error",
  idle: "neutral",
};

const dotClass = computed(() => dot[tone] ?? dot.idle);
const resolvedBadgeColor = computed(() => badgeColor[tone] ?? "neutral");
/** `UBadge` 没有 root 槽位，`ui.root` 与 `class` 一起落到徽标根节点。 */
const pillUi = computed(() => {
  const { root: _root, ...rest } = ui ?? {};
  return resolveUi({ base: "gap-1.5 rounded-full" }, rest);
});
const pillClass = computed(() => [klass, ui?.root]);
const dotUi = computed(() =>
  resolveUi(
    { root: "inline-flex items-center gap-1.5 whitespace-nowrap text-xs text-muted" },
    ui,
    klass,
  ),
);
</script>

<template>
  <UBadge
    v-if="variant === 'pill'"
    :color="resolvedBadgeColor"
    variant="soft"
    size="sm"
    :ui="pillUi"
    :class="pillClass"
  >
    <template #leading>
      <span class="size-1.5 rounded-full" :class="dotClass" aria-hidden="true" />
    </template>
    {{ label }}
  </UBadge>
  <span v-else data-slot="root" :class="dotUi.root">
    <span class="size-1.5 rounded-full" :class="dotClass" aria-hidden="true" />
    {{ label }}
  </span>
</template>
