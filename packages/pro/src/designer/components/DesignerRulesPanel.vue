<script setup lang="ts">
import { computed, reactive, watch } from "vue";
import type { FormFieldSchema } from "@tagjs/ui/form";
import { SchemaForm } from "@tagjs/ui/form";
import { fromRuleDraft, ruleFieldsFor, toRuleDraft, type RuleDraft } from "../inspector";
import type { DesignField, WidgetValueType } from "../types";

const props = defineProps<{
  field: DesignField;
  valueType?: WidgetValueType;
}>();

const emit = defineEmits<{
  patch: [patch: Partial<Omit<DesignField, "key">>, tag: string];
}>();

const validationFields = computed<FormFieldSchema[]>(() =>
  props.valueType ? ruleFieldsFor(props.valueType) : [],
);

const ruleState = reactive<Record<string, unknown>>({});

function syncRules(): void {
  for (const key of Object.keys(ruleState)) delete ruleState[key];
  Object.assign(ruleState, toRuleDraft(props.field.rules));
}

watch(() => [props.field.key, props.field.rules] as const, syncRules, {
  immediate: true,
  deep: true,
});

function onRuleChange(): void {
  if (!props.valueType) return;
  const draft: RuleDraft = {
    min: ruleState.min as number | null,
    max: ruleState.max as number | null,
    minLength: ruleState.minLength as number | null,
    maxLength: ruleState.maxLength as number | null,
    pattern: String(ruleState.pattern ?? ""),
    message: String(ruleState.message ?? ""),
  };
  emit("patch", { rules: fromRuleDraft(draft, props.valueType) }, "rules");
}
</script>

<template>
  <section v-if="validationFields.length > 0">
    <div class="mb-2 flex items-center gap-1.5">
      <p class="text-[10px] font-semibold tracking-[0.1em] text-dimmed uppercase">校验规则</p>
      <span class="h-px flex-1 bg-default" />
    </div>
    <SchemaForm
      :state="ruleState"
      :fields="validationFields"
      :show-footer="false"
      @change="onRuleChange"
    />
  </section>
  <p
    v-else
    class="rounded-xl border border-dashed border-default px-3 py-6 text-center text-[11px] text-muted"
  >
    此控件暂无可配置的校验项。
  </p>
</template>
