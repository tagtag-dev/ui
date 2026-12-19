import { computed, watch } from "vue";
import { defineStore } from "pinia";
import { createPersistedState, storageKey, useTagTag } from "@tagjs/core";
import type { PortalLayoutMode } from "@tagjs/ui";

/**
 * 门户整体版式：split = 左侧栏控制台，stack = 顶部导航门户。
 * 外壳与首页内容共用一份状态，一处切换两处同步；持久化交给
 * `createPersistedState`（含跨标签同步与非法值回落）。
 */
export const usePortalLayoutStore = defineStore("tagtag-admin-portal-layout", () => {
  const ctx = useTagTag();
  const persisted = createPersistedState<PortalLayoutMode>({
    key: () => storageKey(ctx.config.storagePrefix, "portal-layout"),
    defaultValue: () => "stack",
    parse: (raw, fallback) => (raw === "split" || raw === "stack" ? raw : fallback()),
    serialize: (value) => value,
    syncTabs: true,
  });

  const mode = persisted.state;
  const isTopShell = computed(() => mode.value === "stack");

  watch(mode, () => persisted.persist());

  function setMode(value: PortalLayoutMode): void {
    mode.value = value;
  }

  function toggle(): void {
    setMode(mode.value === "stack" ? "split" : "stack");
  }

  return { mode, isTopShell, setMode, toggle };
});
