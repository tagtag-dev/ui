<script setup lang="ts">
import { MessageProvider } from "@tagjs/ui";
import { zh_cn } from "@tagjs/ui/locale";
</script>

<template>
  <UApp :locale="zh_cn">
    <RouterView />
    <MessageProvider />
  </UApp>
</template>
