<script setup lang="ts">
/** 图标选择器：按主题分组浏览 Lucide 图标，支持搜索与自定义图标名。 */
import { computed, ref, watch } from "vue";

interface IconEntry {
  icon: string;
  label: string;
}

interface IconGroup {
  label: string;
  icons: IconEntry[];
}

const model = defineModel<string>({ default: "" });

const groups: IconGroup[] = [
  {
    label: "常用",
    icons: [
      { icon: "i-lucide-layout-dashboard", label: "工作台" },
      { icon: "i-lucide-users", label: "用户" },
      { icon: "i-lucide-shield", label: "权限" },
      { icon: "i-lucide-network", label: "组织" },
      { icon: "i-lucide-list-tree", label: "菜单" },
      { icon: "i-lucide-settings-2", label: "设置" },
      { icon: "i-lucide-bell", label: "通知" },
      { icon: "i-lucide-search", label: "搜索" },
    ],
  },
  {
    label: "导航与布局",
    icons: [
      { icon: "i-lucide-layout-grid", label: "网格" },
      { icon: "i-lucide-layout-list", label: "列表布局" },
      { icon: "i-lucide-panel-left", label: "侧栏" },
      { icon: "i-lucide-panel-top", label: "顶栏" },
      { icon: "i-lucide-menu", label: "菜单" },
      { icon: "i-lucide-compass", label: "导航" },
      { icon: "i-lucide-route", label: "路由" },
      { icon: "i-lucide-map", label: "地图" },
      { icon: "i-lucide-house", label: "首页" },
      { icon: "i-lucide-arrow-up-right", label: "外链" },
    ],
  },
  {
    label: "数据与图表",
    icons: [
      { icon: "i-lucide-chart-column", label: "柱状图" },
      { icon: "i-lucide-chart-line", label: "折线图" },
      { icon: "i-lucide-chart-pie", label: "饼图" },
      { icon: "i-lucide-database", label: "数据库" },
      { icon: "i-lucide-table-2", label: "表格" },
      { icon: "i-lucide-layers", label: "图层" },
      { icon: "i-lucide-file-spreadsheet", label: "电子表格" },
      { icon: "i-lucide-activity", label: "监控" },
      { icon: "i-lucide-gauge", label: "仪表盘" },
      { icon: "i-lucide-trending-up", label: "趋势" },
    ],
  },
  {
    label: "用户与权限",
    icons: [
      { icon: "i-lucide-user-round", label: "用户" },
      { icon: "i-lucide-user-cog", label: "用户配置" },
      { icon: "i-lucide-users-round", label: "成员" },
      { icon: "i-lucide-contact-round", label: "联系人" },
      { icon: "i-lucide-key-round", label: "密钥" },
      { icon: "i-lucide-lock", label: "锁" },
      { icon: "i-lucide-shield-check", label: "安全" },
      { icon: "i-lucide-fingerprint", label: "身份" },
      { icon: "i-lucide-badge-check", label: "认证" },
      { icon: "i-lucide-user-check", label: "审批人" },
    ],
  },
  {
    label: "内容与文件",
    icons: [
      { icon: "i-lucide-file-text", label: "文档" },
      { icon: "i-lucide-folder", label: "文件夹" },
      { icon: "i-lucide-folder-open", label: "打开文件夹" },
      { icon: "i-lucide-clipboard-list", label: "清单" },
      { icon: "i-lucide-book-open", label: "知识库" },
      { icon: "i-lucide-image", label: "图片" },
      { icon: "i-lucide-paperclip", label: "附件" },
      { icon: "i-lucide-archive", label: "归档" },
      { icon: "i-lucide-inbox", label: "收件箱" },
      { icon: "i-lucide-megaphone", label: "公告" },
    ],
  },
  {
    label: "系统与工具",
    icons: [
      { icon: "i-lucide-settings", label: "系统设置" },
      { icon: "i-lucide-sliders-horizontal", label: "参数" },
      { icon: "i-lucide-wrench", label: "工具" },
      { icon: "i-lucide-terminal", label: "终端" },
      { icon: "i-lucide-code-2", label: "代码" },
      { icon: "i-lucide-bug", label: "调试" },
      { icon: "i-lucide-clock-3", label: "时间" },
      { icon: "i-lucide-calendar-days", label: "日历" },
      { icon: "i-lucide-history", label: "历史" },
      { icon: "i-lucide-refresh-cw", label: "刷新" },
    ],
  },
];

const open = ref(false);
const keyword = ref("");
const custom = ref("");

function normalize(icon?: string | null): string {
  if (!icon) return "";
  return icon.startsWith("i-lucide-") ? icon.slice("i-lucide-".length) : icon.replace(/^i-/, "");
}

function toIcon(icon: string): string {
  return `i-lucide-${normalize(icon)}`;
}

const currentName = computed(() => normalize(model.value));
const currentIcon = computed(() =>
  currentName.value ? toIcon(currentName.value) : "i-lucide-circle-dashed",
);

const filteredGroups = computed<IconGroup[]>(() => {
  const term = keyword.value.trim().toLowerCase();
  if (!term) return groups;
  return groups
    .map((group) => ({
      ...group,
      icons: group.icons.filter(
        (item) => item.icon.includes(term) || item.label.toLowerCase().includes(term),
      ),
    }))
    .filter((group) => group.icons.length > 0);
});

const totalMatched = computed(() =>
  filteredGroups.value.reduce((total, group) => total + group.icons.length, 0),
);

watch(open, (value) => {
  if (!value) return;
  keyword.value = "";
  custom.value = currentName.value;
});

function select(icon: string): void {
  model.value = toIcon(icon);
  open.value = false;
}

function applyCustom(): void {
  const name = normalize(custom.value.trim());
  if (!name) return;
  model.value = toIcon(name);
  open.value = false;
}

function clear(): void {
  model.value = "";
  open.value = false;
}
</script>

<template>
  <UPopover v-model:open="open" :content="{ align: 'start', side: 'bottom', sideOffset: 6 }">
    <button
      type="button"
      class="flex w-full items-center gap-2.5 rounded-lg border border-default bg-default px-2.5 py-2 text-left transition-colors hover:border-primary/40 hover:bg-elevated/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
      :aria-label="currentName ? `选择图标，当前 ${currentName}` : '选择图标'"
    >
      <span
        class="accent-tile grid size-8 shrink-0 place-items-center rounded-lg"
        :style="{ '--accent-h': 243 }"
      >
        <UIcon :name="currentIcon" class="size-4" />
      </span>
      <span class="min-w-0 flex-1">
        <span
          class="block truncate text-sm"
          :class="currentName ? 'text-highlighted' : 'text-dimmed'"
        >
          {{ currentName || "选择图标" }}
        </span>
        <span class="block text-11 text-dimmed">
          {{ currentName ? "点击更换图标" : "从图标库中选择" }}
        </span>
      </span>
      <UIcon name="i-lucide-chevron-down" class="size-4 shrink-0 text-dimmed" />
    </button>

    <template #content>
      <div class="w-80 max-w-[calc(100vw-2rem)]">
        <div class="border-b border-default/70 p-2.5">
          <UInput
            v-model="keyword"
            icon="i-lucide-search"
            size="sm"
            placeholder="搜索图标名称，如 user、chart"
            class="w-full"
            autofocus
          />
        </div>

        <div class="max-h-72 overflow-y-auto p-2">
          <div v-if="totalMatched" class="space-y-3">
            <section v-for="group in filteredGroups" :key="group.label">
              <p class="px-1 pb-1.5 text-10 font-semibold uppercase tracking-[0.16em] text-dimmed">
                {{ group.label }}
              </p>
              <div class="grid grid-cols-8 gap-1">
                <button
                  v-for="item in group.icons"
                  :key="item.icon"
                  type="button"
                  class="group grid aspect-square place-items-center rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                  :class="
                    normalize(item.icon) === currentName
                      ? 'border-primary/50 bg-primary/10 text-primary'
                      : 'border-transparent text-muted hover:border-default hover:bg-elevated/60 hover:text-highlighted'
                  "
                  :title="`${item.label} · ${normalize(item.icon)}`"
                  :aria-label="item.label"
                  :aria-pressed="normalize(item.icon) === currentName"
                  @click="select(item.icon)"
                >
                  <UIcon :name="item.icon" class="size-4" />
                </button>
              </div>
            </section>
          </div>
          <div v-else class="px-2 py-8 text-center text-xs text-dimmed">
            没有匹配的图标，可在下方自定义图标名
          </div>
        </div>

        <div class="border-t border-default/70 p-2.5">
          <div class="flex items-center gap-2">
            <UInput
              v-model="custom"
              size="sm"
              placeholder="i-lucide-custom-icon"
              class="min-w-0 flex-1"
              @keydown.enter.prevent="applyCustom"
            />
            <UButton size="sm" color="neutral" variant="soft" label="应用" @click="applyCustom" />
            <UButton
              size="sm"
              color="neutral"
              variant="ghost"
              icon="i-lucide-eraser"
              aria-label="清除图标"
              @click="clear"
            />
          </div>
        </div>
      </div>
    </template>
  </UPopover>
</template>
