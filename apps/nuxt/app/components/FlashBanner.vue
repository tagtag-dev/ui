<script setup lang="ts">
/** 页面级操作反馈条：基于 Alert，统一成功语义与关闭行为。 */
import { Alert } from "@tagtag/ui";

defineProps<{ message: string }>();

defineEmits<{ close: [] }>();
</script>

<template>
  <Alert
    v-if="message"
    tone="success"
    variant="subtle"
    :title="message"
    closable
    @close="$emit('close')"
  />
</template>
