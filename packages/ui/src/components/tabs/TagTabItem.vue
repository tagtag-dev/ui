<script setup lang="ts">
/** 单个页面标签：激活态、图标、关闭按钮、拖拽态与右键菜单。 */
import type { ContextMenuItem } from "@nuxt/ui";
import type { TagTab } from "@tagjs/core";
import { computed } from "vue";
import { uiConfig } from "../../config";

const props = defineProps<{
  tab: TagTab;
  inline: boolean;
  active: boolean;
  affix: boolean;
  dragging: boolean;
  dropTarget: boolean;
  items: ContextMenuItem[][];
}>();

const closeLabel = computed(() => uiConfig.tabs.closeTab.replace("{title}", props.tab.title));

const emit = defineEmits<{
  select: [];
  close: [];
  move: [offset: number];
  dragstart: [event: DragEvent];
  dragover: [event: DragEvent];
  drop: [event: DragEvent];
  dragend: [];
}>();

/** Alt + 左右方向键：键盘用户无需拖拽即可调整标签顺序。 */
function onKeydown(event: KeyboardEvent): void {
  if (props.affix || !event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  emit("move", event.key === "ArrowLeft" ? -1 : 1);
}
</script>

<template>
  <div
    class="group relative flex shrink-0 cursor-pointer items-center text-xs"
    :class="[
      inline
        ? [
            'h-8 rounded-md',
            active
              ? 'bg-primary/[0.12] font-medium text-primary'
              : 'text-muted hover:bg-elevated/70 hover:text-default',
          ]
        : [
            'h-7 rounded-md border transition-[background-color,border-color,color,box-shadow] duration-150',
            active
              ? 'border-primary/30 bg-primary/10 font-medium text-primary shadow-xs'
              : 'border-transparent text-muted hover:bg-elevated hover:text-default',
          ],
      dragging ? 'opacity-40' : '',
      dropTarget ? 'ring-2 ring-primary/50 ring-inset' : '',
    ]"
    :draggable="!affix"
    :title="tab.title"
    @mousedown.middle.prevent="emit('close')"
    @dragstart="emit('dragstart', $event)"
    @dragover="emit('dragover', $event)"
    @drop="emit('drop', $event)"
    @dragend="emit('dragend')"
  >
    <UContextMenu :items="items">
      <div class="flex h-full items-center">
        <button
          type="button"
          class="flex h-full items-center gap-1.5 rounded-md px-2 focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary"
          :data-tab-path="tab.path"
          :aria-current="active ? 'page' : undefined"
          :aria-keyshortcuts="affix ? undefined : 'Alt+ArrowLeft Alt+ArrowRight'"
          @click="emit('select')"
          @keydown="onKeydown"
        >
          <span
            v-if="!inline"
            class="size-1.5 shrink-0 rounded-full transition-colors duration-150"
            :class="active ? 'bg-primary' : 'bg-transparent group-hover:bg-accented'"
          />
          <UIcon v-if="tab.icon" :name="tab.icon" class="size-3.5 shrink-0" />
          <span class="max-w-40 truncate">{{ tab.title }}</span>
        </button>

        <button
          v-if="!affix"
          type="button"
          class="relative me-1 ms-0.5 grid size-4 shrink-0 place-items-center rounded-full transition-[background-color,color,opacity] duration-150 after:absolute after:-inset-1 after:content-[''] hover:bg-accented hover:text-error focus-visible:opacity-100 focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-primary"
          :class="active ? 'opacity-90 hover:opacity-100' : 'opacity-0 group-hover:opacity-70'"
          :aria-label="closeLabel"
          @click.stop="emit('close')"
        >
          <UIcon name="i-lucide-x" class="size-3" />
        </button>
        <span v-else class="me-2 w-1" />
      </div>
    </UContextMenu>
  </div>
</template>
