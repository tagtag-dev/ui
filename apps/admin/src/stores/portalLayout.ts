import { computed, ref } from "vue";
import { defineStore } from "pinia";
import { useTagTagConfig } from "@tagtag/core";
import type { PortalLayoutMode } from "@tagtag/ui";

/**
 * 门户整体版式：split = 左侧栏控制台，stack = 顶部导航门户。
 * 外壳与首页内容共用一份状态，一处切换两处同步。
 */
export const usePortalLayoutStore = defineStore("tagtag-admin-portal-layout", () => {
  const config = useTagTagConfig();
  const storageKey = `${config.storagePrefix}:portal-layout`;

  function loadLayout(): PortalLayoutMode {
    try {
      const raw = localStorage.getItem(storageKey);
      return raw === "split" || raw === "stack" ? raw : "stack";
    } catch {
      return "stack";
    }
  }

  const mode = ref<PortalLayoutMode>(loadLayout());
  const isTopShell = computed(() => mode.value === "stack");

  function setMode(value: PortalLayoutMode): void {
    mode.value = value;
    try {
      localStorage.setItem(storageKey, value);
    } catch {
      // 会话内仍生效
    }
  }

  function toggle(): void {
    setMode(mode.value === "stack" ? "split" : "stack");
  }

  return { mode, isTopShell, setMode, toggle };
});
