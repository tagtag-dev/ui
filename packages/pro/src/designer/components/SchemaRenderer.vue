<script setup lang="ts">
/**
 * 运行态渲染器：把设计器导出的 `FormSchemaV1` 直接渲染为可提交表单。
 *
 * <p>与设计器共用同一套 Schema 协议：条件显示/禁用、校验规则、列数都在这里生效。
 * 提交数据会自动剔除隐藏字段，避免条件分支的数据泄漏。
 */
import { computed, reactive, ref, watch } from "vue";
import { SchemaForm } from "@tagjs/ui/form";
import { applyFormBinding } from "../binding";
import { toRuntimeForm, toSubmitData } from "../runtime";
import type { FormBinding, FormSchemaV1 } from "../types";
const props = withDefaults(
  defineProps<{
    schema: FormSchemaV1;
    /** 节点 / 场景表单绑定：只读模式与字段访问权限。 */
    binding?: FormBinding;
    /** 覆盖默认值的初始数据（例如编辑已有记录）。 */
    initialState?: Record<string, unknown>;
    /** 覆盖 Schema 的列数（默认 24 栅格）。 */
    columns?: number;
    title?: string;
    description?: string;
    disabled?: boolean;
    loading?: boolean;
    showFooter?: boolean;
    /** 是否显示重置按钮（复用表单的取消位）。 */
    showReset?: boolean;
    submitLabel?: string;
    resetLabel?: string;
  }>(),
  {
    binding: undefined,
    initialState: undefined,
    columns: undefined,
    title: undefined,
    description: undefined,
    disabled: false,
    loading: false,
    showFooter: true,
    showReset: false,
    submitLabel: "提交",
    resetLabel: "重置",
  },
);

const emit = defineEmits<{
  submit: [data: Record<string, unknown>, state: Record<string, unknown>];
  error: [event: unknown];
  change: [state: Record<string, unknown>];
  reset: [];
}>();

const state = reactive<Record<string, unknown>>({});
const formKey = ref(0);

const effectiveSchema = computed(() => applyFormBinding(props.schema, props.binding));
const fields = computed(() => toRuntimeForm(effectiveSchema.value).fields);
const columns = computed(() => props.columns ?? effectiveSchema.value.columns);

function applyState(next: Record<string, unknown>): void {
  for (const key of Object.keys(state)) delete state[key];
  Object.assign(state, next);
}

/**
 * Schema 变化（如切换到另一份表单）时重建数据。
 *
 * <p>`initialState` 在重建时读取，因此内联对象不会因为父组件重渲染而重置表单；
 * 需要重新套用初始值时可调用暴露的 `reset()`。
 */
watch(
  effectiveSchema,
  (schema) => {
    applyState(toRuntimeForm(schema, { initialState: props.initialState }).state);
    formKey.value += 1;
  },
  { immediate: true },
);

watch(state, () => emit("change", { ...state }), { deep: true });

function reset(): void {
  applyState(toRuntimeForm(effectiveSchema.value, { initialState: props.initialState }).state);
  formKey.value += 1;
  emit("reset");
}

function onSubmit(): void {
  emit("submit", toSubmitData(effectiveSchema.value, state), { ...state });
}

function onError(event: unknown): void {
  emit("error", event);
}

defineExpose({ state, reset });
</script>

<template>
  <section class="space-y-4">
    <slot name="header">
      <header v-if="title || description">
        <h2 v-if="title" class="text-lg font-semibold text-highlighted">{{ title }}</h2>
        <p v-if="description" class="mt-1 text-sm text-muted">{{ description }}</p>
      </header>
    </slot>
    <SchemaForm
      :key="formKey"
      :state="state"
      :fields="fields"
      :columns="columns"
      :disabled="disabled"
      :loading="loading"
      :show-footer="showFooter"
      :submit-label="submitLabel"
      :cancel-label="resetLabel"
      :show-cancel="showReset"
      @submit="onSubmit"
      @error="onError"
      @cancel="reset"
    />
  </section>
</template>
