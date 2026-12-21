<script setup lang="ts">
/**
 * 头像组：重叠展示成员，超出上限折叠为 `+N`。
 *
 * <p>用于协作成员、参与人等紧凑场景。每个头像可点击并抛出原始条目与下标，
 * 折叠计数使用 `uiConfig.avatarGroup.more` 文案。
 */
import { computed } from "vue";
import {
  resolveUi,
  type AvatarGroupItem,
  type ClassValue,
  type ControlSize,
  type UIProp,
} from "../../ui";
import { uiConfig } from "../../config";

const props = withDefaults(
  defineProps<{
    items: AvatarGroupItem[];
    /** 最多展示的头像数，超出折叠。 */
    max?: number;
    size?: ControlSize;
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    max: 4,
    size: "md",
    ui: undefined,
  },
);

const emit = defineEmits<{
  click: [item: AvatarGroupItem, index: number];
}>();

const CHIP_SIZE: Record<ControlSize, string> = {
  sm: "size-7 text-11",
  md: "size-8 text-xs",
  lg: "size-9 text-sm",
};

const resolvedMax = computed(() =>
  Number.isFinite(props.max) ? Math.max(0, Math.floor(props.max)) : 4,
);
const visible = computed(() => props.items.slice(0, resolvedMax.value));
const overflow = computed(() => Math.max(0, props.items.length - visible.value.length));
const overflowLabel = computed(() =>
  uiConfig.avatarGroup.more.replace("{count}", String(overflow.value)),
);

const resolvedUi = computed(() =>
  resolveUi(
    {
      root: "flex items-center",
      item: "shrink-0 rounded-full ring-2 ring-default -ml-2 first:ml-0 transition-transform hover:z-10 hover:-translate-y-0.5 focus-visible:z-10 focus-visible:outline-none focus-visible:ring-primary",
      overflow: [
        "grid shrink-0 place-items-center rounded-full bg-elevated font-medium text-muted ring-2 ring-default -ml-2",
        CHIP_SIZE[props.size],
      ],
    },
    props.ui,
    props.class,
  ),
);
</script>

<template>
  <div data-slot="root" :class="resolvedUi.root">
    <button
      v-for="(item, index) in visible"
      :key="item.id ?? item.name ?? index"
      type="button"
      data-slot="item"
      :title="item.name ?? item.alt ?? undefined"
      :aria-label="item.name ?? item.alt ?? undefined"
      :class="resolvedUi.item"
      @click="emit('click', item, index)"
    >
      <UAvatar :src="item.src ?? undefined" :alt="item.name ?? item.alt ?? ''" :size="size" />
    </button>

    <span
      v-if="overflow > 0"
      data-slot="overflow"
      role="img"
      :aria-label="overflowLabel"
      :title="overflowLabel"
      :class="resolvedUi.overflow"
    >
      +{{ overflow }}
    </span>
  </div>
</template>
