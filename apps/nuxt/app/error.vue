<script setup lang="ts">
import { computed } from "vue";
import { useRouter } from "vue-router";
import { BrandMark } from "@tagjs/ui";

const router = useRouter();
const props = defineProps<{ error: { statusCode?: number; statusMessage?: string } }>();

const statusCode = computed(() => props.error?.statusCode ?? 500);
const isNotFound = computed(() => statusCode.value === 404);
const heading = computed(() => (isNotFound.value ? "页面走丢了" : "页面出了点问题"));
const description = computed(() =>
  isNotFound.value
    ? "你访问的地址不存在，或已被移动到其他位置。请检查链接后重试。"
    : "页面加载时发生错误，可以稍后重试或返回看板继续使用。",
);

useHead({ title: `${statusCode.value} · ${heading.value}` });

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
        <span class="text-xs font-semibold tracking-wide text-default">TAGTAG ADMIN</span>
      </div>

      <p
        class="bg-gradient-to-b from-primary to-primary/40 bg-clip-text text-7xl font-black leading-none text-transparent"
      >
        {{ statusCode }}
      </p>
      <h1 class="mt-4 text-xl font-bold text-highlighted">{{ heading }}</h1>
      <p class="mt-2 text-sm text-muted">
        {{ description }}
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
