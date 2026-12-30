<script setup lang="ts">
import { computed, reactive, watch } from "vue";
import UIcon from "@nuxt/ui/components/Icon.vue";
import type { FormFieldSchema } from "@tagjs/ui/form";
import { SchemaForm } from "@tagjs/ui/form";
import { FORM_GRID_COLUMNS, type DesignField, type WidgetValueType } from "../types";
import { normalizeSpanValue, spanFractionLabel } from "../grid";
import DesignerOptionsEditor from "./DesignerOptionsEditor.vue";

const props = defineProps<{
  field: DesignField;
  fields: FormFieldSchema[];
  valueType?: WidgetValueType;
  propFields?: FormFieldSchema[];
  parent?: DesignField | null;
}>();

const emit = defineEmits<{
  patch: [patch: Partial<Omit<DesignField, "key">>, tag: string];
  select: [key: string];
}>();

function defaultValue(item: FormFieldSchema): unknown {
  if (item.widget === "switch" || item.widget === "checkbox") return false;
  if (item.widget === "number") return null;
  if (item.widget === "select") return item.options?.[0]?.value ?? "";
  return "";
}

const state = reactive<Record<string, unknown>>({});

function sync(): void {
  for (const key of Object.keys(state)) delete state[key];
  const record = props.field as unknown as Record<string, unknown>;
  for (const item of props.fields) {
    state[item.name] = record[item.name] ?? defaultValue(item);
  }
}

watch(() => [props.field.key, props.fields] as const, sync, { immediate: true, deep: true });

function onChange(name: string, value: unknown): void {
  emit("patch", { [name]: value } as Partial<Omit<DesignField, "key">>, `base:${name}`);
}

const extraFields = computed<FormFieldSchema[]>(() => props.propFields ?? []);
const extraState = reactive<Record<string, unknown>>({});

function syncExtra(): void {
  for (const key of Object.keys(extraState)) delete extraState[key];
  const record = props.field.props ?? {};
  for (const item of extraFields.value) {
    extraState[item.name] = record[item.name] ?? defaultValue(item);
  }
}

watch(() => [props.field.key, props.field.props, extraFields.value] as const, syncExtra, {
  immediate: true,
  deep: true,
});

function onExtraChange(): void {
  const next = { ...props.field.props };
  for (const item of extraFields.value) {
    const value = extraState[item.name];
    if (value === "" || value === null || value === undefined) delete next[item.name];
    else next[item.name] = value;
  }
  emit("patch", { props: Object.keys(next).length > 0 ? next : undefined }, "props");
}

const baseFields = computed<FormFieldSchema[]>(() =>
  props.fields.filter((item) => item.name !== "span"),
);

const parentLabel = computed(() => {
  if (!props.parent) return "顶层";
  return props.parent.label || props.parent.name || "未命名容器";
});

const parentTabs = computed(() =>
  props.parent?.container === "tabs" ? (props.parent.tabs ?? []) : [],
);

const currentTabLabel = computed(() => {
  const field = props.field;
  if (!field?.tab) return "";
  return parentTabs.value.find((tab) => tab.key === field.tab)?.label ?? field.tab;
});

const currentSpan = computed(() => normalizeSpanValue(props.field.span));
const spanFraction = computed(() => spanFractionLabel(currentSpan.value));
const spanRatio = computed(() => Math.round((currentSpan.value / FORM_GRID_COLUMNS) * 100));

function setTab(key: string): void {
  emit("patch", { tab: key }, "tab");
}

function selectParent(): void {
  if (props.parent) emit("select", props.parent.key);
}
</script>

<template>
  <section class="space-y-3">
    <div class="flex flex-wrap items-center gap-1.5 text-11 text-muted">
      <UIcon name="i-lucide-corner-down-right" class="size-3.5 text-dimmed" />
      位于
      <button
        v-if="parent"
        type="button"
        class="rounded-sm font-medium text-primary hover:underline"
        @click="selectParent"
      >
        {{ parentLabel }}
      </button>
      <span v-else class="font-medium text-highlighted">{{ parentLabel }}</span>
      <span v-if="currentTabLabel" class="text-dimmed">/ {{ currentTabLabel }}</span>
    </div>

    <div v-if="parentTabs.length > 0">
      <span class="text-11 font-medium text-muted">所属标签页</span>
      <div class="mt-1.5 flex flex-wrap gap-1">
        <button
          v-for="tab in parentTabs"
          :key="tab.key"
          type="button"
          class="rounded-md border px-2 py-1 text-11 font-medium transition-colors"
          :class="
            (field.tab ?? parentTabs[0]?.key) === tab.key
              ? 'border-primary/40 bg-primary/10 text-primary'
              : 'border-default bg-default text-muted hover:border-primary/30 hover:text-highlighted'
          "
          :aria-pressed="(field.tab ?? parentTabs[0]?.key) === tab.key"
          @click="setTab(tab.key)"
        >
          {{ tab.label }}
        </button>
      </div>
    </div>

    <div class="rounded-xl border border-default/70 bg-elevated/30 px-2.5 py-2">
      <div class="flex items-center justify-between gap-2">
        <span class="text-11 font-medium text-muted">字段宽度</span>
        <span class="font-mono text-11 font-medium text-highlighted">
          {{ currentSpan }}/{{ FORM_GRID_COLUMNS }}
          <span class="ml-1 font-sans font-normal text-muted"
            >· {{ spanFraction }} · {{ spanRatio }}%</span
          >
        </span>
      </div>
      <p class="mt-1.5 flex items-start gap-1 text-10 leading-4 text-dimmed">
        <UIcon name="i-lucide-move-horizontal" class="mt-0.5 size-3 shrink-0" />
        <span>拖拽字段右缘调整（双击还原整行），手柄聚焦可用 ←/→ 微调，Esc 取消。</span>
      </p>
    </div>
  </section>

  <section>
    <p class="mb-2 text-10 font-semibold tracking-[0.1em] text-dimmed uppercase">基础属性</p>
    <SchemaForm :state="state" :fields="baseFields" :show-footer="false" @change="onChange" />
  </section>

  <DesignerOptionsEditor
    v-if="valueType === 'choice'"
    :field="field"
    @patch="(patch, tag) => emit('patch', patch, tag)"
  />

  <section v-if="extraFields.length > 0">
    <p class="mb-2 text-10 font-semibold tracking-[0.1em] text-dimmed uppercase">控件属性</p>
    <SchemaForm
      :state="extraState"
      :fields="extraFields"
      :show-footer="false"
      @change="onExtraChange"
    />
  </section>
</template>
