<script setup lang="ts">
import { useAuthStore, useTagTag } from "@tagjs/core";
import { MessageProvider, Notification } from "@tagjs/ui";
import { zh_cn } from "@tagjs/ui/locale";
import { createMockAuthAdapter } from "~/auth/mock";

// 应用上下文由 @tagjs/ui/nuxt 注入。根组件先于页面执行，在这里挂上本地
// mock 适配器，随后页面里的 useAuthStore() 就会走它，而不是默认 HTTP 接口。
const tagtag = useTagTag();
tagtag.auth = createMockAuthAdapter();

// 刷新后凭令牌恢复会话；全局中间件已确认令牌存在，这里只补用户资料。
const auth = useAuthStore();
if (tagtag.getToken()) {
  void auth.ensureUser().then(() => {
    // 令牌失效时适配器会清空 token，回登录页而不是停在空后台。
    if (!tagtag.getToken()) void navigateTo("/login");
  });
}
</script>

<template>
  <UApp :locale="zh_cn">
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
    <MessageProvider />
    <Notification />
  </UApp>
</template>
