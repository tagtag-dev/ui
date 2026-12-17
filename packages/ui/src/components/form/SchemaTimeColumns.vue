<script setup lang="ts">
/**
 * Schema 时间选择器的时/分两列，供 `datetime` 与 `time` 控件共用。
 *
 * <p>只负责展示与派发选择事件，值的读写由父级 `SchemaFieldControl` 完成。
 */
import { uiConfig } from "../../config";

defineProps<{
  hour: string;
  minute: string;
}>();

const emit = defineEmits<{
  "update:hour": [hour: string];
  "update:minute": [minute: string];
}>();

/** 时/分两列：左侧 00–23，右侧 00–59。 */
const HOUR_OPTIONS = Array.from({ length: 24 }, (_, index) => String(index).padStart(2, "0"));
const MINUTE_OPTIONS = Array.from({ length: 60 }, (_, index) => String(index).padStart(2, "0"));

/** 弹层打开时把当前选中项滚到可视区中间。 */
const vReveal = {
  mounted(el: HTMLElement) {
    const active = el.querySelector<HTMLElement>("[data-active]");
    if (!active) return;
    const item = active.getBoundingClientRect();
    const box = el.getBoundingClientRect();
    el.scrollTop += item.top - box.top - (box.height - item.height) / 2;
  },
};
</script>

<template>
  <div class="flex">
    <div class="flex w-20 flex-col">
      <div class="border-b border-default py-1 text-center text-10 text-muted">
        {{ uiConfig.schema.hour }}
      </div>
      <div v-reveal class="flex max-h-56 flex-col gap-1 overflow-y-auto p-1.5">
        <UButton
          v-for="option in HOUR_OPTIONS"
          :key="option"
          :label="option"
          :aria-label="uiConfig.schema.hourOption.replace('{hour}', option)"
          size="xs"
          block
          class="justify-center font-mono"
          :data-active="option === hour || undefined"
          :color="option === hour ? 'primary' : 'neutral'"
          :variant="option === hour ? 'soft' : 'ghost'"
          @click="emit('update:hour', option)"
        />
      </div>
    </div>
    <div class="flex w-20 flex-col border-s border-default">
      <div class="border-b border-default py-1 text-center text-10 text-muted">
        {{ uiConfig.schema.minute }}
      </div>
      <div v-reveal class="flex max-h-56 flex-col gap-1 overflow-y-auto p-1.5">
        <UButton
          v-for="option in MINUTE_OPTIONS"
          :key="option"
          :label="option"
          :aria-label="uiConfig.schema.minuteOption.replace('{minute}', option)"
          size="xs"
          block
          class="justify-center font-mono"
          :data-active="option === minute || undefined"
          :color="option === minute ? 'primary' : 'neutral'"
          :variant="option === minute ? 'soft' : 'ghost'"
          @click="emit('update:minute', option)"
        />
      </div>
    </div>
  </div>
</template>
