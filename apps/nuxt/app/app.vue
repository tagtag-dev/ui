<script setup lang="ts">
import { MessageProvider, Notification } from "@tagjs/ui";
import { zh_cn } from "@tagjs/ui/locale";

// 首屏防闪烁脚本由 @tagjs/ui/nuxt 根据 tagtag.storagePrefix 自动注入。
</script>

<template>
  <UApp :locale="zh_cn">
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
    <MessageProvider />
    <Notification />
  </UApp>
</template>
