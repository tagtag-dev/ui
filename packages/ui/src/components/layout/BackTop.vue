<script setup lang="ts">
/**
 * 回到顶部：滚动超过阈值后浮出的圆形按钮。
 *
 * <p>默认监听窗口滚动，也可传 CSS 选择器或元素监听局部滚动容器；
 * 位置、图标与语义色均可覆盖，不绑定任何业务逻辑。
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import {
  resolveUi,
  type ClassValue,
  type ControlColor,
  type ControlSize,
  type UIProp,
} from "../../ui";
import { uiConfig } from "../../config";

const props = withDefaults(
  defineProps<{
    /** 监听的滚动容器选择器或元素；缺省监听窗口。 */
    target?: string | HTMLElement;
    /** 出现阈值（像素），默认 240。 */
    threshold?: number;
    /** 定位方式。 */
    position?: "fixed" | "absolute";
    right?: string;
    bottom?: string;
    size?: ControlSize;
    color?: ControlColor;
    variant?: "solid" | "soft" | "subtle" | "outline" | "ghost" | "link";
    icon?: string;
    /** 无障碍标签，默认读 `uiConfig.backTop.label`。 */
    label?: string;
    zIndex?: number;
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    target: undefined,
    threshold: 240,
    position: "fixed",
    right: "1.5rem",
    bottom: "1.5rem",
    size: "md",
    color: "neutral",
    variant: "soft",
    icon: "i-lucide-arrow-up",
    label: undefined,
    zIndex: 40,
    ui: undefined,
  },
);

const visible = ref(false);
let container: HTMLElement | Window | undefined;

const labelText = computed(() => props.label ?? uiConfig.backTop.label);

const resolvedThreshold = computed(() =>
  Number.isFinite(props.threshold) ? props.threshold : 240,
);
const resolvedZIndex = computed(() => (Number.isFinite(props.zIndex) ? props.zIndex : 40));

const resolvedUi = computed(() => resolveUi({ root: "transition-opacity" }, props.ui, props.class));

const positionStyle = computed(() => ({
  position: props.position,
  right: props.right,
  bottom: props.bottom,
  zIndex: resolvedZIndex.value,
}));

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

function readScrollTop(): number {
  return container instanceof HTMLElement ? container.scrollTop : window.scrollY;
}

function handleScroll(): void {
  visible.value = readScrollTop() > resolvedThreshold.value;
}

function bind(): void {
  unbind();
  container = resolveContainer();
  handleScroll();
  container.addEventListener("scroll", handleScroll, { passive: true });
}

function unbind(): void {
  container?.removeEventListener("scroll", handleScroll);
  container = undefined;
}

function toTop(): void {
  const behavior: ScrollBehavior = "smooth";
  if (container instanceof HTMLElement) {
    if (typeof container.scrollTo === "function") container.scrollTo({ top: 0, behavior });
    return;
  }
  if (typeof window.scrollTo === "function") window.scrollTo({ top: 0, behavior });
}

onMounted(bind);
onBeforeUnmount(unbind);
watch(() => props.target, bind);
watch(() => props.threshold, handleScroll);
</script>

<template>
  <Transition
    enter-active-class="transition duration-normal ease-out-expo"
    enter-from-class="translate-y-1 opacity-0"
    enter-to-class="translate-y-0 opacity-100"
    leave-active-class="transition duration-fast ease-out-expo"
    leave-from-class="translate-y-0 opacity-100"
    leave-to-class="translate-y-1 opacity-0"
  >
    <div v-if="visible" data-slot="root" :class="resolvedUi.root" :style="positionStyle">
      <UButton
        :icon="icon"
        :size="size"
        :color="color"
        :variant="variant"
        square
        :aria-label="labelText"
        @click="toTop"
      />
    </div>
  </Transition>
</template>
