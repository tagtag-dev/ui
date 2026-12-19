<script setup lang="ts">
/**
 * 门户布局 —— 装配全部由 `@tagjs/demo` 的 PortalShell 承担，
 * 这里只负责把 Nuxt 页面出口交给外壳的默认插槽。
 */
import PortalShell from "@tagjs/demo/shells/PortalShell.vue";
</script>

<template>
  <PortalShell>
    <slot />
  </PortalShell>
</template>
