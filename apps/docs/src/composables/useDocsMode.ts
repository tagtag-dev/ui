import { computed, ref } from "vue";

/**
 * 文档的框架模式：同一套组件，Vue（Vite+）与 Nuxt 两种接入方式。
 *
 * <p>模式在站内全局共享，持久化到 localStorage；代码块按模式切换对应变体。
 */
export type DocsMode = "vue" | "nuxt";

export interface DocsModeOption {
  value: DocsMode;
  label: string;
}

export const DOCS_MODES: DocsModeOption[] = [
  { value: "vue", label: "Vue" },
  { value: "nuxt", label: "Nuxt" },
];

const STORAGE_KEY = "tagtag-docs:mode";

function initialMode(): DocsMode {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "vue" || stored === "nuxt") return stored;
  } catch {
    // 隐私模式下读取失败：回落到默认模式
  }
  return "vue";
}

export const docsMode = ref<DocsMode>(initialMode());

export const isNuxtMode = computed(() => docsMode.value === "nuxt");

export function setDocsMode(mode: DocsMode): void {
  docsMode.value = mode;
  try {
    localStorage.setItem(STORAGE_KEY, mode);
  } catch {
    // 隐私模式下写入失败：仅当前会话生效
  }
}
