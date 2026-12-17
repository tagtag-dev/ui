<script setup lang="ts">
import { computed, reactive, ref, watch } from "vue";
import UIcon from "@nuxt/ui/components/Icon.vue";
import UButton from "@nuxt/ui/components/Button.vue";
import UInput from "@nuxt/ui/components/Input.vue";
import USwitch from "@nuxt/ui/components/Switch.vue";
import type { FormFieldSchema } from "@tagjs/ui/form";
import { SchemaForm } from "@tagjs/ui/form";
import {
  FORM_GRID_COLUMNS,
  type DesignField,
  type SchemaRule,
  type WidgetValueType,
} from "../types";
import { fromRuleDraft, ruleFieldsFor, toRuleDraft, type RuleDraft } from "../inspector";
import DesignerCondition from "./DesignerCondition.vue";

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

const state = reactive<Record<string, unknown>>({});

function defaultValue(item: FormFieldSchema): unknown {
  if (item.widget === "switch" || item.widget === "checkbox") return false;
  if (item.widget === "number") return null;
  if (item.widget === "select") return item.options?.[0]?.value ?? "";
  return "";
}

function sync(): void {
  for (const key of Object.keys(state)) delete state[key];
  if (!props.field) return;
  const record = props.field as unknown as Record<string, unknown>;
  for (const item of props.fields) {
    state[item.name] = record[item.name] ?? defaultValue(item);
  }
}

watch(() => [props.field?.key, props.fields] as const, sync, { immediate: true, deep: true });

function emitPatch(patch: Partial<Omit<DesignField, "key">>, tag: string): void {
  emit("update", patch, props.field ? `${props.field.key}:${tag}` : tag);
}

function onChange(name: string, value: unknown): void {
  emitPatch({ [name]: value } as Partial<Omit<DesignField, "key">>, `base:${name}`);
}

/** 选项编辑态：始终是字符串，写回时尽量保留原值类型。 */
interface OptionDraft {
  label: string;
  value: string;
}

const options = ref<OptionDraft[]>([]);

function coerceValue(raw: string, previous: unknown): string | number | boolean {
  if (typeof previous === "number" && raw.trim() !== "" && Number.isFinite(Number(raw))) {
    return Number(raw);
  }
  if (typeof previous === "boolean") return raw === "true";
  return raw;
}

function syncOptions(): void {
  options.value = (props.field?.options ?? []).map((option) => ({
    label: String(option.label ?? ""),
    value: option.value == null ? "" : String(option.value),
  }));
}

watch(() => [props.field?.key, props.field?.options] as const, syncOptions, {
  immediate: true,
  deep: true,
});

function writeOptions(): void {
  const previous = props.field?.options ?? [];
  const next = options.value.map((option, index) => ({
    label: option.label,
    value: coerceValue(option.value, previous[index]?.value),
  }));
  emitPatch({ options: next }, "options");
}

function addOption(): void {
  const index = options.value.length + 1;
  options.value = [...options.value, { label: `选项${index}`, value: String(index) }];
  writeOptions();
}

function updateOption(index: number, patch: Partial<OptionDraft>): void {
  options.value = options.value.map((option, current) =>
    current === index ? { ...option, ...patch } : option,
  );
  writeOptions();
}

function removeOption(index: number): void {
  options.value = options.value.filter((_, current) => current !== index);
  writeOptions();
}

const extraFields = computed<FormFieldSchema[]>(() => props.propFields ?? []);
const extraState = reactive<Record<string, unknown>>({});

function syncExtra(): void {
  for (const key of Object.keys(extraState)) delete extraState[key];
  if (!props.field) return;
  const record = props.field.props ?? {};
  for (const item of extraFields.value) {
    extraState[item.name] = record[item.name] ?? defaultValue(item);
  }
}

watch(() => [props.field?.key, props.field?.props, extraFields.value] as const, syncExtra, {
  immediate: true,
  deep: true,
});

function onExtraChange(): void {
  const next = { ...props.field?.props };
  for (const item of extraFields.value) {
    const value = extraState[item.name];
    if (value === "" || value === null || value === undefined) delete next[item.name];
    else next[item.name] = value;
  }
  emitPatch({ props: Object.keys(next).length > 0 ? next : undefined }, "props");
}

const validationFields = computed<FormFieldSchema[]>(() =>
  props.valueType ? ruleFieldsFor(props.valueType) : [],
);

const ruleState = reactive<Record<string, unknown>>({});

function syncRules(): void {
  for (const key of Object.keys(ruleState)) delete ruleState[key];
  Object.assign(ruleState, toRuleDraft(props.field?.rules));
}

watch(() => [props.field?.key, props.field?.rules] as const, syncRules, {
  immediate: true,
  deep: true,
});

function onRuleChange(): void {
  if (!props.valueType) return;
  const draft: RuleDraft = {
    min: ruleState.min as number | null,
    max: ruleState.max as number | null,
    minLength: ruleState.minLength as number | null,
    maxLength: ruleState.maxLength as number | null,
    pattern: String(ruleState.pattern ?? ""),
    message: String(ruleState.message ?? ""),
  };
  emitPatch({ rules: fromRuleDraft(draft, props.valueType) }, "rules");
}

function updateVisible(rule: SchemaRule | undefined): void {
  emitPatch({ visible: rule }, "visible");
}

function updateDisabled(rule: SchemaRule | undefined): void {
  emitPatch({ disabled: rule }, "disabled");
}

type TabKey = "basic" | "rules" | "logic";
const activeTab = ref<TabKey>("basic");

const allTabs: Array<{ key: TabKey; label: string; icon: string }> = [
  { key: "basic", label: "基础", icon: "i-lucide-sliders-horizontal" },
  { key: "rules", label: "校验", icon: "i-lucide-shield-check" },
  { key: "logic", label: "逻辑", icon: "i-lucide-git-branch" },
];

const tabs = computed(() => (isContainer.value ? allTabs.slice(0, 1) : allTabs));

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

const CONTAINER_META: Record<string, { label: string; icon: string; description: string }> = {
  group: {
    label: "分组",
    icon: "i-lucide-layout-panel-top",
    description: "把相关字段收在一块卡片里，只影响排版。",
  },
  grid: {
    label: "分栏",
    icon: "i-lucide-columns-2",
    description: "在容器内部按 24 栅格并排字段，只影响排版。",
  },
  tabs: {
    label: "标签页",
    icon: "i-lucide-app-window",
    description: "把字段分到多个标签页，减少首屏长度。",
  },
  collapse: {
    label: "折叠面板",
    icon: "i-lucide-chevrons-up-down",
    description: "默认收起，适合低频或进阶信息。",
  },
};

const containerMeta = computed(() =>
  props.field?.container ? CONTAINER_META[props.field.container] : null,
);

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

const SPAN_PRESETS: Array<{ value: number; label: string }> = [
  { value: 24, label: "整行" },
  { value: 12, label: "1/2" },
  { value: 8, label: "1/3" },
  { value: 6, label: "1/4" },
  { value: 16, label: "2/3" },
  { value: 18, label: "3/4" },
];

/** 24 格标尺：点击任意格即把跨度设为该格数，比滑杆更直观。 */
const SPAN_STEPS = Array.from({ length: FORM_GRID_COLUMNS }, (_, index) => index + 1);

const currentSpan = computed(() => {
  const span = props.field?.span;
  if (typeof span === "number" && Number.isFinite(span)) {
    return Math.min(Math.max(Math.round(span), 1), FORM_GRID_COLUMNS);
  }
  return FORM_GRID_COLUMNS;
});

const spanRatio = computed(() => Math.round((currentSpan.value / FORM_GRID_COLUMNS) * 100));

function setSpan(value: number): void {
  const span = Math.min(Math.max(Math.round(value), 1), FORM_GRID_COLUMNS);
  emitPatch({ span }, "span");
}

function onPageTitle(value: string | number): void {
  emit("update-page", String(value ?? ""));
}

function selectParent(): void {
  if (props.parent) emit("select", props.parent.key);
}

function setGuides(value: boolean): void {
  emit("update-guides", Boolean(value));
}

const tabDrafts = ref<Array<{ key: string; label: string }>>([]);

function syncTabs(): void {
  tabDrafts.value = (props.field?.tabs ?? []).map((tab) => ({ ...tab }));
}

watch(() => [props.field?.key, props.field?.tabs] as const, syncTabs, {
  immediate: true,
  deep: true,
});

function writeTabs(next: Array<{ key: string; label: string }>, tag = "container:tabs"): void {
  tabDrafts.value = next.map((tab) => ({ ...tab }));
  emitPatch({ tabs: next }, tag);
}

function renameTab(index: number, label: string): void {
  writeTabs(
    tabDrafts.value.map((tab, current) => (current === index ? { ...tab, label } : tab)),
    "container:tab-label",
  );
}

function addTab(): void {
  const used = new Set(tabDrafts.value.map((tab) => tab.key));
  let index = tabDrafts.value.length + 1;
  while (used.has(`tab${index}`)) index += 1;
  writeTabs([
    ...tabDrafts.value,
    { key: `tab${index}`, label: `标签页 ${tabDrafts.value.length + 1}` },
  ]);
}

function removeTab(key: string): void {
  const remaining = tabDrafts.value.filter((tab) => tab.key !== key);
  const fallback = remaining[0]?.key ?? "default";
  const children = (props.field?.children ?? []).map((child) =>
    child.tab === key ? { ...child, tab: fallback } : child,
  );
  tabDrafts.value = remaining.map((tab) => ({ ...tab }));
  emitPatch({ tabs: remaining, children }, "container:remove-tab");
}

function setCollapsed(value: boolean): void {
  emitPatch({ collapsed: value }, "container:collapsed");
}

function setTab(key: string): void {
  emitPatch({ tab: key }, "tab");
}

const activeConditionCount = computed(() => {
  const field = props.field;
  if (!field) return 0;
  let count = 0;
  if (field.visible && typeof field.visible === "object") count += 1;
  if (field.disabled && typeof field.disabled === "object") count += 1;
  return count;
});

watch(
  () => props.field?.key,
  () => {
    activeTab.value = "basic";
  },
);
</script>

<template>
  <div v-if="!field" class="flex h-full flex-col gap-4">
    <div class="flex items-start gap-2.5">
      <span
        class="flex size-9 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-primary/12 to-primary/5 text-primary ring-1 ring-primary/15"
      >
        <UIcon name="i-lucide-layout-template" class="size-4" />
      </span>
      <div class="min-w-0 flex-1">
        <p class="text-sm font-semibold text-highlighted">页面设置</p>
        <p class="text-[11px] leading-5 text-muted">未选中字段时，在这里调整整张表单。</p>
      </div>
    </div>

    <section class="space-y-1">
      <span class="text-[11px] font-medium text-muted">表单标题</span>
      <UInput
        :model-value="title ?? ''"
        size="xs"
        placeholder="未命名表单"
        @update:model-value="onPageTitle"
      />
    </section>

    <section class="space-y-2 rounded-xl border border-default bg-elevated/40 p-3">
      <div class="flex items-center justify-between">
        <span class="text-[11px] font-semibold text-highlighted">24 栅格</span>
        <span class="rounded-md bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium text-primary">
          统一布局
        </span>
      </div>
      <p class="text-[11px] leading-5 text-muted">
        页面与容器都按 24 栅格排布。选中字段后设置宽度：整行、1/2、1/3、1/4，或拖动滑杆精确到 1–24。
      </p>
      <div class="grid grid-cols-3 gap-1 text-center text-[10px] text-dimmed">
        <span class="rounded-md bg-default px-1.5 py-1">{{ fieldCount ?? 0 }} 个字段</span>
        <span class="rounded-md bg-default px-1.5 py-1">{{ containerCount ?? 0 }} 个容器</span>
        <span class="rounded-md bg-default px-1.5 py-1">移动端单列</span>
      </div>
      <label
        class="flex cursor-pointer items-center justify-between gap-2 rounded-lg bg-default px-2 py-1.5"
      >
        <span class="flex items-center gap-1.5 text-[11px] text-muted">
          <UIcon name="i-lucide-grid-3x3" class="size-3.5 text-dimmed" />
          显示栅格参考线
        </span>
        <USwitch
          :model-value="showGuides ?? false"
          size="sm"
          aria-label="显示栅格参考线"
          @update:model-value="setGuides"
        />
      </label>
    </section>

    <div class="mt-auto space-y-2 rounded-xl bg-elevated/50 p-3 text-left">
      <p class="text-[11px] font-medium text-muted">布局小贴士</p>
      <p class="text-[11px] leading-5 text-muted">
        顶层与容器内部共用同一套 24 栅格，字段宽度按比例分配，例如 12 即占半行。
      </p>
      <p class="text-[11px] leading-5 text-muted">
        窄屏下自动回退为单列，可先在预览里切到「手机」确认效果。
      </p>
    </div>
  </div>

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
        <p class="truncate font-mono text-[10px] text-dimmed">{{ field.key }}</p>
      </div>
      <span
        v-if="isContainer"
        class="rounded-md bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium text-primary"
      >
        {{ containerMeta?.label }}
      </span>
      <span
        v-else-if="field.required"
        class="rounded-md bg-error/10 px-1.5 py-0.5 text-[10px] font-medium text-error"
      >
        必填
      </span>
    </div>

    <div class="mt-3 flex rounded-lg bg-elevated/70 p-0.5">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        type="button"
        class="flex flex-1 items-center justify-center gap-1 rounded-md px-1.5 py-1 text-[11px] font-medium transition-all"
        :class="
          activeTab === tab.key
            ? 'bg-default text-highlighted shadow-xs'
            : 'text-muted hover:text-highlighted'
        "
        :aria-pressed="activeTab === tab.key"
        @click="activeTab = tab.key"
      >
        <UIcon :name="tab.icon" class="size-3.5" />
        {{ tab.label }}
        <span
          v-if="tab.key === 'logic' && activeConditionCount > 0"
          class="flex size-3.5 items-center justify-center rounded-full bg-primary/15 text-[9px] font-semibold text-primary"
        >
          {{ activeConditionCount }}
        </span>
      </button>
    </div>

    <div class="mt-4 min-h-0 flex-1 space-y-5 overflow-y-auto pr-0.5">
      <template v-if="activeTab === 'basic'">
        <section v-if="isContainer" class="space-y-3.5">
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
                  emitPatch({ label: String(value ?? '') }, 'container:label')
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
                  emitPatch({ description: String(value ?? '') }, 'container:description')
              "
            />
          </label>

          <div>
            <span class="text-[11px] font-medium text-muted">容器宽度</span>
            <span class="ml-1 text-[10px] text-dimmed">共 24 栅格</span>
            <div class="mt-1.5 flex flex-wrap gap-1">
              <button
                v-for="option in SPAN_PRESETS"
                :key="option.value"
                type="button"
                class="rounded-md border px-2 py-1 text-[11px] font-medium transition-colors"
                :class="
                  currentSpan === option.value
                    ? 'border-primary/40 bg-primary/10 text-primary'
                    : 'border-default bg-default text-muted hover:border-primary/30 hover:text-highlighted'
                "
                :aria-pressed="currentSpan === option.value"
                @click="setSpan(option.value)"
              >
                {{ option.label }}
              </button>
            </div>
            <div class="mt-2 flex items-center gap-2">
              <div class="flex flex-1 items-center gap-0.5" role="group" aria-label="容器宽度栅格">
                <button
                  v-for="step in SPAN_STEPS"
                  :key="step"
                  type="button"
                  class="h-2.5 flex-1 rounded-[2px] transition-colors"
                  :class="step <= currentSpan ? 'bg-primary' : 'bg-elevated hover:bg-primary/30'"
                  :aria-label="`设为 ${step}/24`"
                  :aria-pressed="currentSpan === step"
                  @click="setSpan(step)"
                />
              </div>
              <span class="w-16 shrink-0 text-right font-mono text-[10px] text-dimmed">
                {{ currentSpan }}/{{ FORM_GRID_COLUMNS }} · {{ spanRatio }}%
              </span>
            </div>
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

          <div v-if="field.container === 'tabs'" class="space-y-1.5">
            <div class="flex items-center justify-between">
              <span class="text-[11px] font-medium text-muted">标签页</span>
              <span class="text-[10px] text-dimmed">{{ tabDrafts.length }} 个</span>
            </div>
            <div v-for="(tab, index) in tabDrafts" :key="tab.key" class="flex items-center gap-1">
              <UInput
                :model-value="tab.label"
                size="xs"
                class="flex-1"
                placeholder="标签页名称"
                @update:model-value="
                  (value: string | number) => renameTab(index, String(value ?? ''))
                "
              />
              <UButton
                icon="i-lucide-x"
                color="neutral"
                variant="ghost"
                size="xs"
                aria-label="删除标签页"
                :disabled="tabDrafts.length <= 1"
                @click="removeTab(tab.key)"
              />
            </div>
            <UButton
              icon="i-lucide-plus"
              label="添加标签页"
              color="neutral"
              variant="soft"
              size="xs"
              block
              @click="addTab"
            />
            <p class="text-[10px] leading-4 text-dimmed">
              删除标签页时，其中的字段会移动到第一个标签页。
            </p>
          </div>
        </section>

        <template v-else>
          <section class="space-y-3">
            <div class="flex flex-wrap items-center gap-1.5 text-[11px] text-muted">
              <UIcon name="i-lucide-corner-down-right" class="size-3.5 text-dimmed" />
              位于
              <button
                v-if="parent"
                type="button"
                class="rounded font-medium text-primary hover:underline"
                @click="selectParent"
              >
                {{ parentLabel }}
              </button>
              <span v-else class="font-medium text-highlighted">{{ parentLabel }}</span>
              <span v-if="currentTabLabel" class="text-dimmed">/ {{ currentTabLabel }}</span>
            </div>

            <div v-if="parentTabs.length > 0">
              <span class="text-[11px] font-medium text-muted">所属标签页</span>
              <div class="mt-1.5 flex flex-wrap gap-1">
                <button
                  v-for="tab in parentTabs"
                  :key="tab.key"
                  type="button"
                  class="rounded-md border px-2 py-1 text-[11px] font-medium transition-colors"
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

            <div>
              <div class="flex items-center justify-between">
                <span class="text-[11px] font-medium text-muted">字段宽度</span>
                <span class="text-[10px] text-dimmed">共 {{ FORM_GRID_COLUMNS }} 栅格</span>
              </div>
              <div class="mt-1.5 flex flex-wrap gap-1">
                <button
                  v-for="option in SPAN_PRESETS"
                  :key="option.value"
                  type="button"
                  class="rounded-md border px-2 py-1 text-[11px] font-medium transition-colors"
                  :class="
                    currentSpan === option.value
                      ? 'border-primary/40 bg-primary/10 text-primary'
                      : 'border-default bg-default text-muted hover:border-primary/30 hover:text-highlighted'
                  "
                  :aria-pressed="currentSpan === option.value"
                  @click="setSpan(option.value)"
                >
                  {{ option.label }}
                </button>
              </div>
              <div class="mt-2 flex items-center gap-2">
                <div
                  class="flex flex-1 items-center gap-0.5"
                  role="group"
                  aria-label="字段宽度栅格"
                >
                  <button
                    v-for="step in SPAN_STEPS"
                    :key="step"
                    type="button"
                    class="h-2.5 flex-1 rounded-[2px] transition-colors"
                    :class="step <= currentSpan ? 'bg-primary' : 'bg-elevated hover:bg-primary/30'"
                    :aria-label="`设为 ${step}/24`"
                    :aria-pressed="currentSpan === step"
                    @click="setSpan(step)"
                  />
                </div>
                <span class="w-16 shrink-0 text-right font-mono text-[10px] text-dimmed">
                  {{ currentSpan }}/{{ FORM_GRID_COLUMNS }} · {{ spanRatio }}%
                </span>
              </div>
            </div>
          </section>

          <section>
            <p class="mb-2 text-[10px] font-semibold tracking-[0.1em] text-dimmed uppercase">
              基础属性
            </p>
            <SchemaForm
              :state="state"
              :fields="baseFields"
              :show-footer="false"
              @change="onChange"
            />
          </section>

          <section v-if="valueType === 'choice'">
            <div class="mb-2 flex items-center justify-between">
              <p class="text-[10px] font-semibold tracking-[0.1em] text-dimmed uppercase">选项</p>
              <span class="text-[10px] text-dimmed">{{ options.length }} 项</span>
            </div>
            <div class="space-y-1.5">
              <div
                v-for="(option, index) in options"
                :key="index"
                class="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-center gap-1"
              >
                <UInput
                  :model-value="option.label"
                  size="xs"
                  placeholder="选项名"
                  @update:model-value="
                    (value: string | number) => updateOption(index, { label: String(value ?? '') })
                  "
                />
                <UInput
                  :model-value="option.value"
                  size="xs"
                  placeholder="值"
                  @update:model-value="
                    (value: string | number) => updateOption(index, { value: String(value ?? '') })
                  "
                />
                <UButton
                  icon="i-lucide-x"
                  color="neutral"
                  variant="ghost"
                  size="xs"
                  aria-label="删除选项"
                  @click="removeOption(index)"
                />
              </div>
              <UButton
                icon="i-lucide-plus"
                label="添加选项"
                color="neutral"
                variant="soft"
                size="xs"
                block
                @click="addOption"
              />
            </div>
          </section>

          <section v-if="extraFields.length > 0">
            <p class="mb-2 text-[10px] font-semibold tracking-[0.1em] text-dimmed uppercase">
              控件属性
            </p>
            <SchemaForm
              :state="extraState"
              :fields="extraFields"
              :show-footer="false"
              @change="onExtraChange"
            />
          </section>
        </template>
      </template>

      <template v-else-if="activeTab === 'rules'">
        <section v-if="validationFields.length > 0">
          <div class="mb-2 flex items-center gap-1.5">
            <p class="text-[10px] font-semibold tracking-[0.1em] text-dimmed uppercase">校验规则</p>
            <span class="h-px flex-1 bg-default" />
          </div>
          <SchemaForm
            :state="ruleState"
            :fields="validationFields"
            :show-footer="false"
            @change="onRuleChange"
          />
        </section>
        <p
          v-else
          class="rounded-xl border border-dashed border-default px-3 py-6 text-center text-[11px] text-muted"
        >
          此控件暂无可配置的校验项。
        </p>
      </template>

      <template v-else>
        <DesignerCondition
          label="显示条件"
          hint="条件满足时显示字段"
          :rule="field.visible"
          :siblings="siblings ?? []"
          :self-key="field.key"
          @update="updateVisible"
        />

        <DesignerCondition
          label="禁用条件"
          hint="条件满足时禁用字段"
          :rule="field.disabled"
          :siblings="siblings ?? []"
          :self-key="field.key"
          @update="updateDisabled"
        />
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
