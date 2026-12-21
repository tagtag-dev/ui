import { computed, onScopeDispose, ref, toValue, watch, type MaybeRefOrGetter } from "vue";
import { useRoute } from "vue-router";

interface TitleOverride {
  path: string;
  title: string;
  owner: number;
}

const override = ref<TitleOverride | null>(null);
let ownerSeq = 0;

/**
 * 页面标题覆盖 —— 让「详情 / 设计器」这类动态页面把实体名写进标签页与浏览器
 * 标题，而不是退化成父级导航名。
 */
export function usePageTitle(source: MaybeRefOrGetter<string | null | undefined>): void {
  const route = useRoute();
  const owner = ++ownerSeq;
  watch(
    () => toValue(source),
    (value) => {
      const title = value?.trim();
      if (title) {
        override.value = { path: route.path, title, owner };
      } else if (override.value?.owner === owner) {
        override.value = null;
      }
    },
    { immediate: true },
  );
  onScopeDispose(() => {
    if (override.value?.owner === owner) override.value = null;
  });
}

/** 读取当前生效的标题覆盖（供布局计算 pageTitle）。 */
export function usePageTitleOverride() {
  return computed(() => {
    const current = override.value;
    return current ? { path: current.path, title: current.title } : null;
  });
}
