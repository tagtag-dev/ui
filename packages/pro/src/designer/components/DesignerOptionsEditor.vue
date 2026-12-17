<script setup lang="ts">
import { ref, watch } from "vue";
import UButton from "@nuxt/ui/components/Button.vue";
import UInput from "@nuxt/ui/components/Input.vue";
import type { DesignField } from "../types";

const props = defineProps<{
  field: DesignField;
}>();

const emit = defineEmits<{
  patch: [patch: Partial<Omit<DesignField, "key">>, tag: string];
}>();

/** 选项编辑态：始终是字符串，写回时尽量保留原值类型。 */
interface OptionDraft {
  label: string;
  value: string;
}

const options = ref<OptionDraft[]>([]);

function coerceValue(raw: string, previous: unknown): string | number | boolean {
  if (typeof previous === "number" && raw.trim() !== "" && Number.isFinite(Number(raw))) {
    return Number(raw);
  }
  if (typeof previous === "boolean") return raw === "true";
  return raw;
}

function syncOptions(): void {
  options.value = (props.field.options ?? []).map((option) => ({
    label: String(option.label ?? ""),
    value: option.value == null ? "" : String(option.value),
  }));
}

watch(() => [props.field.key, props.field.options] as const, syncOptions, {
  immediate: true,
  deep: true,
});

function writeOptions(): void {
  const previous = props.field.options ?? [];
  const next = options.value.map((option, index) => ({
    label: option.label,
    value: coerceValue(option.value, previous[index]?.value),
  }));
  emit("patch", { options: next }, "options");
}

function addOption(): void {
  const index = options.value.length + 1;
  options.value = [...options.value, { label: `选项${index}`, value: String(index) }];
  writeOptions();
}

function updateOption(index: number, patch: Partial<OptionDraft>): void {
  options.value = options.value.map((option, current) =>
    current === index ? { ...option, ...patch } : option,
  );
  writeOptions();
}

function removeOption(index: number): void {
  options.value = options.value.filter((_, current) => current !== index);
  writeOptions();
}
</script>

<template>
  <section>
    <div class="mb-2 flex items-center justify-between">
      <p class="text-[10px] font-semibold tracking-[0.1em] text-dimmed uppercase">选项</p>
      <span class="text-[10px] text-dimmed">{{ options.length }} 项</span>
    </div>
    <div class="space-y-1.5">
      <div
        v-for="(option, index) in options"
        :key="index"
        class="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-center gap-1"
      >
        <UInput
          :model-value="option.label"
          size="xs"
          placeholder="选项名"
          @update:model-value="
            (value: string | number) => updateOption(index, { label: String(value ?? '') })
          "
        />
        <UInput
          :model-value="option.value"
          size="xs"
          placeholder="值"
          @update:model-value="
            (value: string | number) => updateOption(index, { value: String(value ?? '') })
          "
        />
        <UButton
          icon="i-lucide-x"
          color="neutral"
          variant="ghost"
          size="xs"
          aria-label="删除选项"
          @click="removeOption(index)"
        />
      </div>
      <UButton
        icon="i-lucide-plus"
        label="添加选项"
        color="neutral"
        variant="soft"
        size="xs"
        block
        @click="addOption"
      />
    </div>
  </section>
</template>
