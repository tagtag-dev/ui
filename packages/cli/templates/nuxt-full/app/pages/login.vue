<script setup lang="ts">
import LoginPage from "~/demo/pages/LoginPage.vue";

const runtimeConfig = useRuntimeConfig();
const appVersion = String(runtimeConfig.public.appVersion ?? "");
useHead({ title: "登录" });
</script>

<template>
  <LoginPage :app-version="appVersion" />
</template>
