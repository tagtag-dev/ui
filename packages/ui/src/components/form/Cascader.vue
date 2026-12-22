<script setup lang="ts">
/**
 * 级联选择：`UPopover` + 多列逐级面板，对外绑定由各级 value 组成的路径数组。
 *
 * <p>用于省市区、类目、组织层级等树形数据；默认必须选到末级才提交，
 * `changeOnSelect` 开启后任意一级都可直接选中。触发区展示由各级 label 拼接的文案。
 */
import { computed, ref, watch } from "vue";
import { uiConfig } from "../../config";
import {
  resolveUi,
  type CascaderOption,
  type CascaderValue,
  type ClassValue,
  type ControlColor,
  type ControlSize,
  type UIProp,
} from "../../ui";

const model = defineModel<CascaderValue[]>({ default: () => [] });

const props = withDefaults(
  defineProps<{
    options: CascaderOption[];
    placeholder?: string;
    /** 已选路径的展示分隔符，默认 `" / "`。 */
    separator?: string;
    clearable?: boolean;
    /** 任意一级都可选中并提交，默认 false（必须选到末级）。 */
    changeOnSelect?: boolean;
    disabled?: boolean;
    size?: ControlSize;
    color?: ControlColor;
    emptyText?: string;
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    placeholder: undefined,
    separator: " / ",
    clearable: true,
    changeOnSelect: false,
    disabled: false,
    size: "md",
    color: "primary",
    emptyText: undefined,
    ui: undefined,
  },
);

const emit = defineEmits<{
  change: [value: CascaderValue[]];
  clear: [];
}>();

const open = ref(false);
const draft = ref<CascaderValue[]>([]);

watch(open, (value) => {
  if (value) draft.value = [...(model.value ?? [])];
});

function hasChildren(option: CascaderOption): boolean {
  return Array.isArray(option.children) && option.children.length > 0;
}

function findOption(
  level: readonly CascaderOption[],
  value: CascaderValue | undefined,
): CascaderOption | undefined {
  if (value === undefined) return undefined;
  return level.find((option) => option.value === value);
}

const columns = computed<CascaderOption[][]>(() => {
  const result: CascaderOption[][] = [props.options];
  let level: readonly CascaderOption[] = props.options;
  for (const value of draft.value) {
    const option = findOption(level, value);
    if (!option || !hasChildren(option)) break;
    const children = option.children ?? [];
    result.push(children);
    level = children;
  }
  return result;
});

const selectedLabels = computed(() => {
  const labels: string[] = [];
  let level: readonly CascaderOption[] = props.options;
  for (const value of model.value ?? []) {
    const option = findOption(level, value);
    if (!option) {
      labels.push(String(value));
      break;
    }
    labels.push(option.label);
    level = option.children ?? [];
  }
  return labels;
});

const displayText = computed(() => selectedLabels.value.join(props.separator));
const showClear = computed(
  () => props.clearable && !props.disabled && (model.value?.length ?? 0) > 0,
);
const placeholderText = computed(() => props.placeholder ?? uiConfig.form.selectPlaceholder);
const emptyTextResolved = computed(() => props.emptyText ?? uiConfig.cascader.empty);

function selectedAt(depth: number): CascaderValue | undefined {
  return draft.value[depth];
}

function choose(option: CascaderOption, depth: number): void {
  if (props.disabled || option.disabled) return;
  const next = [...draft.value.slice(0, depth), option.value];
  draft.value = next;
  if (!hasChildren(option) || props.changeOnSelect) {
    model.value = next;
    emit("change", next);
    open.value = false;
  }
}

function handleClear(): void {
  if (!showClear.value) return;
  model.value = [];
  draft.value = [];
  emit("change", []);
  emit("clear");
}

const triggerSize = computed(() => {
  if (props.size === "sm") return "h-8 px-2.5 text-xs";
  if (props.size === "lg") return "h-10 px-3.5 text-sm";
  return "h-9 px-3 text-sm";
});

const resolvedUi = computed(() =>
  resolveUi(
    {
      root: "relative",
      trigger:
        "flex w-full items-center justify-between gap-2 rounded-md border border-default bg-default text-left text-highlighted outline-none transition-colors focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-60",
      value: "min-w-0 flex-1 truncate",
      placeholder: "min-w-0 flex-1 truncate text-dimmed",
      content: "w-auto p-0",
      column: "min-w-36 border-e border-default p-1 last:border-e-0",
      option:
        "flex w-full items-center justify-between gap-2 rounded px-2 py-1.5 text-left text-sm text-default transition-colors hover:bg-elevated disabled:cursor-not-allowed disabled:opacity-50",
      optionActive: "bg-primary/10 font-medium text-primary",
      empty: "px-4 py-6 text-center text-xs text-dimmed",
    },
    props.ui,
    props.class,
  ),
);
</script>

<template>
  <div data-slot="root" :class="resolvedUi.root">
    <UPopover v-model:open="open" :disabled="disabled">
      <button
        type="button"
        role="combobox"
        data-slot="trigger"
        :aria-expanded="open"
        :aria-label="placeholderText"
        :disabled="disabled"
        :class="[resolvedUi.trigger, triggerSize, showClear ? 'pe-9' : undefined]"
      >
        <span v-if="displayText" data-slot="value" :class="resolvedUi.value">
          {{ displayText }}
        </span>
        <span v-else data-slot="placeholder" :class="resolvedUi.placeholder">
          {{ placeholderText }}
        </span>
        <UIcon
          name="i-lucide-chevron-down"
          class="size-4 shrink-0 text-dimmed transition-transform"
          :class="open ? 'rotate-180' : undefined"
          aria-hidden="true"
        />
      </button>

      <template #content>
        <div data-slot="content" :class="resolvedUi.content">
          <div v-if="options.length" class="flex">
            <div
              v-for="(level, depth) in columns"
              :key="depth"
              data-slot="column"
              :data-depth="depth"
              :class="resolvedUi.column"
            >
              <button
                v-for="option in level"
                :key="String(option.value)"
                type="button"
                data-slot="option"
                :data-depth="depth"
                :data-value="String(option.value)"
                :disabled="option.disabled"
                :aria-selected="selectedAt(depth) === option.value"
                :class="[
                  resolvedUi.option,
                  selectedAt(depth) === option.value ? resolvedUi.optionActive : undefined,
                ]"
                @click="choose(option, depth)"
              >
                <span class="truncate">{{ option.label }}</span>
                <UIcon
                  v-if="hasChildren(option)"
                  name="i-lucide-chevron-right"
                  class="size-3.5 shrink-0"
                  aria-hidden="true"
                />
                <UIcon
                  v-else-if="selectedAt(depth) === option.value"
                  name="i-lucide-check"
                  class="size-3.5 shrink-0"
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>
          <p v-else data-slot="empty" :class="resolvedUi.empty">{{ emptyTextResolved }}</p>
        </div>
      </template>
    </UPopover>

    <UButton
      v-if="showClear"
      icon="i-lucide-x"
      color="neutral"
      variant="ghost"
      size="xs"
      class="absolute top-1/2 right-2 -translate-y-1/2"
      :aria-label="uiConfig.common.clear"
      :title="uiConfig.common.clear"
      data-slot="clear"
      @click.stop="handleClear"
    />
  </div>
</template>
