<script setup lang="ts">
/** 应用中心 —— 浏览已加入的业务应用，设为常用后会在工作台前置。 */
import { computed, ref } from "vue";
import { DataPanel, PageShell, SearchForm, ToolbarBand } from "@tagjs/ui";
import PortalAppDrawer from "../components/portal/PortalAppDrawer.vue";
import PortalAppPanel from "../components/portal/PortalAppPanel.vue";
import FlashBanner from "../components/FlashBanner.vue";
import { useDetail } from "../composables/useDetail";
import { useFlash } from "../composables/useFlash";
import { usePortalStore, type PortalApp } from "../stores/portal";

const portal = usePortalStore();

const keyword = ref("");
const onlyFavorite = ref(false);

const filtered = computed(() => {
  const kw = keyword.value.trim().toLowerCase();
  return portal.sortedApps.filter((app) => {
    if (onlyFavorite.value && !portal.isFavorite(app.id)) return false;
    if (!kw) return true;
    return [app.name, app.code, app.description].some((field) => field.toLowerCase().includes(kw));
  });
});

const { message: flash, notify } = useFlash();

function resetFilters(): void {
  keyword.value = "";
  onlyFavorite.value = false;
}

function browseAll(): void {
  keyword.value = "";
  onlyFavorite.value = false;
}

function toggleFavorite(id: string): void {
  portal.toggleFavorite(id);
  const app = portal.apps.find((item) => item.id === id);
  if (app)
    notify(portal.isFavorite(id) ? `已将「${app.name}」设为常用` : `已取消常用「${app.name}」`);
}

const { selected, open: detailOpen, show: openApp } = useDetail<PortalApp>();

function enterApp(): void {
  const name = selected.value?.name;
  detailOpen.value = false;
  notify(`已打开「${name}」（演示）`);
}

async function refresh(): Promise<void> {
  await portal.refresh();
  notify("应用列表已刷新");
}
</script>

<template>
  <PageShell
    title="应用中心"
    description="浏览已加入的业务应用，常用应用会在工作台优先展示。"
    size="sm"
  >
    <FlashBanner :message="flash" @close="flash = ''" />

    <ToolbarBand :loading="portal.loading" @refresh="refresh">
      <template #filters>
        <SearchForm :bordered="false" live @reset="resetFilters">
          <UInput
            v-model="keyword"
            icon="i-lucide-search"
            placeholder="搜索应用名称、编码或说明"
            size="sm"
            class="w-72"
            aria-label="搜索应用"
          />
          <UButton
            icon="i-lucide-star"
            label="仅看常用"
            :color="onlyFavorite ? 'primary' : 'neutral'"
            :variant="onlyFavorite ? 'soft' : 'outline'"
            :aria-pressed="onlyFavorite"
            size="sm"
            @click="onlyFavorite = !onlyFavorite"
          />
        </SearchForm>
      </template>
      <template #actions>
        <span class="text-xs text-dimmed">共 {{ filtered.length }} 个应用</span>
      </template>
    </ToolbarBand>

    <DataPanel padding="md">
      <PortalAppPanel
        variant="grid"
        :apps="filtered"
        :favorites="portal.favorites"
        :loading="portal.loading"
        @open="openApp"
        @toggle-favorite="toggleFavorite"
        @browse="browseAll"
      />
    </DataPanel>

    <PortalAppDrawer
      v-model:open="detailOpen"
      :app="selected"
      :favorite="selected ? portal.isFavorite(selected.id) : false"
      @toggle-favorite="toggleFavorite"
      @enter="enterApp"
    />
  </PageShell>
</template>
