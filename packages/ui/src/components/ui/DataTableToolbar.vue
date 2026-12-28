<script setup lang="ts">
/**
 * DataTable 顶部工具栏：标题/描述、自定义工具区、筛选摘要、全屏、设置与导出。
 *
 * <p>仅承载展示与交互，状态仍由 `DataTable` 持有，变更通过事件回传。
 */
import { ref } from "vue";
import UIcon from "@nuxt/ui/components/Icon.vue";
import type {
  DataTableColumn,
  DataTableDensity,
  DataTableExportFormat,
  DataTablePinning,
} from "../../ui";
import { uiConfig } from "../../config";

const props = withDefaults(
  defineProps<{
    title?: string;
    description?: string;
    showSettings?: boolean;
    showRefresh?: boolean;
    refreshing?: boolean;
    showExport?: boolean;
    exportFormat?: DataTableExportFormat;
    exporting?: boolean;
    showFullscreen?: boolean;
    showExpandControls?: boolean;
    hasActiveFilters?: boolean;
    activeFiltersText?: string;
    isFullscreen?: boolean;
    density: DataTableDensity;
    densityOptions: { value: DataTableDensity; label: string }[];
    columns: DataTableColumn[];
    columnVisibility: Record<string, boolean>;
    columnPinning?: DataTablePinning;
    selectedRows: unknown[];
    selectedRowKeys?: string[];
    selectedCount: number;
  }>(),
  {
    title: "",
    description: "",
    showSettings: false,
    showRefresh: false,
    refreshing: false,
    showExport: false,
    exportFormat: "csv",
    exporting: false,
    showFullscreen: false,
    showExpandControls: false,
    hasActiveFilters: false,
    activeFiltersText: "",
    isFullscreen: false,
    columnPinning: () => ({}),
    selectedRowKeys: () => [],
  },
);

const emit = defineEmits<{
  "update:density": [value: DataTableDensity];
  "clear-filters": [];
  "clear-selection": [];
  export: [];
  refresh: [];
  "toggle-fullscreen": [];
  "expand-all": [];
  "collapse-all": [];
  "toggle-column": [key: string, visible: boolean];
  "reorder-columns": [keys: string[]];
  "pin-column": [key: string, pinned: "left" | "right" | undefined];
  reset: [];
}>();

const dragIndex = ref<number | null>(null);
const dragOverIndex = ref<number | null>(null);

function pinStateOf(key: string): "left" | "right" | undefined {
  if (props.columnPinning.left?.includes(key)) return "left";
  if (props.columnPinning.right?.includes(key)) return "right";
  return undefined;
}

function onColumnDragStart(index: number, event?: DragEvent): void {
  dragIndex.value = index;
  if (event?.dataTransfer) {
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", String(index));
  }
}

function onColumnDragOver(index: number): void {
  if (dragIndex.value === null) return;
  dragOverIndex.value = index;
}

function onColumnDrop(index: number): void {
  const from = dragIndex.value;
  dragIndex.value = null;
  dragOverIndex.value = null;
  if (from === null || from === index) return;
  const keys = props.columns.map((column) => column.key);
  const [moved] = keys.splice(from, 1);
  if (moved === undefined) return;
  keys.splice(index, 0, moved);
  emit("reorder-columns", keys);
}

function onColumnDragEnd(): void {
  dragIndex.value = null;
  dragOverIndex.value = null;
}

defineSlots<{
  /** 工具栏右侧自定义操作区。 */
  toolbar?: (props: {
    selectedRows: unknown[];
    selectedRowKeys: string[];
    selectedCount: number;
    clearSelection: () => void;
  }) => unknown;
}>();
</script>

<template>
  <header data-slot="toolbar" class="flex flex-wrap items-end justify-between gap-3 px-5 py-4">
    <div v-if="title || description" class="min-w-0">
      <h3 v-if="title" class="truncate text-sm font-semibold text-highlighted">{{ title }}</h3>
      <p v-if="description" class="mt-0.5 text-xs text-muted">{{ description }}</p>
    </div>
    <div
      v-if="
        $slots.toolbar ||
        showSettings ||
        showRefresh ||
        showExport ||
        showFullscreen ||
        showExpandControls ||
        hasActiveFilters
      "
      class="flex flex-wrap items-center gap-2"
    >
      <slot
        name="toolbar"
        :selected-rows="selectedRows"
        :selected-row-keys="selectedRowKeys"
        :selected-count="selectedCount"
        :clear-selection="() => emit('clear-selection')"
      />

      <span v-if="hasActiveFilters" class="text-xs text-muted">{{ activeFiltersText }}</span>

      <UButton
        v-if="hasActiveFilters"
        icon="i-lucide-filter-x"
        color="neutral"
        variant="ghost"
        size="sm"
        square
        :aria-label="uiConfig.dataTable.clearFilters"
        @click="emit('clear-filters')"
      />

      <UButton
        v-if="showExpandControls"
        icon="i-lucide-chevrons-down"
        color="neutral"
        variant="ghost"
        size="sm"
        square
        data-slot="expand-all"
        :aria-label="uiConfig.dataTable.expandAll"
        :title="uiConfig.dataTable.expandAll"
        @click="emit('expand-all')"
      />

      <UButton
        v-if="showExpandControls"
        icon="i-lucide-chevrons-up"
        color="neutral"
        variant="ghost"
        size="sm"
        square
        data-slot="collapse-all"
        :aria-label="uiConfig.dataTable.collapseAll"
        :title="uiConfig.dataTable.collapseAll"
        @click="emit('collapse-all')"
      />

      <UButton
        v-if="showRefresh"
        icon="i-lucide-refresh-cw"
        color="neutral"
        variant="ghost"
        size="sm"
        square
        data-slot="refresh"
        :loading="refreshing"
        :aria-label="uiConfig.dataTable.refresh"
        :title="uiConfig.dataTable.refresh"
        @click="emit('refresh')"
      />

      <UButton
        v-if="showFullscreen"
        :icon="isFullscreen ? 'i-lucide-minimize' : 'i-lucide-maximize'"
        color="neutral"
        variant="ghost"
        size="sm"
        square
        :aria-label="
          isFullscreen ? uiConfig.dataTable.exitFullscreen : uiConfig.dataTable.fullscreen
        "
        @click="emit('toggle-fullscreen')"
      />

      <UPopover v-if="showSettings" :content="{ align: 'end' }">
        <UButton
          icon="i-lucide-sliders-horizontal"
          color="neutral"
          variant="ghost"
          size="sm"
          square
          :aria-label="uiConfig.dataTable.settings"
        />
        <template #content>
          <div class="w-60 space-y-4 p-3">
            <div>
              <p class="mb-2 text-xs font-medium text-muted">{{ uiConfig.dataTable.density }}</p>
              <div class="grid grid-cols-2 gap-1">
                <UButton
                  v-for="option in densityOptions"
                  :key="option.value"
                  :color="density === option.value ? 'primary' : 'neutral'"
                  :variant="density === option.value ? 'soft' : 'ghost'"
                  size="xs"
                  block
                  @click="emit('update:density', option.value)"
                >
                  {{ option.label }}
                </UButton>
              </div>
            </div>

            <div>
              <p class="mb-2 text-xs font-medium text-muted">{{ uiConfig.dataTable.columns }}</p>
              <div class="max-h-60 space-y-0.5 overflow-auto">
                <div
                  v-for="(column, index) in columns"
                  :key="column.key"
                  draggable="true"
                  data-slot="column-order-item"
                  class="flex items-center gap-1 rounded-sm px-1 py-1 text-sm hover:bg-elevated"
                  :class="
                    dragIndex !== null && dragIndex !== index && dragOverIndex === index
                      ? 'bg-primary/10'
                      : ''
                  "
                  @dragstart="onColumnDragStart(index, $event)"
                  @dragover.prevent="onColumnDragOver(index)"
                  @drop.prevent="onColumnDrop(index)"
                  @dragend="onColumnDragEnd"
                >
                  <span
                    data-slot="column-drag-handle"
                    class="grid size-5 shrink-0 cursor-grab place-items-center text-muted"
                    :title="uiConfig.dataTable.reorderColumn"
                    :aria-label="uiConfig.dataTable.reorderColumn"
                  >
                    <UIcon name="i-lucide-grip-vertical" class="size-3.5" aria-hidden="true" />
                  </span>
                  <label class="flex min-w-0 flex-1 cursor-pointer items-center gap-2">
                    <UCheckbox
                      :model-value="columnVisibility[column.key] !== false"
                      :disabled="column.hideable === false"
                      @update:model-value="
                        (value: unknown) => emit('toggle-column', column.key, Boolean(value))
                      "
                    />
                    <span class="min-w-0 truncate">{{ column.label ?? column.key }}</span>
                  </label>
                  <template v-if="pinStateOf(column.key) === undefined">
                    <UButton
                      size="xs"
                      color="neutral"
                      variant="ghost"
                      square
                      icon="i-lucide-arrow-left-to-line"
                      :aria-label="uiConfig.dataTable.pinLeft"
                      :title="uiConfig.dataTable.pinLeft"
                      @click="emit('pin-column', column.key, 'left')"
                    />
                    <UButton
                      size="xs"
                      color="neutral"
                      variant="ghost"
                      square
                      icon="i-lucide-arrow-right-to-line"
                      :aria-label="uiConfig.dataTable.pinRight"
                      :title="uiConfig.dataTable.pinRight"
                      @click="emit('pin-column', column.key, 'right')"
                    />
                  </template>
                  <UButton
                    v-else
                    size="xs"
                    color="neutral"
                    variant="ghost"
                    square
                    icon="i-lucide-pin-off"
                    :aria-label="uiConfig.dataTable.unpinColumn"
                    :title="uiConfig.dataTable.unpinColumn"
                    @click="emit('pin-column', column.key, undefined)"
                  />
                </div>
              </div>
            </div>

            <UButton
              block
              color="neutral"
              variant="ghost"
              size="sm"
              icon="i-lucide-rotate-ccw"
              data-slot="reset-settings"
              @click="emit('reset')"
            >
              {{ uiConfig.dataTable.resetSettings }}
            </UButton>

            <UButton
              v-if="showExport"
              block
              color="neutral"
              variant="soft"
              size="sm"
              icon="i-lucide-download"
              :loading="exporting"
              @click="emit('export')"
            >
              {{
                exportFormat === "xlsx"
                  ? uiConfig.dataTable.exportXlsx
                  : uiConfig.dataTable.exportCsv
              }}
            </UButton>
          </div>
        </template>
      </UPopover>

      <UButton
        v-if="showExport && !showSettings"
        icon="i-lucide-download"
        color="neutral"
        variant="ghost"
        size="sm"
        square
        :loading="exporting"
        :aria-label="
          exportFormat === 'xlsx' ? uiConfig.dataTable.exportXlsx : uiConfig.dataTable.exportCsv
        "
        :title="
          exportFormat === 'xlsx' ? uiConfig.dataTable.exportXlsx : uiConfig.dataTable.exportCsv
        "
        @click="emit('export')"
      />
    </div>
  </header>
</template>
