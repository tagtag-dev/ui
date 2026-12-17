<script setup lang="ts">
import type { DesignField, SchemaRule } from "../types";
import DesignerCondition from "./DesignerCondition.vue";

defineProps<{
  field: DesignField;
  siblings: DesignField[];
}>();

const emit = defineEmits<{
  patch: [patch: Partial<Omit<DesignField, "key">>, tag: string];
}>();

function updateVisible(rule: SchemaRule | undefined): void {
  emit("patch", { visible: rule }, "visible");
}

function updateDisabled(rule: SchemaRule | undefined): void {
  emit("patch", { disabled: rule }, "disabled");
}
</script>

<template>
  <DesignerCondition
    label="显示条件"
    hint="条件满足时显示字段"
    :rule="field.visible"
    :siblings="siblings"
    :self-key="field.key"
    @update="updateVisible"
  />

  <DesignerCondition
    label="禁用条件"
    hint="条件满足时禁用字段"
    :rule="field.disabled"
    :siblings="siblings"
    :self-key="field.key"
    @update="updateDisabled"
  />
</template>
