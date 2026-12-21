<script setup lang="ts">
/**
 * 递归字段列表：负责标签、栅格跨度与布局容器，控件交给 `SchemaFieldControl`。
 *
 * <p>容器（分组 / 分栏 / 标签页 / 折叠面板）本身不收集数据，只改变字段的排布；
 * 子字段仍写入同一个 `state`，因此校验、条件与提交逻辑无需感知层级。
 */
import { computed, h, reactive, useSlots, type Slot, type VNode } from "vue";
import { uiConfig } from "../../config";
import type { FormFieldSchema } from "../../ui";
import { isFieldDisabled, isFieldVisible } from "./schema";
import FormItem from "./FormItem.vue";
import SchemaFieldControl from "./SchemaFieldControl.vue";

const props = withDefaults(
  defineProps<{
    fields: FormFieldSchema[];
    state: Record<string, unknown>;
    columns?: number;
    disabled?: boolean;
    /** 宿主传入的自定义字段插槽，递归容器时继续透传。 */
    hostSlots?: Record<string, Slot | undefined>;
  }>(),
  { columns: 1, disabled: false, hostSlots: undefined },
);

const emit = defineEmits<{
  change: [name: string, value: unknown, state: Record<string, unknown>];
}>();

const ownSlots = useSlots();
const slotMap = computed<Record<string, Slot | undefined>>(
  () => props.hostSlots ?? (ownSlots as Record<string, Slot | undefined>),
);

const activeTabs = reactive<Record<string, string>>({});

function visibleChildren(field: FormFieldSchema): FormFieldSchema[] {
  return (field.children ?? []).filter((child) => isFieldVisible(child, props.state));
}

function normalizeColumns(value: number | undefined): number {
  return typeof value === "number" && Number.isFinite(value) && value >= 1 ? Math.floor(value) : 1;
}

function containerColumns(field: FormFieldSchema): number {
  return normalizeColumns(field.columns ?? props.columns);
}

function columnsStyle(columns: number): Record<string, string> {
  return { "--cols": String(columns) };
}

function containerStyle(field: FormFieldSchema): Record<string, string> {
  return { ...columnsStyle(containerColumns(field)), "--span": String(spanValue(field)) };
}

function spanValue(field: FormFieldSchema): number {
  const columns = normalizeColumns(props.columns);
  if (field.span === "full") return columns;
  if (typeof field.span === "number" && Number.isFinite(field.span)) {
    return Math.min(Math.max(Math.floor(field.span), 1), columns);
  }
  return field.container ? columns : Math.min(1, columns);
}

function tabsOf(field: FormFieldSchema): Array<{ key: string; label: string }> {
  if (field.tabs && field.tabs.length > 0) return field.tabs;
  return [{ key: "default", label: field.label || uiConfig.schema.defaultGroup }];
}

function activeTabOf(field: FormFieldSchema): string {
  const tabs = tabsOf(field);
  const current = activeTabs[field.name];
  return tabs.some((tab) => tab.key === current) ? (current as string) : tabs[0]!.key;
}

function tabFields(field: FormFieldSchema): FormFieldSchema[] {
  const tabs = tabsOf(field);
  const active = activeTabOf(field);
  return visibleChildren(field).filter((child) => (child.tab ?? tabs[0]!.key) === active);
}

function setValue(field: FormFieldSchema, value: unknown): void {
  props.state[field.name] = value;
  emit("change", field.name, value, props.state);
}

const visibleFields = computed(() =>
  props.fields.filter((field) => isFieldVisible(field, props.state)),
);

/**
 * 叶子字段渲染：优先使用宿主自定义插槽，否则回落到内置控件。
 *
 * <p>用函数组件而非模板内插槽转发，是为了让 `field-<name>` / `field` 插槽在任意深度的
 * 容器子字段中都生效，同时避免递归转发带来的类型告警。
 */
function LeafContent(p: { field: FormFieldSchema }): VNode | VNode[] | null {
  const field = p.field;
  const payload = {
    field,
    value: props.state[field.name],
    setValue: (value: unknown) => setValue(field, value),
  };
  const render = slotMap.value[`field-${field.name}`] ?? slotMap.value.field;
  if (render) return render(payload) ?? null;
  return h(SchemaFieldControl, {
    field,
    state: props.state,
    disabled: props.disabled || isFieldDisabled(field, props.state),
    setValue: payload.setValue,
  });
}
</script>

<template>
  <template v-for="field in visibleFields" :key="field.name">
    <section
      v-if="field.container === 'group' || field.container === 'collapse'"
      class="schema-span min-w-0 rounded-xl border border-default bg-elevated/20"
      :style="{ '--span': String(spanValue(field)) }"
    >
      <component
        :is="field.container === 'collapse' ? 'details' : 'div'"
        class="group"
        :open="field.container === 'collapse' ? !field.collapsed : undefined"
      >
        <summary
          v-if="field.container === 'collapse'"
          class="flex cursor-pointer items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium text-highlighted marker:content-none"
        >
          <span class="truncate">{{ field.label || uiConfig.schema.collapsiblePanel }}</span>
          <span v-if="field.description" class="truncate text-xs font-normal text-muted">
            {{ field.description }}
          </span>
          <span
            class="ml-auto flex size-6 items-center justify-center rounded-md text-dimmed transition-transform group-open:rotate-180"
          >
            <svg
              viewBox="0 0 24 24"
              class="size-3.5"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path d="m6 9 6 6 6-6" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </span>
        </summary>
        <header
          v-else
          class="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 border-b border-default/60 px-4 py-2.5"
        >
          <span class="text-sm font-semibold text-highlighted">
            {{ field.label || uiConfig.schema.group }}
          </span>
          <span v-if="field.description" class="text-xs text-muted">{{ field.description }}</span>
          <span class="ml-auto text-[11px] text-dimmed">
            {{
              uiConfig.schema.fieldCount.replace("{count}", String(visibleChildren(field).length))
            }}
          </span>
        </header>
        <div
          v-if="visibleChildren(field).length > 0"
          class="schema-grid gap-4 p-4"
          :style="columnsStyle(containerColumns(field))"
        >
          <SchemaFields
            :fields="field.children ?? []"
            :state="state"
            :columns="containerColumns(field)"
            :disabled="disabled"
            :host-slots="slotMap"
            @change="(name, value) => emit('change', name, value, state)"
          />
        </div>
      </component>
    </section>

    <section
      v-else-if="field.container === 'tabs'"
      class="schema-span min-w-0 overflow-hidden rounded-xl border border-default bg-elevated/20"
      :style="{ '--span': String(spanValue(field)) }"
    >
      <div
        class="flex flex-wrap items-center gap-1 border-b border-default/60 bg-elevated/40 px-2 pt-2"
        role="tablist"
      >
        <button
          v-for="tab in tabsOf(field)"
          :key="tab.key"
          type="button"
          role="tab"
          :aria-selected="activeTabOf(field) === tab.key"
          class="-mb-px rounded-t-lg border-b-2 px-3 py-2 text-xs font-medium transition-colors"
          :class="
            activeTabOf(field) === tab.key
              ? 'border-primary bg-default text-primary'
              : 'border-transparent text-muted hover:text-highlighted'
          "
          @click="activeTabs[field.name] = tab.key"
        >
          {{ tab.label }}
        </button>
        <span class="ml-auto pb-2 text-[11px] text-dimmed">
          {{ field.label || uiConfig.schema.tab }}
        </span>
      </div>
      <div
        v-if="tabFields(field).length > 0"
        class="schema-grid gap-4 p-4"
        :style="columnsStyle(containerColumns(field))"
      >
        <SchemaFields
          :fields="tabFields(field)"
          :state="state"
          :columns="containerColumns(field)"
          :disabled="disabled"
          :host-slots="slotMap"
          @change="(name, value) => emit('change', name, value, state)"
        />
      </div>
      <p v-else class="px-4 py-6 text-center text-xs text-dimmed">
        {{ uiConfig.schema.emptyTab }}
      </p>
    </section>

    <div
      v-else-if="field.container === 'grid'"
      class="schema-grid schema-span min-w-0"
      :style="containerStyle(field)"
    >
      <SchemaFields
        :fields="field.children ?? []"
        :state="state"
        :columns="containerColumns(field)"
        :disabled="disabled"
        :host-slots="slotMap"
        @change="(name, value) => emit('change', name, value, state)"
      />
    </div>

    <div v-else class="schema-span min-w-0" :style="{ '--span': spanValue(field) }">
      <FormItem
        :name="field.name"
        :label="field.label"
        :description="field.description"
        :help="field.help"
        :hint="field.hint"
        :required="field.required"
      >
        <LeafContent :field="field" />
      </FormItem>
    </div>
  </template>
</template>

<style scoped>
.schema-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
}

.schema-span {
  min-width: 0;
}

@media (min-width: 640px) {
  .schema-grid {
    grid-template-columns: repeat(var(--cols, 1), minmax(0, 1fr));
  }

  .schema-span {
    grid-column: span var(--span, 1) / span var(--span, 1);
  }
}
</style>
