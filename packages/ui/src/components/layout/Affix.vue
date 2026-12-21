<script setup lang="ts">
/**
 * 固钉：内容滚动越过视口边缘时固定在顶部或底部，并通过占位保持原文档流高度。
 *
 * <p>默认监听窗口滚动；传 `target`（选择器或元素）可监听局部滚动容器。只改变定位，
 * 不包含任何业务逻辑，插槽内可放导航、筛选条、操作栏或表头。
 */
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from "vue";
import { resolveUi, type ClassValue, type UIProp } from "../../ui";

const props = withDefaults(
  defineProps<{
    /** 距视口顶部吸附的偏移（像素）；未设置 `offsetBottom` 时默认 0。 */
    offsetTop?: number;
    /** 距视口底部吸附的偏移（像素）；单独设置时优先于 `offsetTop`。 */
    offsetBottom?: number;
    /** 监听的滚动容器选择器或元素；缺省监听窗口。 */
    target?: string | HTMLElement;
    /** 固定层叠顺序，默认 20。 */
    zIndex?: number;
    /** 禁用吸附，恢复普通文档流。 */
    disabled?: boolean;
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    offsetTop: undefined,
    offsetBottom: undefined,
    target: undefined,
    zIndex: 20,
    disabled: false,
    ui: undefined,
  },
);

const emit = defineEmits<{
  change: [affixed: boolean];
}>();

defineSlots<{
  default?: (props: { affixed: boolean }) => unknown;
}>();

const root = ref<HTMLElement | null>(null);
const affixed = ref(false);
const placeholderHeight = ref<string | undefined>(undefined);
const pin = reactive({ left: "0px", width: "0px" });

let container: HTMLElement | Window | undefined;
let observer: ResizeObserver | undefined;
let mounted = false;

const useBottom = computed(() => props.offsetBottom !== undefined && props.offsetTop === undefined);

function finiteOr(value: number | undefined, fallback: number): number {
  return value !== undefined && Number.isFinite(value) ? value : fallback;
}

const offsetTop = computed(() => finiteOr(props.offsetTop, 0));
const offsetBottom = computed(() => finiteOr(props.offsetBottom, 0));
const zIndex = computed(() => finiteOr(props.zIndex, 20));

const resolvedUi = computed(() => resolveUi({ root: "", content: "" }, props.ui, props.class));

const placeholderStyle = computed(() =>
  affixed.value && placeholderHeight.value !== undefined
    ? { height: placeholderHeight.value }
    : undefined,
);

const contentStyle = computed(() => {
  if (!affixed.value) return undefined;
  const base = {
    position: "fixed" as const,
    left: pin.left,
    width: pin.width,
    zIndex: zIndex.value,
  };
  return useBottom.value
    ? { ...base, bottom: `${offsetBottom.value}px` }
    : { ...base, top: `${offsetTop.value}px` };
});

function resolveContainer(): HTMLElement | Window {
  if (props.target instanceof HTMLElement) return props.target;
  if (typeof props.target === "string" && props.target) {
    if (props.target.startsWith("#")) {
      const raw = props.target.slice(1);
      if (!raw) return window;
      const byId = document.getElementById(raw);
      if (byId) return byId;
    }
    try {
      return document.querySelector<HTMLElement>(props.target) ?? window;
    } catch {
      return window;
    }
  }
  return window;
}

function viewportRect(): { top: number; bottom: number } {
  if (container instanceof HTMLElement) {
    const rect = container.getBoundingClientRect();
    return { top: rect.top, bottom: rect.bottom };
  }
  return { top: 0, bottom: window.innerHeight };
}

function setAffixed(next: boolean): void {
  if (!next) placeholderHeight.value = undefined;
  if (affixed.value === next) return;
  affixed.value = next;
  emit("change", next);
}

function measure(): void {
  const element = root.value;
  if (!element || props.disabled || typeof window === "undefined") {
    setAffixed(false);
    return;
  }
  const rect = element.getBoundingClientRect();
  const view = viewportRect();
  const next = useBottom.value
    ? rect.bottom > view.bottom - offsetBottom.value
    : rect.top < view.top + offsetTop.value;

  if (next) {
    pin.left = `${rect.left}px`;
    pin.width = `${rect.width}px`;
    if (!affixed.value) placeholderHeight.value = `${rect.height}px`;
  }
  setAffixed(next);
}

function handleScroll(): void {
  measure();
}

function handleResize(): void {
  measure();
}

function bind(): void {
  unbind();
  if (typeof window === "undefined") return;
  container = resolveContainer();
  container.addEventListener("scroll", handleScroll, { passive: true });
  window.addEventListener("resize", handleResize);
  measure();
}

function unbind(): void {
  container?.removeEventListener("scroll", handleScroll);
  if (typeof window !== "undefined") window.removeEventListener("resize", handleResize);
  container = undefined;
}

onMounted(() => {
  mounted = true;
  bind();
  if (root.value && typeof ResizeObserver !== "undefined") {
    observer = new ResizeObserver(() => measure());
    observer.observe(root.value);
  }
});

onBeforeUnmount(() => {
  mounted = false;
  unbind();
  observer?.disconnect();
  observer = undefined;
});

watch(
  [() => props.target, () => props.disabled, () => props.offsetTop, () => props.offsetBottom],
  () => {
    if (!mounted) return;
    bind();
  },
);
</script>

<template>
  <div
    ref="root"
    data-slot="root"
    :data-affixed="affixed ? 'true' : 'false'"
    :class="resolvedUi.root"
    :style="placeholderStyle"
  >
    <div data-slot="content" :class="resolvedUi.content" :style="contentStyle">
      <slot :affixed="affixed" />
    </div>
  </div>
</template>
