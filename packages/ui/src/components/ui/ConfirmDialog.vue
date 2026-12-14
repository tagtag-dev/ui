<script setup lang="ts">
/** 统一二次确认弹窗：危险操作默认使用红色主按钮，复用通用 `Dialog`。 */
import type { ClassValue, UIProp } from "../../ui";
import Dialog from "../feedback/Dialog.vue";

const open = defineModel<boolean>("open", { default: false });

const props = withDefaults(
  defineProps<{
    title: string;
    /** 标题下方副标题（留在 header），如操作对象名。 */
    subtitle?: string;
    description?: string;
    confirmLabel?: string;
    cancelLabel?: string;
    danger?: boolean;
    loading?: boolean;
    /** 异步确认场景设为 false，由宿主在成功后自行关闭。 */
    closeOnConfirm?: boolean;
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    subtitle: "",
    description: "",
    confirmLabel: undefined,
    cancelLabel: undefined,
    danger: false,
    loading: false,
    closeOnConfirm: true,
  },
);

const emit = defineEmits<{ confirm: []; cancel: [] }>();
</script>

<template>
  <Dialog
    v-model:open="open"
    :title="title"
    :subtitle="subtitle"
    :description="description"
    :tone="danger ? 'error' : 'primary'"
    :icon="danger ? 'i-lucide-triangle-alert' : 'i-lucide-help-circle'"
    :confirm-label="confirmLabel"
    :cancel-label="cancelLabel"
    :loading="loading"
    :close-on-confirm="closeOnConfirm"
    :ui="ui"
    :class="props.class"
    @confirm="emit('confirm')"
    @cancel="emit('cancel')"
  />
</template>
