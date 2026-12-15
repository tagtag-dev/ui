<script setup lang="ts">
import LoginPage from "@tagjs/demo/pages/LoginPage.vue";

const runtimeConfig = useRuntimeConfig();
const appVersion = String(runtimeConfig.public.appVersion ?? "");
definePageMeta({ title: "登录" });
</script>

<template>
  <LoginPage :app-version="appVersion" />
</template>
