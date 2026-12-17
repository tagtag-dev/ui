<script setup lang="ts">
import { computed } from "vue";
import { FORM_GRID_COLUMNS } from "../types";

const props = defineProps<{
  modelValue: number;
  groupLabel: string;
}>();

const emit = defineEmits<{
  "update:modelValue": [span: number];
}>();

const SPAN_PRESETS: Array<{ value: number; label: string }> = [
  { value: 24, label: "整行" },
  { value: 12, label: "1/2" },
  { value: 8, label: "1/3" },
  { value: 6, label: "1/4" },
  { value: 16, label: "2/3" },
  { value: 18, label: "3/4" },
];

/** 24 格标尺：点击任意格即把跨度设为该格数，比滑杆更直观。 */
const SPAN_STEPS = Array.from({ length: FORM_GRID_COLUMNS }, (_, index) => index + 1);

const currentSpan = computed(() => {
  const span = props.modelValue;
  if (typeof span === "number" && Number.isFinite(span)) {
    return Math.min(Math.max(Math.round(span), 1), FORM_GRID_COLUMNS);
  }
  return FORM_GRID_COLUMNS;
});

const spanRatio = computed(() => Math.round((currentSpan.value / FORM_GRID_COLUMNS) * 100));

function setSpan(value: number): void {
  const span = Math.min(Math.max(Math.round(value), 1), FORM_GRID_COLUMNS);
  emit("update:modelValue", span);
}
</script>

<template>
  <div class="mt-1.5 flex flex-wrap gap-1">
    <button
      v-for="option in SPAN_PRESETS"
      :key="option.value"
      type="button"
      class="rounded-md border px-2 py-1 text-[11px] font-medium transition-colors"
      :class="
        currentSpan === option.value
          ? 'border-primary/40 bg-primary/10 text-primary'
          : 'border-default bg-default text-muted hover:border-primary/30 hover:text-highlighted'
      "
      :aria-pressed="currentSpan === option.value"
      @click="setSpan(option.value)"
    >
      {{ option.label }}
    </button>
  </div>
  <div class="mt-2 flex items-center gap-2">
    <div class="flex flex-1 items-center gap-0.5" role="group" :aria-label="groupLabel">
      <button
        v-for="step in SPAN_STEPS"
        :key="step"
        type="button"
        class="h-2.5 flex-1 rounded-[2px] transition-colors"
        :class="step <= currentSpan ? 'bg-primary' : 'bg-elevated hover:bg-primary/30'"
        :aria-label="`设为 ${step}/24`"
        :aria-pressed="currentSpan === step"
        @click="setSpan(step)"
      />
    </div>
    <span class="w-16 shrink-0 text-right font-mono text-[10px] text-dimmed">
      {{ currentSpan }}/{{ FORM_GRID_COLUMNS }} · {{ spanRatio }}%
    </span>
  </div>
</template>
