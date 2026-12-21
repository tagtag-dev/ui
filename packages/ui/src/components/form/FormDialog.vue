<script setup lang="ts">
/**
 * 表单弹窗：`Dialog` + `Form` 的组合，消灭每个页面重复的 open/draft/error/loading 样板。
 *
 * <p>传入可选的 `onSubmit` 时，内部自动管理提交 loading、成功关闭与异常上报；
 * 不传则仅抛出 `submit` 事件，由宿主决定后续流程。
 */
import { computed, ref } from "vue";
import type { FormDialogProps } from "../../props";
import { uiConfig } from "../../config";
import Dialog from "../feedback/Dialog.vue";
import Form from "./Form.vue";

interface FormApi {
  submit: () => Promise<void>;
}

const open = defineModel<boolean>("open", { default: false });

const props = withDefaults(defineProps<FormDialogProps>(), {
  subtitle: "",
  description: "",
  schema: undefined,
  validate: undefined,
  validateOn: undefined,
  columns: 1,
  size: "md",
  tone: "primary",
  submitLabel: undefined,
  cancelLabel: undefined,
  loading: false,
  onSubmit: undefined,
  closeOnSuccess: true,
  ui: undefined,
  formUi: undefined,
});

const submitText = computed(() => props.submitLabel ?? uiConfig.formDialog.submit);
const cancelText = computed(() => props.cancelLabel ?? uiConfig.formDialog.cancel);

const emit = defineEmits<{
  submit: [event: unknown];
  success: [];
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

const formRef = ref<FormApi | null>(null);
const submitting = ref(false);
const validating = ref(false);
const busy = computed(() => props.loading || submitting.value || validating.value);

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

async function handleSubmit(event: unknown): Promise<void> {
  // `onSubmit` 与 `submit` 事件在 Vue 里落到同一个 `onSubmit` 键：
  // 直接 emit 会顺带调用 props.onSubmit，导致消费者被调用两次。
  // 因此两条路径互斥：传了 onSubmit 只走生命周期管理，未传才抛出事件。
  if (!props.onSubmit) {
    emit("submit", event);
    return;
  }
  if (submitting.value) return;

  submitting.value = true;
  try {
    await props.onSubmit(event);
    emit("success");
    if (props.closeOnSuccess) open.value = false;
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
  <Dialog
    v-model:open="open"
    :title="title"
    :subtitle="subtitle"
    :description="description"
    :size="size"
    :tone="tone"
    :loading="busy"
    :confirm-label="submitText"
    :cancel-label="cancelText"
    :close-on-confirm="false"
    :ui="ui"
    :class="props.class"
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
  </Dialog>
</template>
