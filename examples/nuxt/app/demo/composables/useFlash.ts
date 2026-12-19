import { onBeforeUnmount, ref } from "vue";

/** 页面内的轻量操作反馈：自动淡出的提示条，替代演示环境的 toast。 */
export function useFlash(duration = 3200) {
  const message = ref("");
  let timer: number | undefined;

  function notify(text: string): void {
    message.value = text;
    window.clearTimeout(timer);
    timer = window.setTimeout(() => (message.value = ""), duration);
  }

  onBeforeUnmount(() => window.clearTimeout(timer));

  return { message, notify };
}
