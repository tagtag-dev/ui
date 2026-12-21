import { onBeforeUnmount, onMounted, ref, watch } from "vue";

let lockCount = 0;
let previousOverflow = "";

function lockBody(): void {
  if (typeof document === "undefined") return;
  if (lockCount === 0) previousOverflow = document.body.style.overflow;
  lockCount += 1;
  document.body.style.overflow = "hidden";
}

function unlockBody(): void {
  if (typeof document === "undefined" || lockCount === 0) return;
  lockCount -= 1;
  if (lockCount === 0) document.body.style.overflow = previousOverflow;
}

/**
 * 全屏态：Esc 退出、锁 body 滚动，卸载时恢复原值。
 * 多个实例同时全屏时按引用计数共享滚动锁，最后一个退出才恢复。
 * 仅负责状态与副作用，布局样式由使用方根据 `isFullscreen` 决定。
 */
export function useFullscreen() {
  const isFullscreen = ref(false);
  let locked = false;

  function handleKeydown(event: KeyboardEvent): void {
    if (event.key === "Escape" && isFullscreen.value) isFullscreen.value = false;
  }

  function unlock(): void {
    if (!locked) return;
    locked = false;
    unlockBody();
  }

  watch(isFullscreen, (value) => {
    if (value) {
      if (!locked) {
        locked = true;
        lockBody();
      }
      return;
    }
    unlock();
  });

  onMounted(() => window.addEventListener("keydown", handleKeydown));

  onBeforeUnmount(() => {
    window.removeEventListener("keydown", handleKeydown);
    unlock();
  });

  return { isFullscreen };
}
