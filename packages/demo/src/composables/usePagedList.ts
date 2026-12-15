import { computed, ref, watch, type Ref } from "vue";

/** 前端分页：筛选结果变化时自动回到第一页。 */
export function usePagedList<T>(
  filtered: Ref<T[]> | (() => T[]),
  resetSources: () => unknown[],
  initialSize = 8,
) {
  const page = ref(1);
  const pageSize = ref(initialSize);
  const list = typeof filtered === "function" ? computed(filtered) : filtered;
  const paged = computed(() => {
    const start = (page.value - 1) * pageSize.value;
    return list.value.slice(start, start + pageSize.value);
  });

  watch(resetSources, () => (page.value = 1));

  return { page, pageSize, paged };
}
