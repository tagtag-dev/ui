<script setup lang="ts">
/** 公告详情 —— 独立路由页面，进入后自动标记为已读。 */
import { computed, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { hueFromString } from "@tagjs/core";
import { DataPanel, EmptyState, PageShell, StatusDot } from "@tagjs/ui";
import DetailHero from "../../components/DetailHero.vue";
import { usePortalStore } from "../../stores/portal";

const route = useRoute();
const router = useRouter();
const portal = usePortalStore();

const noticeId = computed(() => {
  const raw = route.params.id;
  return Array.isArray(raw) ? raw[0] : (raw ?? "");
});
const notice = computed(() => portal.notices.find((item) => item.id === noticeId.value));
const noticeHue = computed(() =>
  hueFromString(notice.value?.id || notice.value?.title || "notice"),
);

watch(
  notice,
  (current) => {
    if (current) portal.markNoticeRead(current.id);
  },
  { immediate: true },
);

function goBack(): void {
  void router.push("/portal/announcements");
}
</script>

<template>
  <PageShell
    title="公告详情"
    :description="
      notice
        ? notice.pinned
          ? '置顶公告 · 请优先阅读'
          : '平台公告 · 及时了解平台动态'
        : '查看平台公告内容。'
    "
    size="sm"
    back
    @back="goBack"
  >
    <template v-if="notice">
      <DetailHero
        eyebrow="平台公告"
        :title="notice.title"
        :description="
          notice.pinned
            ? '这是一条置顶公告，请优先阅读并按要求处理。'
            : '来自平台运营的公告通知，请及时查阅。'
        "
        icon="i-lucide-megaphone"
        :hue="noticeHue"
      >
        <template #badges>
          <UBadge v-if="notice.pinned" color="primary" variant="soft" size="sm">置顶公告</UBadge>
          <UBadge v-else color="neutral" variant="soft" size="sm">平台公告</UBadge>
          <StatusDot label="已读" tone="done" variant="pill" />
        </template>
        <template #meta>
          <span class="inline-flex items-center gap-1.5">
            <UIcon name="i-lucide-clock-3" class="size-3.5 text-dimmed" />
            发布于 {{ notice.publishAt }}
          </span>
          <span class="inline-flex items-center gap-1.5">
            <UIcon name="i-lucide-hash" class="size-3.5 text-dimmed" />
            <span class="font-mono tabular-nums">{{ notice.id }}</span>
          </span>
        </template>
      </DetailHero>

      <div class="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_19rem]">
        <article class="relative overflow-hidden rounded-2xl border border-default bg-default">
          <div
            class="flex items-center justify-between gap-3 border-b border-default/70 px-5 py-3.5"
          >
            <span class="flex items-center gap-2 text-xs font-medium text-muted">
              <UIcon name="i-lucide-file-text" class="size-4 text-primary" />
              公告正文
            </span>
            <span class="text-11 text-dimmed">{{ notice.publishAt }}</span>
          </div>
          <div class="px-5 py-6 sm:px-8 sm:py-8">
            <p class="text-base leading-8 text-default sm:text-lg sm:leading-9">
              {{ notice.content }}
            </p>
            <div
              class="mt-8 flex items-center gap-2.5 border-t border-default/60 pt-4 text-xs text-dimmed"
            >
              <span
                class="accent-tile grid size-7 shrink-0 place-items-center rounded-lg"
                :style="{ '--accent-h': noticeHue }"
              >
                <UIcon name="i-lucide-megaphone" class="size-3.5" />
              </span>
              平台运营 · {{ notice.pinned ? "置顶发布" : "常规发布" }}
            </div>
          </div>
        </article>

        <aside class="space-y-4 xl:sticky xl:top-4">
          <DataPanel title="公告信息" description="发布状态与阅读记录" padding="md">
            <dl class="space-y-3 text-xs">
              <div class="flex items-center justify-between gap-3">
                <dt class="flex items-center gap-1.5 text-muted">
                  <UIcon name="i-lucide-pin" class="size-3.5 text-dimmed" />
                  发布级别
                </dt>
                <dd>
                  <UBadge :color="notice.pinned ? 'primary' : 'neutral'" variant="soft" size="sm">
                    {{ notice.pinned ? "置顶" : "普通" }}
                  </UBadge>
                </dd>
              </div>
              <div class="flex items-center justify-between gap-3 border-t border-default/60 pt-3">
                <dt class="flex items-center gap-1.5 text-muted">
                  <UIcon name="i-lucide-clock-3" class="size-3.5 text-dimmed" />
                  发布时间
                </dt>
                <dd class="text-default">{{ notice.publishAt }}</dd>
              </div>
              <div class="flex items-center justify-between gap-3 border-t border-default/60 pt-3">
                <dt class="flex items-center gap-1.5 text-muted">
                  <UIcon name="i-lucide-mail-open" class="size-3.5 text-dimmed" />
                  阅读状态
                </dt>
                <dd>
                  <StatusDot label="已读" tone="done" variant="pill" />
                </dd>
              </div>
            </dl>
          </DataPanel>

          <p
            class="rounded-xl border border-dashed border-default bg-elevated/20 px-4 py-3 text-11 leading-relaxed text-dimmed"
          >
            进入本页后已自动标记为已读，可在公告列表中查看其余未读通知。
          </p>
        </aside>
      </div>
    </template>

    <section v-else class="rounded-2xl border border-dashed border-default bg-elevated/20 p-6">
      <EmptyState
        icon="i-lucide-megaphone"
        title="公告不存在"
        description="该公告可能已下线，返回公告列表查看其他通知"
        action-label="返回公告列表"
        @action="goBack"
      />
    </section>
  </PageShell>
</template>
