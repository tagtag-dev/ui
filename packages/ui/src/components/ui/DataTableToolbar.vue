<script setup lang="ts">
/**
 * DataTable 顶部工具栏：标题/描述、自定义工具区、筛选摘要、全屏、设置与导出。
 *
 * <p>仅承载展示与交互，状态仍由 `DataTable` 持有，变更通过事件回传。
 */
import type { DataTableColumn, DataTableDensity, DataTableExportFormat } from "../../ui";
import { uiConfig } from "../../config";

withDefaults(
  defineProps<{
    title?: string;
    description?: string;
    showSettings?: boolean;
    showExport?: boolean;
    exportFormat?: DataTableExportFormat;
    showFullscreen?: boolean;
    hasActiveFilters?: boolean;
    activeFiltersText?: string;
    isFullscreen?: boolean;
    density: DataTableDensity;
    densityOptions: { value: DataTableDensity; label: string }[];
    columns: DataTableColumn[];
    columnVisibility: Record<string, boolean>;
    selectedRows: unknown[];
    selectedCount: number;
  }>(),
  {
    title: "",
    description: "",
    showSettings: false,
    showExport: false,
    exportFormat: "csv",
    showFullscreen: false,
    hasActiveFilters: false,
    activeFiltersText: "",
    isFullscreen: false,
  },
);

const emit = defineEmits<{
  "update:density": [value: DataTableDensity];
  "clear-filters": [];
  "clear-selection": [];
  export: [];
  "toggle-fullscreen": [];
  "toggle-column": [key: string, visible: boolean];
}>();

defineSlots<{
  /** 工具栏右侧自定义操作区。 */
  toolbar?: (props: {
    selectedRows: unknown[];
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
      v-if="$slots.toolbar || showSettings || showExport || showFullscreen || hasActiveFilters"
      class="flex flex-wrap items-center gap-2"
    >
      <slot
        name="toolbar"
        :selected-rows="selectedRows"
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
                <label
                  v-for="column in columns"
                  :key="column.key"
                  class="flex cursor-pointer items-center gap-2 rounded px-1 py-1 text-sm hover:bg-elevated"
                >
                  <UCheckbox
                    :model-value="columnVisibility[column.key] !== false"
                    :disabled="column.hideable === false"
                    @update:model-value="
                      (value: unknown) => emit('toggle-column', column.key, Boolean(value))
                    "
                  />
                  <span class="min-w-0 truncate">{{ column.label ?? column.key }}</span>
                </label>
              </div>
            </div>

            <UButton
              v-if="showExport"
              block
              color="neutral"
              variant="soft"
              size="sm"
              icon="i-lucide-download"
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
