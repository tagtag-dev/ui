<script setup lang="ts">
import { MessageProvider } from "@tagtag/ui";
import { zh_cn } from "@tagtag/ui/locale";
</script>

<template>
  <UApp :locale="zh_cn">
    <RouterView />
    <MessageProvider />
  </UApp>
</template>
