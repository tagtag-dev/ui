<script setup lang="ts">
import { ref, watch } from "vue";
import UButton from "@nuxt/ui/components/Button.vue";
import UInput from "@nuxt/ui/components/Input.vue";
import UTextarea from "@nuxt/ui/components/Textarea.vue";
import { parseOptionLines } from "../inspector";
import type { DesignField } from "../types";

const props = defineProps<{
  field: DesignField;
}>();

const emit = defineEmits<{
  patch: [patch: Partial<Omit<DesignField, "key">>, tag: string];
}>();

/** 选项编辑态：始终是字符串，写回时按 source 保留原值类型。 */
interface OptionDraft {
  label: string;
  value: string;
  source?: string | number | boolean;
}

const options = ref<OptionDraft[]>([]);
const batchOpen = ref(false);
const batchText = ref("");

function coerceValue(
  raw: string,
  source: string | number | boolean | undefined,
): string | number | boolean {
  if (typeof source === "number" && raw.trim() !== "" && Number.isFinite(Number(raw))) {
    return Number(raw);
  }
  if (typeof source === "boolean") return raw === "true";
  return raw;
}

function syncOptions(): void {
  options.value = (props.field.options ?? []).map((option) => ({
    label: String(option.label ?? ""),
    value: option.value == null ? "" : String(option.value),
    source: option.value,
  }));
}

watch(() => [props.field.key, props.field.options] as const, syncOptions, {
  immediate: true,
  deep: true,
});

function writeOptions(): void {
  const next = options.value.map((option) => ({
    label: option.label,
    value: coerceValue(option.value, option.source),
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

function moveOption(index: number, delta: number): void {
  const target = index + delta;
  if (target < 0 || target >= options.value.length) return;
  const next = [...options.value];
  const [moved] = next.splice(index, 1);
  if (!moved) return;
  next.splice(target, 0, moved);
  options.value = next;
  writeOptions();
}

function removeOption(index: number): void {
  options.value = options.value.filter((_, current) => current !== index);
  writeOptions();
}

function applyBatch(mode: "append" | "replace"): void {
  const parsed = parseOptionLines(batchText.value);
  if (parsed.length === 0) return;
  const drafts = parsed.map((item) => ({ label: item.label, value: item.value }));
  options.value = mode === "append" ? [...options.value, ...drafts] : drafts;
  writeOptions();
  batchText.value = "";
  batchOpen.value = false;
}
</script>

<template>
  <section>
    <div class="mb-2 flex items-center justify-between">
      <p class="text-10 font-semibold tracking-[0.1em] text-dimmed uppercase">选项</p>
      <div class="flex items-center gap-1.5">
        <span class="text-10 text-dimmed">{{ options.length }} 项</span>
        <UButton
          icon="i-lucide-clipboard-list"
          label="批量粘贴"
          color="neutral"
          variant="ghost"
          size="xs"
          @click="batchOpen = !batchOpen"
        />
      </div>
    </div>

    <div v-if="batchOpen" class="mb-2 space-y-1.5 rounded-lg bg-default/60 p-2">
      <UTextarea
        v-model="batchText"
        :rows="4"
        size="xs"
        class="w-full"
        placeholder="每行一个选项：名称,值（仅名称时值默认取名称）"
      />
      <div class="flex gap-1.5">
        <UButton
          label="追加"
          color="primary"
          variant="soft"
          size="xs"
          :disabled="!batchText.trim()"
          @click="applyBatch('append')"
        />
        <UButton
          label="覆盖"
          color="neutral"
          variant="soft"
          size="xs"
          :disabled="!batchText.trim()"
          @click="applyBatch('replace')"
        />
      </div>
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
        <div class="flex items-center">
          <UButton
            icon="i-lucide-arrow-up"
            color="neutral"
            variant="ghost"
            size="xs"
            aria-label="上移选项"
            :disabled="index === 0"
            @click="moveOption(index, -1)"
          />
          <UButton
            icon="i-lucide-arrow-down"
            color="neutral"
            variant="ghost"
            size="xs"
            aria-label="下移选项"
            :disabled="index === options.length - 1"
            @click="moveOption(index, 1)"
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
