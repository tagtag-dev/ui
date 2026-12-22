<script setup lang="ts">
/**
 * 右键菜单：封装 `UContextMenu`，透传触发区、菜单项与槽位。
 *
 * <p>在 `items` 上补充 `onSelect` 包装以统一抛出 `select` 事件，同时保留原项
 * 自带的 `onSelect`；嵌套菜单（`children`）递归包装。
 */
import { computed, useSlots } from "vue";
import type { ContextMenuItem } from "@nuxt/ui";
import type { ClassValue, ControlSize, UIProp } from "../../ui";

const open = defineModel<boolean>("open");

const props = withDefaults(
  defineProps<{
    items: ContextMenuItem[];
    disabled?: boolean;
    size?: ControlSize;
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    disabled: false,
    size: undefined,
    ui: undefined,
  },
);

const emit = defineEmits<{
  select: [item: ContextMenuItem];
}>();

const slots = useSlots();
const forwardedSlots = computed(() => Object.keys(slots).filter((name) => name !== "default"));

function wrapItems(items: ContextMenuItem[]): ContextMenuItem[] {
  return items.map((item) => {
    const next: ContextMenuItem = { ...item };
    if (item.children?.length) {
      next.children = wrapItems(item.children as ContextMenuItem[]);
    }
    if (item.type !== "separator" && item.type !== "label") {
      next.onSelect = (event: Event) => {
        item.onSelect?.(event);
        emit("select", item);
      };
    }
    return next;
  });
}

const wrappedItems = computed(() => wrapItems(props.items));
</script>

<template>
  <UContextMenu
    v-model:open="open"
    :items="wrappedItems"
    :disabled="disabled"
    :size="size"
    :ui="props.ui"
    :class="props.class"
  >
    <slot />
    <template v-for="name in forwardedSlots" :key="name" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </UContextMenu>
</template>
