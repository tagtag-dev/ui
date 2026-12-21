<script setup lang="ts">
/**
 * 导航菜单：`UNavigationMenu` 的增强封装。
 *
 * <p>在透传原语能力（多级子项、选中值、折叠面板、弹出浮层）之上，补齐三件事：
 * 语义化 `nav` 根节点与可配置的 `aria-label`；尺寸 / 对齐 / 等分 / 外壳等常用布局档位；
 * 折叠栏自动启用 tooltip 与子菜单浮层。视觉仍复用 Nuxt UI 语义令牌与 `variant`。
 */
import { computed, getCurrentInstance } from "vue";
import { uiConfig } from "../../config";
import {
  resolveUi,
  type ClassValue,
  type ControlColor,
  type NavMenuItem,
  type UIProp,
} from "../../ui";

const model = defineModel<unknown>();

const props = withDefaults(
  defineProps<{
    items: NavMenuItem[];
    orientation?: "horizontal" | "vertical";
    color?: ControlColor;
    variant?: "pill" | "link";
    /** 字号与内边距档位。 */
    size?: "sm" | "md" | "lg";
    /** 横向时的整体对齐；`between` 把两侧内容推开。 */
    align?: "start" | "center" | "end" | "between";
    /** 横向时让每一项等分宽度，适合页签式的二级导航。 */
    block?: boolean;
    /** 给导航加一层描边外壳，适合独立悬浮的顶部栏或侧栏。 */
    surface?: boolean;
    collapsed?: boolean;
    highlight?: boolean;
    type?: "single" | "multiple";
    valueKey?: string;
    labelKey?: string;
    trailingIcon?: string;
    externalIcon?: boolean | string;
    /** 折叠态默认开启 tooltip，可显式关闭。 */
    tooltip?: boolean;
    /** 折叠态带子项时默认改用浮层，可显式关闭。 */
    popover?: boolean;
    disabled?: boolean;
    /** 根节点语义与读屏名称，默认 `nav` / 「导航」。 */
    as?: string;
    ariaLabel?: string;
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    orientation: "horizontal",
    color: undefined,
    variant: "pill",
    size: "md",
    align: "start",
    block: false,
    surface: false,
    collapsed: false,
    highlight: true,
    type: "multiple",
    valueKey: "value",
    labelKey: "label",
    trailingIcon: undefined,
    externalIcon: true,
    tooltip: undefined,
    popover: undefined,
    disabled: false,
    as: "nav",
    ariaLabel: undefined,
    ui: undefined,
  },
);

const isVertical = computed(() => props.orientation === "vertical");
const resolvedAriaLabel = computed(() => props.ariaLabel ?? uiConfig.shell.navLabel);

const instance = getCurrentInstance();
const hasControlledModel = computed(() => {
  const vnodeProps = instance?.vnode.props;
  return !!vnodeProps && ("modelValue" in vnodeProps || "onUpdate:modelValue" in vnodeProps);
});

function stripDefaultOpen(items: NavMenuItem[]): NavMenuItem[] {
  return items.map((item) => {
    if (!item.children?.length) return item;
    const next = { ...item };
    delete next.defaultOpen;
    delete next.open;
    next.children = stripDefaultOpen(item.children);
    return next;
  });
}

/**
 * `UNavigationMenu` 会把 `defaultOpen` 作为折叠面板的 `defaultValue`。
 * 一旦外部用 `v-model` 接管选中值，收起后值为 `undefined`，reka 又会回退到
 * `defaultValue`，导致展开项无法再次收起。受控模式下移除这两个初始展开标记。
 */
const resolvedItems = computed(() =>
  hasControlledModel.value ? stripDefaultOpen(props.items) : props.items,
);

const sizeStyles = computed(() => {
  switch (props.size) {
    case "sm":
      return { link: "gap-1.5 px-2 py-1 text-[13px]", icon: "size-4" };
    case "lg":
      return { link: "gap-2 px-3 py-2 text-[15px]", icon: "size-5" };
    default:
      return { link: "gap-2 px-2.5 py-1.5 text-sm", icon: "size-4.5" };
  }
});

const alignClass = computed(() => {
  switch (props.align) {
    case "center":
      return "justify-center";
    case "end":
      return "justify-end";
    case "between":
      return "justify-between";
    default:
      return "justify-start";
  }
});

const resolvedTooltip = computed(() => props.tooltip ?? (props.collapsed && isVertical.value));
const resolvedPopover = computed(() => props.popover ?? (props.collapsed && isVertical.value));

const resolvedUi = computed(() =>
  resolveUi(
    {
      root: [
        "min-w-0 w-full",
        !isVertical.value && !props.block ? alignClass.value : "",
        props.surface
          ? isVertical.value
            ? "rounded-xl border border-default bg-default p-1.5 shadow-xs"
            : "rounded-xl border border-default bg-default p-1 shadow-xs"
          : "",
      ],
      list: isVertical.value
        ? "flex w-full flex-col gap-0.5"
        : ["flex items-center gap-1", props.block ? "w-full" : ""],
      item: [isVertical.value ? "w-full" : "", props.block && !isVertical.value ? "flex-1" : ""],
      link: [
        "rounded-lg",
        sizeStyles.value.link,
        props.block && !isVertical.value ? "justify-center" : "",
        props.collapsed && isVertical.value ? "justify-center px-3" : "",
      ],
      linkLeadingIcon: sizeStyles.value.icon,
      content: isVertical.value ? "rounded-xl border border-default bg-default shadow-lg" : "",
      viewport: ["empty:hidden", "rounded-xl border border-default bg-default shadow-none ring-0"],
      childList: isVertical.value ? "w-full" : "min-w-44",
      separator: "mx-2 my-1.5 h-px bg-default",
    },
    props.ui,
    props.class,
  ),
);
</script>

<template>
  <UNavigationMenu
    v-model="model"
    :as="as"
    :aria-label="resolvedAriaLabel"
    :items="resolvedItems"
    :orientation="orientation"
    :color="color"
    :variant="variant"
    :collapsed="collapsed"
    :highlight="highlight"
    :type="type"
    :value-key="valueKey"
    :label-key="labelKey"
    :trailing-icon="trailingIcon"
    :external-icon="externalIcon"
    :tooltip="resolvedTooltip"
    :popover="resolvedPopover"
    :disabled="disabled"
    :ui="resolvedUi"
  >
    <template v-if="$slots.item" #item="scope"><slot name="item" v-bind="scope" /></template>
    <template v-if="$slots['item-leading']" #item-leading="scope">
      <slot name="item-leading" v-bind="scope" />
    </template>
    <template v-if="$slots['item-label']" #item-label="scope">
      <slot name="item-label" v-bind="scope" />
    </template>
    <template v-if="$slots['item-trailing']" #item-trailing="scope">
      <slot name="item-trailing" v-bind="scope" />
    </template>
    <template v-if="$slots['item-content']" #item-content="scope">
      <slot name="item-content" v-bind="scope" />
    </template>
    <template v-if="$slots['list-leading']" #list-leading><slot name="list-leading" /></template>
    <template v-if="$slots['list-trailing']" #list-trailing><slot name="list-trailing" /></template>
  </UNavigationMenu>
</template>
