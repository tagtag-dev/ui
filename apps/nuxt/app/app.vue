<script setup lang="ts">
import { zh_cn } from "@tagtag/ui/locale";
import { MessageProvider } from "@tagtag/ui";

// 首屏防闪烁脚本由 @tagtag/ui/nuxt 根据 tagtag.storagePrefix 自动注入。
</script>

<template>
  <UApp :locale="zh_cn">
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
    <MessageProvider />
  </UApp>
</template>
