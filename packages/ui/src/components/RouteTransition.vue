<script setup lang="ts">
/**
 * 路由切换入场：`RouterView` + `KeepAlive` + `Transition` 的统一包装。
 *
 * <p>`AppShell` 的「独立滚动」「文档流」两种内容区共用同一套动画与缓存配置。
 *
 * <p>多标签缓存策略：
 * - 仅缓存 `route.meta.keepAlive === true` 的页面；
 * - `include` 来自当前外壳已打开的标签（与 `useTagTabsStore` 打通），
 *   关闭标签后其组件名自动移出 `include`，KeepAlive 随即淘汰该页缓存；
 * - 缓存键用 `路由完整路径 + reloadKey`，保证「刷新当前页」重挂实例、
 *   同一页面不同查询参数各自独立缓存。
 */
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useMenuStore, useTagTabsStore, type TagTabScope } from "@tagjs/core";

const props = withDefaults(
  defineProps<{
    /** 变化时强制重挂当前路由组件（用于「刷新当前页」）。 */
    reloadKey?: number;
    /** 标签作用域：决定参与缓存的标签集合；缺省时仅缓存当前页。 */
    scope?: TagTabScope;
    /** 缓存上限，超出时按最近最少使用淘汰。 */
    max?: number;
  }>(),
  { reloadKey: 0, scope: undefined, max: 20 },
);

const emit = defineEmits<{
  beforeEnter: [];
  afterEnter: [];
}>();

const route = useRoute();
const router = useRouter();
const tabs = useTagTabsStore();
const menu = useMenuStore();

function keepAliveOf(path: string): boolean {
  const resolved = router.resolve(path);
  const configured = (props.scope === "portal" ? menu.portalKeepAlive : menu.adminKeepAlive).get(
    resolved.path,
  );
  if (configured !== undefined) return configured;
  return resolved.meta.keepAlive === true;
}

/**
 * 参与缓存的组件名集合：已打开标签 + 当前路由里 `keepAlive` 的页面。
 * 组件名由路由层统一对齐到路由名（见 `createTagTagRouter`）。
 */
const include = computed<string[]>(() => {
  const names = new Set<string>();
  const paths = props.scope ? tabs.tabsOf(props.scope).map((tab) => tab.path) : [route.fullPath];

  for (const path of paths) {
    if (!keepAliveOf(path)) continue;
    const name = router.resolve(path).name;
    if (typeof name === "string") names.add(name);
  }

  if (keepAliveOf(route.fullPath) && typeof route.name === "string") {
    names.add(route.name);
  }
  return [...names];
});

const cacheKey = computed<string>(() => `${route.fullPath}-${props.reloadKey}`);
</script>

<template>
  <RouterView v-slot="{ Component }">
    <Transition
      mode="out-in"
      @before-enter="emit('beforeEnter')"
      @after-enter="emit('afterEnter')"
      enter-active-class="transition-[opacity,transform] duration-normal ease-out-expo motion-reduce:transition-none"
      leave-active-class="transition-opacity duration-fast ease-out-expo motion-reduce:transition-none"
      enter-from-class="translate-y-1.5 opacity-0"
      leave-to-class="opacity-0"
    >
      <KeepAlive :include="include" :max="max">
        <component :is="Component" :key="cacheKey" />
      </KeepAlive>
    </Transition>
  </RouterView>
</template>
