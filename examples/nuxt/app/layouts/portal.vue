<script setup lang="ts">
/**
 * 门户布局 —— 装配全部由 `app/shells` 的 PortalShell 承担，
 * 这里只负责把 Nuxt 页面出口交给外壳的默认插槽。
 */
import PortalShell from "~/shells/PortalShell.vue";
</script>

<template>
  <PortalShell>
    <slot />
  </PortalShell>
</template>
