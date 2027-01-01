<script setup lang="ts">
/**
 * 表单容器：统一布局、校验、提交 loading 与底部操作。
 *
 * <p>底层仍是 Nuxt UI 的 `UForm`（支持 Standard Schema / zod / 自定义 validate），
 * 这里只补三件事：栅格布局、统一的提交/取消按钮、以及可被外部调用的表单 API。
 */
import { computed, useTemplateRef } from "vue";
import type { FormErrorEvent, FormSubmitEvent, FormValidateHandler } from "../../props";
import type { ClassValue, UIProp } from "../../ui";
import { uiConfig } from "../../config";

interface FormApi {
  submit: () => Promise<void>;
  validate: (options?: { silent?: boolean }) => Promise<boolean>;
  clear: (name?: string | string[]) => void;
  setErrors: (errors: { name: string; message: string }[]) => void;
}

const {
  class: klass,
  schema,
  validate,
  validateOn,
  loading = false,
  disabled = false,
  columns = 1,
  showFooter = true,
  submitLabel,
  cancelLabel,
  showCancel = true,
  align = "end",
  submitIcon,
  loadingAuto = false,
  ui,
  state,
} = defineProps<{
  /** 表单数据对象（响应式）。 */
  state: Record<string, unknown>;
  /** Standard Schema（zod / valibot 等）或 Nuxt UI 支持的 schema。 */
  schema?: unknown;
  /** 自定义校验函数，返回 `{ name, message }[]`。 */
  validate?: FormValidateHandler;
  validateOn?: ("blur" | "change" | "input")[];
  loading?: boolean;
  disabled?: boolean;
  /** 字段栅格列数（>=640px 生效；1–4 使用预设类，其余走 CSS 栅格）。 */
  columns?: number;
  showFooter?: boolean;
  submitLabel?: string;
  cancelLabel?: string;
  showCancel?: boolean;
  align?: "start" | "end" | "between";
  submitIcon?: string;
  /** 提交时自动禁用所有字段。 */
  loadingAuto?: boolean;
  /** 逐槽位覆写 `UForm`。 */
  ui?: UIProp;
  /** 合并到 `UForm` 根节点，后写优先。 */
  class?: ClassValue;
}>();

const emit = defineEmits<{
  submit: [event: FormSubmitEvent];
  error: [event: FormErrorEvent];
  cancel: [];
}>();

defineSlots<{
  /** 表单字段。 */
  default?: () => unknown;
  /** 完全自定义页脚，替代默认按钮。 */
  footer?: () => unknown;
  /** 默认页脚中、按钮左侧的附加操作。 */
  actions?: () => unknown;
  /** 提交按钮文案。 */
  submit?: () => unknown;
}>();

const formRef = useTemplateRef<FormApi | null>("formRef");

const submitText = computed(() => submitLabel ?? uiConfig.formDialog.submit);
const cancelText = computed(() => cancelLabel ?? uiConfig.formDialog.cancel);

const formState = computed(() => state as never);
const formSchema = computed(() => schema as never);
const formValidate = computed(() => validate as never);

const resolvedColumns = computed(() => {
  return Number.isFinite(columns) && columns >= 1 ? Math.floor(columns) : 1;
});

const isPresetColumns = computed(() => resolvedColumns.value >= 1 && resolvedColumns.value <= 4);

const gridClass = computed(() => {
  if (resolvedColumns.value === 4) return "sm:grid-cols-4";
  if (resolvedColumns.value === 3) return "sm:grid-cols-3";
  if (resolvedColumns.value === 2) return "sm:grid-cols-2";
  if (resolvedColumns.value === 1) return "grid-cols-1";
  return "";
});

const gridStyle = computed<Record<string, string> | undefined>(() =>
  isPresetColumns.value ? undefined : { "--form-cols": String(resolvedColumns.value) },
);

const alignClass = computed(() => {
  if (align === "start") return "justify-start";
  if (align === "between") return "justify-between";
  return "justify-end";
});

function handleSubmit(event: FormSubmitEvent): void {
  emit("submit", event);
}

defineExpose({
  submit: () => formRef.value?.submit(),
  validate: (options?: { silent?: boolean }) => formRef.value?.validate(options),
  clear: (name?: string | string[]) => formRef.value?.clear(name),
  setErrors: (errors: { name: string; message: string }[]) => formRef.value?.setErrors(errors),
});
</script>

<template>
  <UForm
    ref="formRef"
    :state="formState"
    :schema="formSchema"
    :validate="formValidate"
    :validate-on="validateOn"
    :disabled="disabled"
    :loading-auto="loadingAuto"
    :ui="ui"
    :class="klass"
    @submit="handleSubmit"
    @error="emit('error', $event)"
  >
    <div
      class="grid gap-4"
      :class="[gridClass, isPresetColumns ? '' : 'form-grid-dynamic']"
      :style="gridStyle"
    >
      <slot />
    </div>

    <div
      v-if="showFooter || $slots.footer"
      class="mt-5 flex flex-wrap items-center gap-2"
      :class="alignClass"
    >
      <template v-if="align === 'between'">
        <div class="flex items-center gap-2">
          <slot name="actions" />
        </div>
      </template>

      <div class="flex items-center gap-2" :class="align === 'between' ? 'ms-auto' : ''">
        <template v-if="align !== 'between'">
          <slot name="actions" />
        </template>

        <slot name="footer">
          <UButton
            v-if="showCancel"
            type="button"
            color="neutral"
            variant="ghost"
            :disabled="loading || disabled"
            @click="emit('cancel')"
          >
            {{ cancelText }}
          </UButton>
          <UButton
            type="submit"
            :icon="submitIcon"
            :loading="loading"
            :disabled="loading || disabled"
          >
            <slot name="submit">{{ submitText }}</slot>
          </UButton>
        </slot>
      </div>
    </div>
  </UForm>
</template>

<style scoped>
.form-grid-dynamic {
  grid-template-columns: minmax(0, 1fr);
}

@media (min-width: 640px) {
  .form-grid-dynamic {
    grid-template-columns: repeat(var(--form-cols, 1), minmax(0, 1fr));
  }
}
</style>
