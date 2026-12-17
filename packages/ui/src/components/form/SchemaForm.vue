<script setup lang="ts">
/**
 * 声明式表单：用一份 `fields` 配置渲染整张表单。
 *
 * <p>复用 `Form`（布局/校验/底部操作）与 `FormItem`（错误关联），在其上补条件显示、
 * 条件禁用、字段级异步校验，以及分组 / 分栏 / 标签页 / 折叠面板等布局容器。
 * 控件可通过 `widget` 选择内置项，或用 `#field-<name>` / `#field` 插槽自定义；
 * 不绑定任何业务字段，`state` 由宿主传入并原地读写。
 */
import { computed, useSlots } from "vue";
import type { ClassValue, FieldError, FormFieldSchema, UIProp } from "../../ui";
import { flattenFormFields, validateFields } from "./schema";
import Form from "./Form.vue";
import SchemaFields from "./SchemaFields.vue";

const props = withDefaults(
  defineProps<{
    /** 表单数据对象（响应式），字段值按 `name` 原地读写。 */
    state: Record<string, unknown>;
    /** 字段配置。 */
    fields: FormFieldSchema[];
    /** Standard Schema（zod / valibot 等）。 */
    schema?: unknown;
    /** 表单级自定义校验，与字段级 `validate` 叠加。 */
    validate?: (state: Record<string, unknown>) => unknown;
    validateOn?: ("blur" | "change" | "input")[];
    loading?: boolean;
    disabled?: boolean;
    columns?: number;
    showFooter?: boolean;
    submitLabel?: string;
    cancelLabel?: string;
    showCancel?: boolean;
    align?: "start" | "end" | "between";
    submitIcon?: string;
    loadingAuto?: boolean;
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    schema: undefined,
    validate: undefined,
    validateOn: undefined,
    loading: false,
    disabled: false,
    columns: 1,
    showFooter: true,
    submitLabel: undefined,
    cancelLabel: undefined,
    showCancel: true,
    align: "end",
    submitIcon: undefined,
    loadingAuto: false,
    ui: undefined,
  },
);

const emit = defineEmits<{
  submit: [event: unknown];
  error: [event: unknown];
  cancel: [];
  change: [name: string, value: unknown, state: Record<string, unknown>];
}>();

const leaves = computed(() => flattenFormFields(props.fields));

const slots = useSlots();

const hasFieldValidator = computed(() =>
  leaves.value.some((field) => !!field.validate || field.required),
);

const formValidate = computed(() => {
  if (!hasFieldValidator.value && !props.validate) return undefined;
  return async (state: Record<string, unknown>): Promise<FieldError[]> => {
    const errors = await validateFields(props.fields, state);
    if (props.validate) {
      const extra = await props.validate(state);
      if (Array.isArray(extra)) errors.push(...(extra as FieldError[]));
    }
    return errors;
  };
});
</script>

<template>
  <Form
    :state="state"
    :schema="schema"
    :validate="formValidate"
    :validate-on="validateOn"
    :loading="loading"
    :disabled="disabled"
    :columns="columns"
    :show-footer="showFooter"
    :submit-label="submitLabel"
    :cancel-label="cancelLabel"
    :show-cancel="showCancel"
    :align="align"
    :submit-icon="submitIcon"
    :loading-auto="loadingAuto"
    :ui="ui"
    :class="class"
    @submit="emit('submit', $event)"
    @error="emit('error', $event)"
    @cancel="emit('cancel')"
  >
    <template v-if="$slots.actions" #actions><slot name="actions" /></template>
    <template v-if="$slots.footer" #footer><slot name="footer" /></template>
    <template v-if="$slots.submit" #submit><slot name="submit" /></template>

    <SchemaFields
      :fields="fields"
      :state="state"
      :columns="columns"
      :disabled="disabled"
      :host-slots="slots"
      @change="(name, value) => emit('change', name, value, state)"
    />
  </Form>
</template>
