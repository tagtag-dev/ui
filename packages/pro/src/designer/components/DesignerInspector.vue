<script setup lang="ts">
import { computed, ref } from "vue";
import UIcon from "@nuxt/ui/components/Icon.vue";
import UButton from "@nuxt/ui/components/Button.vue";
import type { FormFieldSchema } from "@tagjs/ui/form";
import { CONTAINER_META } from "../containerMeta";
import type { DesignField, WidgetValueType } from "../types";
import DesignerContainerSection from "./DesignerContainerSection.vue";
import DesignerFieldSection from "./DesignerFieldSection.vue";
import DesignerLogicPanel from "./DesignerLogicPanel.vue";
import DesignerPageSettings from "./DesignerPageSettings.vue";
import DesignerRulesPanel from "./DesignerRulesPanel.vue";

const props = defineProps<{
  field: DesignField | null;
  fields: FormFieldSchema[];
  title?: string;
  fieldCount?: number;
  containerCount?: number;
  showGuides?: boolean;
  valueType?: WidgetValueType;
  propFields?: FormFieldSchema[];
  siblings?: DesignField[];
  parent?: DesignField | null;
}>();

const emit = defineEmits<{
  update: [patch: Partial<Omit<DesignField, "key">>, tag?: string];
  remove: [];
  duplicate: [];
  shift: [delta: number];
  select: [key: string];
  "update-page": [title: string];
  "update-guides": [value: boolean];
}>();

function emitPatch(patch: Partial<Omit<DesignField, "key">>, tag: string): void {
  emit("update", patch, props.field ? `${props.field.key}:${tag}` : tag);
}

type TabKey = "basic" | "rules" | "logic";
const activeTab = ref<TabKey>("basic");

const allTabs: Array<{ key: TabKey; label: string; icon: string }> = [
  { key: "basic", label: "基础", icon: "i-lucide-sliders-horizontal" },
  { key: "rules", label: "校验", icon: "i-lucide-shield-check" },
  { key: "logic", label: "逻辑", icon: "i-lucide-git-branch" },
];

const tabs = computed(() => (isContainer.value ? allTabs.slice(0, 1) : allTabs));
const currentTab = computed<TabKey>(() =>
  tabs.value.some((tab) => tab.key === activeTab.value) ? activeTab.value : "basic",
);

const typeIcon = computed(() => {
  switch (props.valueType) {
    case "text":
      return "i-lucide-text-cursor-input";
    case "number":
      return "i-lucide-hash";
    case "choice":
      return "i-lucide-list-checks";
    case "date":
      return "i-lucide-calendar";
    case "boolean":
      return "i-lucide-toggle-right";
    case "collection":
      return "i-lucide-layers";
    default:
      return "i-lucide-square-pen";
  }
});

const isContainer = computed(() => Boolean(props.field?.container));

const containerMeta = computed(() =>
  props.field?.container ? CONTAINER_META[props.field.container] : null,
);

const activeConditionCount = computed(() => {
  const field = props.field;
  if (!field) return 0;
  let count = 0;
  if (field.visible && typeof field.visible === "object") count += 1;
  if (field.disabled && typeof field.disabled === "object") count += 1;
  return count;
});
</script>

<template>
  <DesignerPageSettings
    v-if="!field"
    :title="title"
    :field-count="fieldCount"
    :container-count="containerCount"
    :show-guides="showGuides"
    @update-page="emit('update-page', $event)"
    @update-guides="emit('update-guides', $event)"
  />

  <div v-else class="flex h-full flex-col">
    <div class="flex items-start gap-2.5">
      <span
        class="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary ring-1 ring-primary/15"
      >
        <UIcon :name="containerMeta?.icon ?? typeIcon" class="size-4" />
      </span>
      <div class="min-w-0 flex-1">
        <p class="truncate text-sm font-semibold text-highlighted">
          {{ field.label || field.name || "未命名字段" }}
        </p>
        <p class="truncate font-mono text-10 text-dimmed">{{ field.key }}</p>
      </div>
      <span
        v-if="isContainer"
        class="rounded-md bg-primary/10 px-1.5 py-0.5 text-10 font-medium text-primary"
      >
        {{ containerMeta?.label }}
      </span>
      <span
        v-else-if="field.required"
        class="rounded-md bg-error/10 px-1.5 py-0.5 text-10 font-medium text-error"
      >
        必填
      </span>
    </div>

    <div class="mt-3 flex rounded-lg bg-elevated/70 p-0.5">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        type="button"
        class="flex flex-1 items-center justify-center gap-1 rounded-md px-1.5 py-1 text-11 font-medium transition"
        :class="
          currentTab === tab.key
            ? 'bg-default text-highlighted shadow-xs'
            : 'text-muted hover:text-highlighted'
        "
        :aria-pressed="currentTab === tab.key"
        @click="activeTab = tab.key"
      >
        <UIcon :name="tab.icon" class="size-3.5" />
        {{ tab.label }}
        <span
          v-if="tab.key === 'logic' && activeConditionCount > 0"
          class="flex size-3.5 items-center justify-center rounded-full bg-primary/10 text-10 font-semibold text-primary"
        >
          {{ activeConditionCount }}
        </span>
      </button>
    </div>

    <div class="mt-4 min-h-0 flex-1 space-y-5 overflow-y-auto pr-0.5">
      <template v-if="currentTab === 'basic'">
        <DesignerContainerSection v-if="isContainer" :field="field" @patch="emitPatch" />

        <DesignerFieldSection
          v-else
          :field="field"
          :fields="fields"
          :value-type="valueType"
          :prop-fields="propFields"
          :parent="parent"
          @patch="emitPatch"
          @select="emit('select', $event)"
        />
      </template>

      <template v-else-if="currentTab === 'rules'">
        <DesignerRulesPanel :field="field" :value-type="valueType" @patch="emitPatch" />
      </template>

      <template v-else>
        <DesignerLogicPanel :field="field" :siblings="siblings ?? []" @patch="emitPatch" />
      </template>
    </div>

    <div class="mt-3 grid grid-cols-4 gap-1 border-t border-default/70 pt-3">
      <UButton
        icon="i-lucide-arrow-up"
        color="neutral"
        variant="soft"
        size="xs"
        aria-label="上移"
        block
        @click="emit('shift', -1)"
      />
      <UButton
        icon="i-lucide-arrow-down"
        color="neutral"
        variant="soft"
        size="xs"
        aria-label="下移"
        block
        @click="emit('shift', 1)"
      />
      <UButton
        icon="i-lucide-copy"
        color="neutral"
        variant="soft"
        size="xs"
        aria-label="复制"
        block
        @click="emit('duplicate')"
      />
      <UButton
        icon="i-lucide-trash-2"
        color="error"
        variant="soft"
        size="xs"
        aria-label="删除"
        block
        @click="emit('remove')"
      />
    </div>
  </div>
</template>
