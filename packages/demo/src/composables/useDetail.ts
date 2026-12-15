import { computed, ref } from "vue";

/** 详情抽屉 / 弹窗的选中项与开关，避免每个页面重复写双绑 computed。 */
export function useDetail<T>() {
  const selected = ref<T | null>(null);
  const open = computed({
    get: () => Boolean(selected.value),
    set: (value: boolean) => {
      if (!value) selected.value = null;
    },
  });

  function show(item: T): void {
    selected.value = item;
  }

  return { selected, open, show };
}
