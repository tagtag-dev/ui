<script setup lang="ts">
/**
 * 应用启动器 —— 点击触发行、在锚点处浮出九宫格面板（对标 Google 应用切换）。
 * 最近使用由调用方传入，组件自身不落盘。
 */
import { computed, nextTick, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { hueFromString, type TagTagModule } from "@tagjs/core";
import { uiConfig } from "../config";

const open = defineModel<boolean>("open", { default: false });

const props = withDefaults(
  defineProps<{
    apps: TagTagModule[];
    activeKey: string;
    recentApps?: TagTagModule[];
    switchTo?: { label: string; icon: string; to: string };
    browseApps?: { label: string; to: string };
    loading?: boolean;
  }>(),
  {
    recentApps: () => [],
    switchTo: undefined,
    browseApps: undefined,
    loading: false,
  },
);

const emit = defineEmits<{ select: [key: string] }>();

defineSlots<{
  /** 触发启动器的元素（按钮等）。 */
  trigger?: () => unknown;
}>();

const router = useRouter();

const keyword = ref("");
const searchBox = ref<HTMLElement | null>(null);

const queried = computed(() => {
  const q = keyword.value.trim().toLowerCase();
  if (!q) return props.apps;
  return props.apps.filter(
    (m) => m.label.toLowerCase().includes(q) || (m.description ?? "").toLowerCase().includes(q),
  );
});
const searching = computed(() => keyword.value.trim().length > 0);
const visibleApps = computed(() => (searching.value ? queried.value : props.apps));

function hue(key: string): string {
  return String(hueFromString(key));
}

function countText(template: string, count: number): string {
  return template.replace("{count}", String(count));
}

function openApp(key: string): void {
  open.value = false;
  emit("select", key);
}

function openFirstResult(): void {
  const first = queried.value[0];
  if (first) openApp(first.key);
}

function goSwitch(): void {
  if (!props.switchTo) return;
  open.value = false;
  void router.push(props.switchTo.to);
}

function goTo(to: string): void {
  open.value = false;
  void router.push(to);
}

watch(open, async (visible) => {
  if (!visible) return;
  keyword.value = "";
  await nextTick();
  await nextTick();
  searchBox.value?.querySelector("input")?.focus();
});
</script>

<template>
  <UPopover
    v-model:open="open"
    :content="{ align: 'start', side: 'bottom', collisionPadding: 12 }"
    :ui="{ content: 'p-3' }"
  >
    <slot name="trigger" />

    <template #content>
      <div
        class="w-[21rem] max-w-[calc(100dvw-1.5rem)]"
        role="dialog"
        aria-modal="false"
        :aria-label="uiConfig.shell.launcher"
      >
        <div ref="searchBox" class="pb-3">
          <UInput
            v-model="keyword"
            size="sm"
            :placeholder="uiConfig.shell.searchApps"
            :aria-label="uiConfig.shell.searchApps"
            class="w-full"
            @keydown.enter.prevent="openFirstResult"
          >
            <template #leading>
              <UIcon name="i-lucide-search" class="size-3.5 text-dimmed" />
            </template>
          </UInput>
        </div>

        <div class="max-h-80 overflow-y-auto">
          <div v-if="!searching && recentApps.length" class="pb-3">
            <p class="mb-1.5 flex items-center gap-1.5 px-1.5 text-10 font-medium text-dimmed">
              <UIcon name="i-lucide-history" class="size-3" />
              {{ uiConfig.shell.recent }}
            </p>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="app in recentApps"
                :key="app.key"
                type="button"
                class="inline-flex items-center gap-1 rounded-full border border-default bg-elevated/40 py-1 pe-2.5 ps-1 text-11 text-default transition-colors hover:border-primary/40 hover:bg-primary/5 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary"
                @click="openApp(app.key)"
              >
                <span
                  class="accent-tile grid size-4.5 shrink-0 place-items-center rounded-full"
                  :style="{ '--accent-h': hue(app.key) }"
                >
                  <UIcon v-if="app.icon" :name="app.icon" class="size-2.5" />
                  <span v-else class="text-9 font-medium leading-none">{{
                    app.label.slice(0, 1)
                  }}</span>
                </span>
                {{ app.label }}
              </button>
            </div>
          </div>

          <div v-if="visibleApps.length" class="grid grid-cols-3 gap-1.5">
            <button
              v-for="app in visibleApps"
              :key="app.key"
              type="button"
              class="group relative flex w-full flex-col items-center gap-2 rounded-xl px-1.5 py-2.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary"
              :class="
                app.key === activeKey
                  ? 'bg-primary/[0.07] hover:bg-primary/[0.1]'
                  : 'hover:bg-elevated'
              "
              :style="{ '--accent-h': hue(app.key) }"
              :aria-current="app.key === activeKey ? 'true' : undefined"
              :aria-label="`${app.label}${app.key === activeKey ? `，${uiConfig.shell.currentApp}` : ''}`"
              :title="app.description || app.label"
              @click="openApp(app.key)"
            >
              <span
                class="accent-tile grid size-10 shrink-0 place-items-center rounded-xl transition-transform duration-200 group-hover:scale-105"
              >
                <UIcon v-if="app.icon" :name="app.icon" class="size-5" />
                <span v-else class="text-sm font-medium leading-none">{{
                  app.label.slice(0, 1)
                }}</span>
              </span>
              <span
                class="w-full truncate text-center text-11 leading-tight"
                :class="app.key === activeKey ? 'font-medium text-primary' : 'text-default'"
              >
                {{ app.label }}
              </span>
              <span
                v-if="app.key === activeKey"
                class="absolute right-1.5 top-1.5 grid size-3.5 place-items-center rounded-full bg-primary text-inverted"
                aria-hidden="true"
              >
                <UIcon name="i-lucide-check" class="size-2.5" />
              </span>
            </button>
          </div>

          <div v-else class="flex flex-col items-center gap-2 px-2 py-6 text-center">
            <p class="text-11 text-dimmed">
              <template v-if="loading">{{ uiConfig.shell.loadingApps }}</template>
              <template v-else-if="searching">{{ uiConfig.shell.noMatchApp }}</template>
              <template v-else>{{ uiConfig.shell.noApps }}</template>
            </p>
            <UButton
              v-if="!searching && !loading && browseApps"
              :label="browseApps.label"
              icon="i-lucide-layout-grid"
              color="primary"
              variant="soft"
              size="xs"
              @click="goTo(browseApps.to)"
            />
          </div>
        </div>

        <div
          class="mt-3 flex items-center justify-between gap-2 border-t border-default/60 px-1.5 pt-2.5"
        >
          <span class="text-10 tabular-nums text-dimmed">
            {{
              searching
                ? countText(uiConfig.shell.matchedCount, visibleApps.length)
                : countText(uiConfig.shell.totalCount, apps.length)
            }}
          </span>
          <UButton
            v-if="switchTo"
            :label="switchTo.label"
            :icon="switchTo.icon"
            color="neutral"
            variant="ghost"
            size="xs"
            @click="goSwitch"
          />
        </div>
      </div>
    </template>
  </UPopover>
</template>
