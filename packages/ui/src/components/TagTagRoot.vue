<script setup lang="ts">
/**
 * 内置根组件：`UApp`（提供 Toast / Overlay 与 Nuxt UI 语言包）→ 页面内容 → 消息桥与通知宿主。
 *
 * <p>默认渲染 `RouterView`；Nuxt 等自带路由出口的宿主可用默认插槽替换
 * （例如 `<TagTagRoot><NuxtLayout><NuxtPage /></NuxtLayout></TagTagRoot>`）。
 * 这样每个应用不再需要重复写 UApp / locale / MessageProvider / Notification 样板。
 */
import UApp from "@nuxt/ui/components/App.vue";
import { RouterView } from "vue-router";
import { resolveNuxtLocale } from "../locale";
import MessageProvider from "./feedback/MessageProvider.vue";
import Notification from "./feedback/Notification.vue";

const nuxtLocale = resolveNuxtLocale();
</script>

<template>
  <UApp :locale="nuxtLocale">
    <slot>
      <RouterView />
    </slot>
    <MessageProvider />
    <Notification />
  </UApp>
</template>
