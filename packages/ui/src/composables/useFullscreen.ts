import { onBeforeUnmount, onMounted, ref, watch } from "vue";

/**
 * 全屏态：Esc 退出、锁 body 滚动，卸载时恢复原值。
 * 仅负责状态与副作用，布局样式由使用方根据 `isFullscreen` 决定。
 */
export function useFullscreen() {
  const isFullscreen = ref(false);
  let previousOverflow = "";

  function handleKeydown(event: KeyboardEvent): void {
    if (event.key === "Escape" && isFullscreen.value) isFullscreen.value = false;
  }

  watch(isFullscreen, (value) => {
    if (typeof document === "undefined") return;
    if (value) {
      previousOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return;
    }
    document.body.style.overflow = previousOverflow;
  });

  onMounted(() => window.addEventListener("keydown", handleKeydown));

  onBeforeUnmount(() => {
    window.removeEventListener("keydown", handleKeydown);
    if (typeof document !== "undefined") document.body.style.overflow = previousOverflow;
  });

  return { isFullscreen };
}
