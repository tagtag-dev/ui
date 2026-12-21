import { computed, ref, watch, type Ref } from "vue";

/** 前端分页：筛选结果变化时自动回到第一页，数据减少导致页码越界时回退到末页。 */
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

  // 删除末页唯一项后列表变短，若当前页已超出范围则回退，避免停在空白页。
  watch(
    () => list.value.length,
    () => {
      const lastPage = Math.max(1, Math.ceil(list.value.length / pageSize.value));
      if (page.value > lastPage) page.value = lastPage;
    },
  );

  return { page, pageSize, paged };
}
