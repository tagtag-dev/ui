<script setup lang="ts">
import { computed } from "vue";
import UButton from "@nuxt/ui/components/Button.vue";
import UInput from "@nuxt/ui/components/Input.vue";
import UIcon from "@nuxt/ui/components/Icon.vue";
import { CONTAINER_META } from "../containerMeta";
import { FORM_GRID_COLUMNS, type DesignField } from "../types";
import { normalizeSpanValue, spanFractionLabel } from "../grid";
import DesignerTabsEditor from "./DesignerTabsEditor.vue";

const props = defineProps<{
  field: DesignField;
}>();

const emit = defineEmits<{
  patch: [patch: Partial<Omit<DesignField, "key">>, tag: string];
}>();

const containerMeta = computed(() =>
  props.field.container ? CONTAINER_META[props.field.container] : null,
);

const currentSpan = computed(() => normalizeSpanValue(props.field.span));
const spanFraction = computed(() => spanFractionLabel(currentSpan.value));
const spanRatio = computed(() => Math.round((currentSpan.value / FORM_GRID_COLUMNS) * 100));

function setCollapsed(value: boolean): void {
  emit("patch", { collapsed: value }, "container:collapsed");
}
</script>

<template>
  <section class="space-y-3.5">
    <div class="flex items-center justify-between">
      <p class="text-10 font-semibold tracking-[0.1em] text-dimmed uppercase">容器设置</p>
      <span class="text-10 text-dimmed">{{ field.children?.length ?? 0 }} 个子项</span>
    </div>

    <p class="rounded-lg bg-elevated/50 px-2.5 py-2 text-11 leading-5 text-muted">
      {{ containerMeta?.description }}
    </p>

    <label class="block space-y-1">
      <span class="text-11 font-medium text-muted">容器标题</span>
      <UInput
        :model-value="field.label ?? ''"
        size="xs"
        placeholder="例如 基本信息"
        @update:model-value="
          (value: string | number) =>
            emit('patch', { label: String(value ?? '') }, 'container:label')
        "
      />
    </label>

    <label class="block space-y-1">
      <span class="text-11 font-medium text-muted">说明</span>
      <UInput
        :model-value="field.description ?? ''"
        size="xs"
        placeholder="显示在容器标题下方"
        @update:model-value="
          (value: string | number) =>
            emit('patch', { description: String(value ?? '') }, 'container:description')
        "
      />
    </label>

    <div class="rounded-xl border border-default/70 bg-elevated/30 px-2.5 py-2">
      <div class="flex items-center justify-between gap-2">
        <span class="text-11 font-medium text-muted">容器宽度</span>
        <span class="font-mono text-11 font-medium text-highlighted">
          {{ currentSpan }}/{{ FORM_GRID_COLUMNS }}
          <span class="ml-1 font-sans font-normal text-muted"
            >· {{ spanFraction }} · {{ spanRatio }}%</span
          >
        </span>
      </div>
      <p class="mt-1.5 flex items-start gap-1 text-10 leading-4 text-dimmed">
        <UIcon name="i-lucide-move-horizontal" class="mt-0.5 size-3 shrink-0" />
        <span>拖拽容器右缘调整（双击还原整行），手柄聚焦可用 ←/→ 微调，Esc 取消。</span>
      </p>
    </div>

    <UButton
      v-if="field.container === 'collapse'"
      :icon="field.collapsed ? 'i-lucide-toggle-right' : 'i-lucide-toggle-left'"
      :label="field.collapsed ? '默认收起' : '默认展开'"
      :color="field.collapsed ? 'primary' : 'neutral'"
      variant="soft"
      size="xs"
      block
      @click="setCollapsed(!field.collapsed)"
    />

    <DesignerTabsEditor
      v-if="field.container === 'tabs'"
      :field="field"
      @patch="(patch, tag) => emit('patch', patch, tag)"
    />
  </section>
</template>
