<script setup lang="ts">
/**
 * `<Can>`：模板里的权限占位符，命中时渲染默认插槽，否则渲染 `#fallback`。
 *
 * <p>本身不产生任何 DOM（与 `v-permission` 的 `display:none` 不同），因此没有
 * `ui` / `class` —— 与 `MessageProvider` 一样属于「无自有节点」的合理例外。
 */
import { computed } from "vue";
import { matchAccess, useAuthStore, type AccessBinding, type AccessMode } from "@tagtag/core";

const props = withDefaults(
  defineProps<{
    permission?: string | readonly string[];
    role?: string | readonly string[];
    mode?: AccessMode;
    /** 反转判定：不具备权限时渲染默认插槽。 */
    reverse?: boolean;
  }>(),
  {
    permission: undefined,
    role: undefined,
    mode: "any",
    reverse: false,
  },
);

const auth = useAuthStore();

const allowed = computed(() => {
  const rule: AccessBinding = { permission: props.permission, role: props.role };
  const matched = matchAccess(auth, rule, props.mode);
  return props.reverse ? !matched : matched;
});
</script>

<template>
  <slot v-if="allowed" />
  <slot v-else name="fallback" />
</template>
