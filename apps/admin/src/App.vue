<script setup lang="ts">
import { zh_cn } from "@tagjs/ui/locale";
import { MessageProvider } from "@tagjs/ui";
</script>

<template>
  <UApp :locale="zh_cn">
    <RouterView />
    <MessageProvider />
  </UApp>
</template>
