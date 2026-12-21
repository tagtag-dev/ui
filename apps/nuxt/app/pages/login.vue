<script setup lang="ts">
import Login from "@tagjs/demo/pages/auth/Login.vue";

const runtimeConfig = useRuntimeConfig();
const appVersion = String(runtimeConfig.public.appVersion ?? "");
definePageMeta({ title: "登录" });
</script>

<template>
  <Login :app-version="appVersion" />
</template>
