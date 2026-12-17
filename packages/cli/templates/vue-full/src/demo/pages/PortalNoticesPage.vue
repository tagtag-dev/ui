<script setup lang="ts">
/** 公告 —— 平台通知与维护安排，置顶优先，支持已读标记。 */
import { computed, ref } from "vue";
import { DataPanel, EmptyState, PageShell, SearchForm, ToolbarBand } from "@tagjs/ui";
import PortalNoticeDrawer from "../components/portal/PortalNoticeDrawer.vue";
import FlashBanner from "../components/FlashBanner.vue";
import { useDetail } from "../composables/useDetail";
import { useFlash } from "../composables/useFlash";
import { usePortalStore, type PortalNotice } from "../stores/portal";

const portal = usePortalStore();

const keyword = ref("");
const pinnedOnly = ref(false);

const filtered = computed(() => {
  const kw = keyword.value.trim().toLowerCase();
  const list = pinnedOnly.value ? portal.notices.filter((notice) => notice.pinned) : portal.notices;
  if (!kw) return list;
  return list.filter((notice) =>
    [notice.title, notice.content].some((field) => field.toLowerCase().includes(kw)),
  );
});

const { message: flash, notify } = useFlash();
const { selected, open: detailOpen, show } = useDetail<PortalNotice>();

function openNotice(notice: PortalNotice): void {
  show(notice);
  portal.markNoticeRead(notice.id);
}

function markAllRead(): void {
  portal.markAllNoticesRead();
  notify("已将全部公告标为已读");
}

function resetFilters(): void {
  keyword.value = "";
  pinnedOnly.value = false;
}

async function refresh(): Promise<void> {
  await portal.refresh();
}
</script>

<template>
  <PageShell title="公告" description="平台通知、维护安排与版本更新，置顶优先展示。" size="sm">
    <template #actions>
      <UButton
        icon="i-lucide-bell"
        label="全部标为已读"
        color="neutral"
        variant="outline"
        size="sm"
        :disabled="!portal.unreadNotices"
        @click="markAllRead"
      />
    </template>

    <FlashBanner :message="flash" @close="flash = ''" />

    <ToolbarBand :loading="portal.loading" @refresh="refresh">
      <template #filters>
        <SearchForm :bordered="false" live @reset="resetFilters">
          <UInput
            v-model="keyword"
            icon="i-lucide-search"
            placeholder="搜索公告标题或内容"
            size="sm"
            class="w-72"
            aria-label="搜索公告"
          />
          <UButton
            icon="i-lucide-pin"
            label="仅看置顶"
            :color="pinnedOnly ? 'primary' : 'neutral'"
            :variant="pinnedOnly ? 'soft' : 'outline'"
            :aria-pressed="pinnedOnly"
            size="sm"
            @click="pinnedOnly = !pinnedOnly"
          />
        </SearchForm>
      </template>
      <template #actions>
        <span class="text-xs text-dimmed">共 {{ filtered.length }} 条公告</span>
      </template>
    </ToolbarBand>

    <DataPanel>
      <ul v-if="filtered.length" class="divide-y divide-default">
        <li v-for="notice in filtered" :key="notice.id">
          <button
            type="button"
            class="block w-full px-5 py-4 text-left transition-colors hover:bg-elevated/40 focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:outline-none focus-visible:ring-inset"
            :class="notice.pinned ? 'bg-primary/5' : ''"
            :aria-label="`${portal.isNoticeRead(notice.id) ? '' : '未读公告：'}${notice.title}`"
            @click="openNotice(notice)"
          >
            <div class="flex items-center gap-2">
              <span
                v-if="!portal.isNoticeRead(notice.id)"
                class="size-1.5 shrink-0 rounded-full bg-primary"
                aria-hidden="true"
              />
              <UIcon
                v-if="notice.pinned"
                name="i-lucide-pin"
                class="size-3.5 shrink-0 text-primary"
              />
              <span
                class="min-w-0 flex-1 truncate text-sm"
                :class="
                  portal.isNoticeRead(notice.id) ? 'text-muted' : 'font-medium text-highlighted'
                "
              >
                {{ notice.title }}
              </span>
              <span class="shrink-0 text-xs text-dimmed">{{ notice.publishAt }}</span>
            </div>
            <p class="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted">
              {{ notice.content }}
            </p>
          </button>
        </li>
      </ul>

      <EmptyState
        v-else
        icon="i-lucide-megaphone"
        title="没有找到公告"
        description="换个关键词，或取消「仅看置顶」后再试"
      />
    </DataPanel>

    <PortalNoticeDrawer v-model:open="detailOpen" :notice="selected" />
  </PageShell>
</template>
