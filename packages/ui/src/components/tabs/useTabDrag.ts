import { ref, type ComputedRef } from "vue";
import type { TagTab } from "@tagtag/core";

/** 标签拖拽排序：固定标签不可拖动，落点索引交给调用方持久化。 */
export function useTabDrag(options: {
  tabs: ComputedRef<TagTab[]>;
  affixPath: ComputedRef<string>;
  reorder: (from: number, to: number) => void;
}) {
  const dragIndex = ref<number | null>(null);
  const dropIndex = ref<number | null>(null);

  function indexOf(tab: TagTab): number {
    return options.tabs.value.findIndex((item) => item.path === tab.path);
  }

  function reset(): void {
    dragIndex.value = null;
    dropIndex.value = null;
  }

  function onDragStart(event: DragEvent, tab: TagTab): void {
    if (tab.path === options.affixPath.value) return;
    dragIndex.value = indexOf(tab);
    if (event.dataTransfer) event.dataTransfer.effectAllowed = "move";
  }

  function onDragOver(event: DragEvent, tab: TagTab): void {
    if (dragIndex.value === null) return;
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = "move";
    const index = indexOf(tab);
    if (index >= 0 && index !== dropIndex.value) dropIndex.value = index;
  }

  function onDrop(event: DragEvent): void {
    event.preventDefault();
    if (dragIndex.value !== null && dropIndex.value !== null) {
      options.reorder(dragIndex.value, dropIndex.value);
    }
    reset();
  }

  return {
    dragIndex,
    dropIndex,
    onDragStart,
    onDragOver,
    onDrop,
    onDragEnd: reset,
  };
}
