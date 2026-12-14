<script setup lang="ts">
import { zh_cn } from "@tagtag/ui/locale";
import { MessageProvider } from "@tagtag/ui";
</script>

<template>
  <UApp :locale="zh_cn">
    <RouterView />
    <MessageProvider />
  </UApp>
</template>
