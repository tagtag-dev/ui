<script setup lang="ts">
/**
 * 锚点导航：按滚动位置高亮当前章节，点击平滑定位。
 *
 * <p>适用于文档目录、长表单分节、设置页快速跳转。支持窗口或自定义滚动容器、
 * 层级缩进与禁用项；SSR 阶段只渲染结构，滚动监听在挂载后建立。
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { resolveUi, type AnchorItem, type ClassValue, type UIProp } from "../../ui";
import { anchorKey, flattenAnchorItems, resolveActiveAnchor } from "./anchor";

const props = withDefaults(
  defineProps<{
    items: AnchorItem[];
    /** 激活判定与定位预留的顶部偏移（px）。 */
    offsetTop?: number;
    /** 滚动容器选择器或元素；缺省监听窗口。 */
    target?: string | HTMLElement;
    /** 是否吸顶展示（仅视觉）。 */
    affix?: boolean;
    /** 自定义滚动定位行为。 */
    scrollIntoView?: (element: HTMLElement) => void;
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    offsetTop: 0,
    target: undefined,
    affix: false,
    scrollIntoView: undefined,
    ui: undefined,
  },
);

const resolvedOffsetTop = computed(() => (Number.isFinite(props.offsetTop) ? props.offsetTop : 0));

const emit = defineEmits<{
  change: [key: string, item: AnchorItem];
}>();

const activeKey = ref<string | undefined>(undefined);
const flat = computed(() => flattenAnchorItems(props.items));

const resolvedUi = computed(() =>
  resolveUi(
    {
      root: ["text-sm", props.affix ? "sticky top-0" : ""],
      list: "flex flex-col gap-0.5",
      item: "block rounded-md px-2 py-1 leading-5 text-muted transition-colors hover:bg-elevated hover:text-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30",
      active: "bg-primary/10 font-medium text-primary",
      disabled: "cursor-not-allowed opacity-50 hover:bg-transparent",
    },
    props.ui,
    props.class,
  ),
);

let scrollTarget: Window | HTMLElement | undefined;
let frame = 0;

function resolveTarget(): Window | HTMLElement | undefined {
  if (typeof window === "undefined") return undefined;
  if (!props.target) return window;
  if (typeof props.target !== "string") return props.target;
  return findElement(props.target) ?? window;
}

/** 锚点 href 可能是 `#123` 这类非合法 CSS 选择器，按 id 优先查找并兜底。 */
function findElement(href: string): HTMLElement | null {
  if (typeof document === "undefined" || !href) return null;
  if (href.startsWith("#")) {
    const raw = href.slice(1);
    if (!raw) return null;
    const byId = document.getElementById(raw) ?? document.getElementById(safeDecode(raw));
    if (byId) return byId;
  }
  try {
    return document.querySelector<HTMLElement>(href);
  } catch {
    return null;
  }
}

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function containerTop(): number {
  if (scrollTarget instanceof HTMLElement) return scrollTarget.getBoundingClientRect().top;
  return 0;
}

function measure(): void {
  if (typeof document === "undefined") return;
  const entries = flat.value
    .filter((entry) => !entry.item.disabled)
    .map((entry) => {
      const element = findElement(entry.item.href);
      if (!element) return undefined;
      return { key: entry.key, top: element.getBoundingClientRect().top - containerTop() };
    })
    .filter((entry): entry is { key: string; top: number } => Boolean(entry));
  const next = resolveActiveAnchor(entries, resolvedOffsetTop.value);
  if (!next || next === activeKey.value) return;
  activeKey.value = next;
  const item = flat.value.find((entry) => entry.key === next)?.item;
  if (item) emit("change", next, item);
}

function onScroll(): void {
  if (frame) return;
  const raf =
    typeof requestAnimationFrame === "function"
      ? requestAnimationFrame
      : (callback: FrameRequestCallback) => {
          callback(0);
          return 0;
        };
  frame = raf(() => {
    frame = 0;
    measure();
  });
}

function handleClick(event: MouseEvent, item: AnchorItem): void {
  if (item.disabled) {
    event.preventDefault();
    return;
  }
  if (typeof document === "undefined") return;
  const element = findElement(item.href);
  if (!element) return;
  event.preventDefault();
  if (props.scrollIntoView) {
    props.scrollIntoView(element);
  } else if (typeof element.scrollIntoView === "function") {
    element.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  const key = anchorKey(item);
  activeKey.value = key;
  emit("change", key, item);
}

function bind(): void {
  scrollTarget = resolveTarget();
  scrollTarget?.addEventListener("scroll", onScroll, { passive: true });
  measure();
}

function unbind(): void {
  scrollTarget?.removeEventListener("scroll", onScroll);
  scrollTarget = undefined;
  if (frame && typeof cancelAnimationFrame === "function") cancelAnimationFrame(frame);
  frame = 0;
}

onMounted(bind);
onBeforeUnmount(unbind);
watch(
  () => props.items,
  () => {
    if (
      activeKey.value &&
      !flat.value.some((entry) => !entry.item.disabled && entry.key === activeKey.value)
    ) {
      activeKey.value = undefined;
    }
    measure();
  },
  { deep: true, flush: "post" },
);
watch(
  () => props.target,
  () => {
    unbind();
    bind();
  },
);
</script>

<template>
  <nav data-slot="root" aria-label="锚点导航" :class="resolvedUi.root">
    <ul data-slot="list" :class="resolvedUi.list">
      <li v-for="entry in flat" :key="entry.key" data-slot="item">
        <a
          :href="entry.item.href"
          data-slot="link"
          :data-active="activeKey === entry.key ? 'true' : 'false'"
          :aria-current="activeKey === entry.key ? 'true' : undefined"
          :aria-disabled="entry.item.disabled ? 'true' : undefined"
          :tabindex="entry.item.disabled ? -1 : undefined"
          :class="[
            resolvedUi.item,
            activeKey === entry.key ? resolvedUi.active : '',
            entry.item.disabled ? resolvedUi.disabled : '',
          ]"
          :style="{ paddingLeft: `${8 + entry.depth * 12}px` }"
          @click="handleClick($event, entry.item)"
        >
          {{ entry.item.title }}
        </a>
      </li>
    </ul>
  </nav>
</template>
