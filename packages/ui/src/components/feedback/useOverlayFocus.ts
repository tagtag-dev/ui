import { nextTick, onScopeDispose, watch, type Ref } from "vue";

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

function isVisible(element: HTMLElement): boolean {
  return Boolean(element.offsetWidth || element.offsetHeight || element.getClientRects().length);
}

/**
 * 抽屉的焦点陷阱。
 *
 * <p>Nuxt UI 的 `UDrawer` 基于 vaul-vue，只做滚动锁定，不像 `UModal` 那样自带
 * FocusScope：打开后焦点仍可能留在触发按钮上，Tab 会跑到遮罩后的页面。这里在
 * 面板出现后接管焦点、补 `aria-modal`，并在关闭时把焦点还给触发元素。
 */
export function useOverlayFocus(open: Ref<boolean>, selector: string) {
  let panel: HTMLElement | null = null;
  let previous: HTMLElement | null = null;
  let listening = false;
  /** 打开/关闭代次：作废在等待 DOM 期间已被关闭或重新打开的调用。 */
  let token = 0;

  function focusableElements(): HTMLElement[] {
    if (!panel) return [];
    return Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(isVisible);
  }

  function handleKeydown(event: KeyboardEvent): void {
    if (event.key !== "Tab" || !panel) return;
    const items = focusableElements();
    if (!items.length) {
      event.preventDefault();
      panel.focus();
      return;
    }
    const first = items[0]!;
    const last = items[items.length - 1]!;
    const active = document.activeElement as HTMLElement | null;
    const outside = !active || !panel.contains(active);
    if (event.shiftKey && (outside || active === first)) {
      event.preventDefault();
      last.focus();
      return;
    }
    if (!event.shiftKey && (outside || active === last)) {
      event.preventDefault();
      first.focus();
    }
  }

  function release(): void {
    if (listening) {
      document.removeEventListener("keydown", handleKeydown, true);
      listening = false;
    }
    panel?.removeAttribute("aria-modal");
    panel = null;
  }

  function findPanel(): HTMLElement | null {
    try {
      return document.querySelector<HTMLElement>(selector);
    } catch {
      return null;
    }
  }

  watch(
    open,
    async (value) => {
      const current = ++token;
      if (!value) {
        release();
        if (previous?.isConnected) previous.focus();
        previous = null;
        return;
      }
      previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      await nextTick();
      if (current !== token) return;
      panel = findPanel();
      if (!panel) {
        await new Promise<void>((resolve) => setTimeout(resolve, 0));
        if (current !== token) return;
        panel = findPanel();
      }
      if (!panel) return;
      panel.setAttribute("aria-modal", "true");
      if (!panel.hasAttribute("tabindex")) panel.tabIndex = -1;
      panel.focus();
      document.addEventListener("keydown", handleKeydown, true);
      listening = true;
    },
    { flush: "post", immediate: true },
  );

  onScopeDispose(() => {
    token += 1;
    release();
  });
}
