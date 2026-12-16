<script setup lang="ts">
import { computed, reactive, watch } from "vue";
import UIcon from "@nuxt/ui/components/Icon.vue";
import UInput from "@nuxt/ui/components/Input.vue";
import USelectMenu from "@nuxt/ui/components/SelectMenu.vue";
import USwitch from "@nuxt/ui/components/Switch.vue";
import {
  RULE_OP_OPTIONS,
  fromConditionDraft,
  isValuelessOp,
  toConditionDraft,
  type ConditionDraft,
} from "../inspector";
import type { DesignField, SchemaRule } from "../types";

const props = defineProps<{
  label: string;
  hint?: string;
  rule?: boolean | SchemaRule;
  siblings: DesignField[];
  selfKey?: string;
}>();

const emit = defineEmits<{
  update: [rule: SchemaRule | undefined];
}>();

const draft = reactive<ConditionDraft>({
  enabled: false,
  field: "",
  op: "eq",
  value: "",
});

function sync(): void {
  Object.assign(draft, toConditionDraft(props.rule));
}

watch(() => [props.selfKey, props.rule] as const, sync, { immediate: true, deep: true });

const targets = computed(() =>
  props.siblings
    .filter((item) => item.key !== props.selfKey && item.name)
    .map((item) => ({ label: item.label || item.name, value: item.name })),
);

const hideValue = computed(() => isValuelessOp(draft.op));

function write(): void {
  emit("update", fromConditionDraft(draft));
}

function toggle(enabled: boolean): void {
  draft.enabled = enabled;
  if (enabled && !draft.field) {
    draft.field = targets.value[0]?.value ?? "";
  }
  write();
}

function setField(value: unknown): void {
  draft.field = String(value ?? "");
  write();
}

function setOp(value: unknown): void {
  draft.op = (value ?? "eq") as ConditionDraft["op"];
  write();
}

function setValue(value: unknown): void {
  draft.value = String(value ?? "");
  write();
}
</script>

<template>
  <section>
    <div class="mb-2 flex items-center justify-between">
      <p class="text-[11px] font-semibold tracking-wide text-dimmed uppercase">{{ label }}</p>
      <USwitch
        :model-value="draft.enabled"
        size="sm"
        :aria-label="`启用${label}`"
        @update:model-value="toggle"
      />
    </div>
    <div v-if="draft.enabled" class="space-y-1.5">
      <USelectMenu
        :items="targets"
        value-key="value"
        :model-value="draft.field"
        placeholder="选择字段"
        size="xs"
        class="w-full"
        @update:model-value="setField"
      />
      <div class="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-1.5">
        <USelectMenu
          :items="RULE_OP_OPTIONS"
          value-key="value"
          :model-value="draft.op"
          size="xs"
          class="w-full"
          @update:model-value="setOp"
        />
        <UInput
          v-if="!hideValue"
          :model-value="draft.value"
          size="xs"
          placeholder="比较值，多个用逗号"
          @update:model-value="setValue"
        />
      </div>
      <p class="flex items-start gap-1 text-[11px] text-dimmed">
        <UIcon name="i-lucide-info" class="mt-0.5 size-3 shrink-0" />
        {{ hint ?? "条件满足时生效" }}；使用 in / notIn 时比较值用逗号分隔。
      </p>
    </div>
  </section>
</template>
