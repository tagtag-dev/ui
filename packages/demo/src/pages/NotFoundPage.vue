<script setup lang="ts">
import { useRouter } from "vue-router";
import { useTagTag } from "@tagjs/core";
import { BrandMark } from "@tagjs/ui";

const router = useRouter();
const config = useTagTag().config;

function goBack(): void {
  if (window.history.state?.back) {
    router.back();
    return;
  }
  void router.push("/admin/dashboard");
}
</script>

<template>
  <div class="grid min-h-dvh place-items-center bg-canvas p-6">
    <div class="w-full max-w-md text-center">
      <div
        class="mx-auto mb-6 flex w-fit items-center gap-2 rounded-full border border-default bg-default px-3 py-1.5"
      >
        <BrandMark class="size-4 text-primary" />
        <span class="text-xs font-semibold tracking-wide text-default">{{
          config.adminTitle
        }}</span>
      </div>

      <p
        class="bg-gradient-to-b from-primary to-primary/40 bg-clip-text text-7xl font-black leading-none text-transparent"
      >
        404
      </p>
      <h1 class="mt-4 text-xl font-bold text-highlighted">页面走丢了</h1>
      <p class="mt-2 text-sm text-muted">
        你访问的地址不存在，或已被移动到其他位置。请检查链接后重试。
      </p>

      <div class="mt-8 flex justify-center gap-2">
        <UButton
          icon="i-lucide-arrow-left"
          label="返回上一页"
          color="neutral"
          variant="outline"
          size="sm"
          @click="goBack"
        />
        <UButton icon="i-lucide-home" label="回到看板" size="sm" to="/admin/dashboard" />
      </div>

      <p class="mt-10 text-11 text-dimmed">TagTag Framework · 开源企业级前端框架</p>
    </div>
  </div>
</template>
