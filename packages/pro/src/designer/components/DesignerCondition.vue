<script setup lang="ts">
import { computed, reactive, watch } from "vue";
import UIcon from "@nuxt/ui/components/Icon.vue";
import UInput from "@nuxt/ui/components/Input.vue";
import USelectMenu from "@nuxt/ui/components/SelectMenu.vue";
import USwitch from "@nuxt/ui/components/Switch.vue";
import {
  RULE_OP_OPTIONS,
  buildConditionTargetGroups,
  conditionValueControl,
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

function flattenFields(fields: DesignField[]): DesignField[] {
  const result: DesignField[] = [];
  for (const field of fields) {
    result.push(field);
    if (field.children?.length) result.push(...flattenFields(field.children));
  }
  return result;
}

const targetGroups = computed(() => buildConditionTargetGroups(props.siblings, props.selfKey));

interface ConditionSelectItem {
  label: string;
  value: string;
  type?: "label";
  disabled?: boolean;
  description?: string;
}

const targetItems = computed<ConditionSelectItem[][]>(() =>
  targetGroups.value.map((group) => [
    { type: "label", label: group.label, value: "" },
    ...group.items.map((item) => ({
      label: item.label,
      value: item.value,
      disabled: item.disabled,
      description: item.description,
    })),
  ]),
);

const firstSelectableField = computed(() => {
  for (const group of targetGroups.value) {
    const found = group.items.find((item) => !item.disabled);
    if (found) return found.value;
  }
  return "";
});

const referenceField = computed(() =>
  flattenFields(props.siblings).find(
    (field) => !field.container && (field.name ?? "").trim() === draft.field,
  ),
);

const valueControl = computed(() => conditionValueControl(referenceField.value?.widget));

const selectOptions = computed(() =>
  (referenceField.value?.options ?? [])
    .filter((option) => !option.disabled)
    .map((option) => ({
      label: String(option.label ?? option.value ?? ""),
      value: option.value == null ? "" : String(option.value),
    })),
);

const booleanOptions = [
  { label: "是（true）", value: "true" },
  { label: "否（false）", value: "false" },
];

const hideValue = computed(() => isValuelessOp(draft.op));
const multiValue = computed(() => draft.op === "in" || draft.op === "notIn");

const selectModelValue = computed(() => {
  if (!multiValue.value) return draft.value;
  return draft.value
    .split(/[,，]/)
    .map((item) => item.trim())
    .filter(Boolean);
});

function write(): void {
  emit("update", fromConditionDraft(draft));
}

function toggle(enabled: boolean): void {
  draft.enabled = enabled;
  if (enabled && !draft.field) {
    draft.field = firstSelectableField.value;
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

function setSelectValue(value: unknown): void {
  if (Array.isArray(value)) {
    draft.value = value.map((item) => String(item)).join(", ");
  } else {
    draft.value = String(value ?? "");
  }
  write();
}
</script>

<template>
  <section>
    <div class="mb-2 flex items-center justify-between">
      <p class="text-11 font-semibold tracking-wide text-dimmed uppercase">{{ label }}</p>
      <USwitch
        :model-value="draft.enabled"
        size="sm"
        :aria-label="`启用${label}`"
        @update:model-value="toggle"
      />
    </div>
    <div v-if="draft.enabled" class="space-y-1.5">
      <USelectMenu
        :items="targetItems"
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
        <template v-if="!hideValue">
          <USelectMenu
            v-if="valueControl === 'select' && selectOptions.length > 0"
            :items="selectOptions"
            value-key="value"
            :multiple="multiValue"
            :model-value="selectModelValue"
            placeholder="选择比较值"
            size="xs"
            class="w-full"
            @update:model-value="setSelectValue"
          />
          <USelectMenu
            v-else-if="valueControl === 'boolean'"
            :items="booleanOptions"
            value-key="value"
            :model-value="draft.value"
            placeholder="选择布尔值"
            size="xs"
            class="w-full"
            @update:model-value="setValue"
          />
          <UInput
            v-else-if="valueControl === 'date'"
            type="date"
            :model-value="draft.value"
            size="xs"
            class="w-full"
            @update:model-value="setValue"
          />
          <UInput
            v-else-if="valueControl === 'number'"
            type="number"
            :model-value="draft.value"
            size="xs"
            placeholder="比较值"
            class="w-full"
            @update:model-value="setValue"
          />
          <UInput
            v-else
            :model-value="draft.value"
            size="xs"
            placeholder="比较值，多个用逗号"
            class="w-full"
            @update:model-value="setValue"
          />
        </template>
      </div>
      <p class="flex items-start gap-1 text-11 text-dimmed">
        <UIcon name="i-lucide-info" class="mt-0.5 size-3 shrink-0" />
        <span>
          {{ hint ?? "条件满足时生效" }}
          <template v-if="!hideValue && valueControl === 'select' && selectOptions.length > 0">
            ；比较值来自参考字段的选项
          </template>
          <template v-else-if="!hideValue && valueControl === 'text'">
            ；使用 in / notIn 时比较值用逗号分隔
          </template>
        </span>
      </p>
    </div>
  </section>
</template>
