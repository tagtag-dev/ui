import { onBeforeUnmount, onMounted, type Ref } from "vue";
import type { useFormDesigner } from "./useFormDesigner";

type FormDesignerInstance = ReturnType<typeof useFormDesigner>;

/** 表单控件获得焦点时不拦截键盘，避免影响输入与文本编辑。 */
export function isEditableTarget(target: EventTarget | null): boolean {
  const element = target as HTMLElement | null;
  if (!element) return false;
  const tag = element.tagName?.toLowerCase();
  return (
    tag === "input" || tag === "textarea" || tag === "select" || element.isContentEditable === true
  );
}

/**
 * 设计器全局快捷键：撤销 / 重做、复制、删除、取消选择与上下移动。
 *
 * <p>从 `FormDesigner.vue` 拆出，挂载与卸载由组合式函数自行管理。
 */
export function useDesignerShortcuts(options: {
  designer: FormDesignerInstance;
  selectedKey: Ref<string | null>;
  selectedKeys?: Ref<string[]>;
  blocked: () => boolean;
}) {
  function onKeydown(event: KeyboardEvent): void {
    if (event.defaultPrevented || options.blocked()) return;
    if (isEditableTarget(event.target)) return;
    const modifier = event.metaKey || event.ctrlKey;
    const key = event.key.toLowerCase();
    const { designer } = options;

    if (modifier && key === "z") {
      event.preventDefault();
      if (event.shiftKey) designer.redo();
      else designer.undo();
      return;
    }
    if (modifier && key === "y") {
      event.preventDefault();
      designer.redo();
      return;
    }
    if (event.key === "Escape") {
      designer.select(null);
      return;
    }
    const multi = (options.selectedKeys?.value.length ?? 0) > 1;
    if (multi) {
      if (modifier && key === "d") {
        event.preventDefault();
        if (typeof designer.duplicateSelection === "function") designer.duplicateSelection();
        return;
      }
      if (event.key === "Delete" || event.key === "Backspace") {
        event.preventDefault();
        if (typeof designer.removeSelection === "function") designer.removeSelection();
        return;
      }
      if (event.altKey && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
        event.preventDefault();
        if (typeof designer.shiftSelection === "function") {
          designer.shiftSelection(event.key === "ArrowUp" ? -1 : 1);
        }
      }
      return;
    }
    const active = options.selectedKey.value;
    if (!active) return;
    if (modifier && key === "d") {
      event.preventDefault();
      designer.duplicate(active);
      return;
    }
    if (event.key === "Delete" || event.key === "Backspace") {
      event.preventDefault();
      designer.remove(active);
      return;
    }
    if (event.altKey && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
      event.preventDefault();
      designer.shift(active, event.key === "ArrowUp" ? -1 : 1);
    }
  }

  onMounted(() => window.addEventListener("keydown", onKeydown));
  onBeforeUnmount(() => window.removeEventListener("keydown", onKeydown));

  return { onKeydown, isEditableTarget };
}
