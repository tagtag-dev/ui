<script setup lang="ts">
/**
 * 管理后台布局 —— 外壳装配全部由 `app/shells` 的 AdminShell 承担，
 * 这里只负责把 Nuxt 页面出口交给外壳的默认插槽。
 */
import AdminShell from "~/shells/AdminShell.vue";
</script>

<template>
  <AdminShell>
    <slot />
  </AdminShell>
</template>
