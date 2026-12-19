<script setup lang="ts">
import { computed } from "vue";
import UButton from "@nuxt/ui/components/Button.vue";
import UInput from "@nuxt/ui/components/Input.vue";
import { CONTAINER_META } from "../containerMeta";
import { FORM_GRID_COLUMNS, type DesignField } from "../types";
import DesignerSpanPicker from "./DesignerSpanPicker.vue";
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

const currentSpan = computed(() => {
  const span = props.field.span;
  if (typeof span === "number" && Number.isFinite(span)) {
    return Math.min(Math.max(Math.round(span), 1), FORM_GRID_COLUMNS);
  }
  return FORM_GRID_COLUMNS;
});

function setSpan(span: number): void {
  emit("patch", { span }, "span");
}

function setCollapsed(value: boolean): void {
  emit("patch", { collapsed: value }, "container:collapsed");
}
</script>

<template>
  <section class="space-y-3.5">
    <div class="flex items-center justify-between">
      <p class="text-[10px] font-semibold tracking-[0.1em] text-dimmed uppercase">容器设置</p>
      <span class="text-[10px] text-dimmed">{{ field.children?.length ?? 0 }} 个子项</span>
    </div>

    <p class="rounded-lg bg-elevated/50 px-2.5 py-2 text-[11px] leading-5 text-muted">
      {{ containerMeta?.description }}
    </p>

    <label class="block space-y-1">
      <span class="text-[11px] font-medium text-muted">容器标题</span>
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
      <span class="text-[11px] font-medium text-muted">说明</span>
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

    <div>
      <span class="text-[11px] font-medium text-muted">容器宽度</span>
      <span class="ml-1 text-[10px] text-dimmed">共 24 栅格</span>
      <DesignerSpanPicker
        :model-value="currentSpan"
        group-label="容器宽度栅格"
        @update:model-value="setSpan"
      />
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
