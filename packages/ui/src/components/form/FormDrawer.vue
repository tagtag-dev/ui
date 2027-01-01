<script setup lang="ts">
/**
 * 抽屉表单：`Drawer` + `Form` 的组合，与 `FormDialog` 共享同一套提交生命周期。
 *
 * <p>适合字段较多、需要保留列表上下文或侧边编辑的场景；传入 `onSubmit` 时
 * 内部自动管理提交 loading、成功关闭与异常上报。
 */
import { computed, ref, useTemplateRef } from "vue";
import type { FormDrawerProps, FormSubmitEvent } from "../../props";
import { uiConfig } from "../../config";
import Drawer from "../feedback/Drawer.vue";
import Form from "./Form.vue";

interface FormApi {
  submit: () => Promise<void>;
}

const open = defineModel<boolean>("open", { default: false });

const {
  class: klass,
  subtitle = "",
  description = "",
  schema,
  validate,
  validateOn,
  columns = 1,
  size = "md",
  tone = "primary",
  side = "right",
  submitLabel,
  cancelLabel,
  loading = false,
  onSubmit,
  closeOnSuccess = true,
  beforeClose,
  showFooter = true,
  ui,
  formUi,
} = defineProps<FormDrawerProps>();

const submitText = computed(() => submitLabel ?? uiConfig.formDialog.submit);
const cancelText = computed(() => cancelLabel ?? uiConfig.formDialog.cancel);

const emit = defineEmits<{
  submit: [event: FormSubmitEvent];
  success: [];
  /** 校验失败时载荷为 `FormErrorEvent`；`onSubmit` 抛错时为原始异常。 */
  error: [error: unknown];
  cancel: [];
}>();

defineSlots<{
  /** 表单内容。 */
  default?: () => unknown;
  /** 标题栏右侧操作区。 */
  actions?: () => unknown;
  /** 完全自定义页脚。 */
  footer?: () => unknown;
}>();

const formRef = useTemplateRef<FormApi>("formRef");
const submitting = ref(false);
const validating = ref(false);
const busy = computed(() => loading || submitting.value || validating.value);

function submitForm(): void {
  if (busy.value) return;
  const form = formRef.value;
  if (!form) return;
  validating.value = true;
  const result = form.submit() as Promise<void> | undefined;
  if (!result) {
    validating.value = false;
    return;
  }
  void result
    .catch(() => {})
    .finally(() => {
      validating.value = false;
    });
}

async function handleSubmit(event: FormSubmitEvent): Promise<void> {
  if (!onSubmit) {
    emit("submit", event);
    return;
  }
  if (submitting.value) return;

  submitting.value = true;
  try {
    await onSubmit(event);
    emit("success");
    if (closeOnSuccess) open.value = false;
  } catch (error) {
    emit("error", error);
  } finally {
    submitting.value = false;
  }
}

function handleCancel(): void {
  emit("cancel");
}
</script>

<template>
  <Drawer
    v-model:open="open"
    :title="title"
    :subtitle="subtitle"
    :description="description"
    :side="side"
    :size="size"
    :tone="tone"
    :loading="busy"
    :confirm-label="submitText"
    :cancel-label="cancelText"
    :show-footer="showFooter"
    :close-on-confirm="false"
    :before-close="beforeClose"
    :ui="ui"
    :class="klass"
    @confirm="submitForm"
    @cancel="handleCancel"
  >
    <template v-if="$slots.actions" #header-actions>
      <slot name="actions" />
    </template>

    <Form
      ref="formRef"
      :state="state"
      :schema="schema"
      :validate="validate"
      :validate-on="validateOn"
      :columns="columns"
      :loading="busy"
      :show-footer="false"
      :ui="formUi"
      @submit="handleSubmit"
      @error="emit('error', $event)"
    >
      <slot />
    </Form>

    <template v-if="$slots.footer" #footer>
      <slot name="footer" />
    </template>
  </Drawer>
</template>
