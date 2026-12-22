<script setup lang="ts">
/**
 * 日期输入：对外用字符串双向绑定，内部按粒度切换输入形态。
 *
 * <p>`granularity="day"` 时包装 `UInputDate` 与日历弹层，输出 `YYYY-MM-DD`；
 * `month` / `quarter` / `year` 时渲染年度面板，输出 `YYYY-MM` / `YYYY-Q1` / `YYYY`，
 * 覆盖报表周期筛选与按月归档等场景。
 */
import { computed, ref, watch } from "vue";
import { uiConfig, getUiLocale } from "../../config";
import {
  resolveUi,
  type ClassValue,
  type ControlColor,
  type ControlSize,
  type DateGranularity,
  type InputVariant,
  type UIProp,
} from "../../ui";
import {
  formatPeriod,
  isPeriodOutOfRange,
  monthLabels,
  normalizePeriod,
  parsePeriod,
  type PeriodParts,
} from "./period";
import { DATE_INPUT_LOCALE, DATE_SEGMENT_UI, toCalendarDate, toDateString } from "./temporal";

const model = defineModel<string>({ default: "" });

const props = withDefaults(
  defineProps<{
    /** 日期粒度：日 / 月 / 季 / 年，默认日。 */
    granularity?: DateGranularity;
    /** 可选最早日期，接受对应粒度的字符串或 `Date`。 */
    min?: string | Date;
    /** 可选最晚日期，接受对应粒度的字符串或 `Date`。 */
    max?: string | Date;
    /** 面板触发区占位文案。 */
    placeholder?: string;
    /** 可访问名称；传入时覆盖面板默认文案。 */
    ariaLabel?: string;
    size?: ControlSize;
    color?: ControlColor;
    variant?: InputVariant;
    disabled?: boolean;
    readonly?: boolean;
    /** 有值时展示清空按钮，默认 true。 */
    clearable?: boolean;
    name?: string;
    id?: string;
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    granularity: "day",
    min: undefined,
    max: undefined,
    placeholder: undefined,
    ariaLabel: undefined,
    size: "md",
    color: undefined,
    variant: undefined,
    disabled: false,
    readonly: false,
    clearable: true,
    name: undefined,
    id: undefined,
    ui: undefined,
  },
);

const isDay = computed(() => props.granularity === "day");

/* ---------- 日粒度：沿用 UInputDate + UCalendar ---------- */

const selected = computed(() => toCalendarDate(model.value) ?? undefined);
const minDate = computed(() => toCalendarDate(props.min) ?? undefined);
const maxDate = computed(() => toCalendarDate(props.max) ?? undefined);
const showClear = computed(() => props.clearable && !!model.value && model.value !== "");

/** 两个图标按钮需要额外右侧留白；分段宽度与间距走紧凑样式。 */
const inputUi = computed<UIProp>(() =>
  resolveUi(
    {
      ...DATE_SEGMENT_UI,
      base: [DATE_SEGMENT_UI.base, showClear.value ? "pe-16" : undefined],
    },
    props.ui,
  ),
);

function setDayValue(value: unknown): void {
  model.value = toDateString(value);
}

/* ---------- 月 / 季 / 年粒度：年度面板 ---------- */

const panelOpen = ref(false);
const panelYear = ref(new Date().getFullYear());

const period = computed(() => parsePeriod(model.value, props.granularity));
const minParts = computed(() => parsePeriod(props.min, props.granularity));

function syncPanelYear(): void {
  const year = period.value?.year ?? minParts.value?.year ?? new Date().getFullYear();
  panelYear.value = year;
}

watch(panelOpen, (open) => {
  if (open) syncPanelYear();
});

watch(
  () => props.granularity,
  () => {
    syncPanelYear();
  },
);

const locale = computed(() => (getUiLocale() === "en-US" ? "en-US" : "zh-CN"));
const monthLabelList = computed(() => monthLabels(locale.value));

const decadeStart = computed(() => Math.floor(panelYear.value / 12) * 12);
const panelTitle = computed(() =>
  props.granularity === "year"
    ? `${decadeStart.value} – ${decadeStart.value + 11}`
    : String(panelYear.value),
);

interface PeriodOption {
  key: string;
  label: string;
  parts: PeriodParts;
  value: string;
  active: boolean;
  disabled: boolean;
}

const options = computed<PeriodOption[]>(() => {
  const granularity = props.granularity;
  if (granularity === "month") {
    return monthLabelList.value.map((label, index) => {
      const parts: PeriodParts = { year: panelYear.value, month: index + 1 };
      const value = formatPeriod(parts, granularity);
      return {
        key: value,
        label,
        parts,
        value,
        active: normalizePeriod(model.value, granularity) === value,
        disabled: isPeriodOutOfRange(parts, granularity, props.min, props.max),
      };
    });
  }
  if (granularity === "quarter") {
    return Array.from({ length: 4 }, (_, index) => {
      const parts: PeriodParts = { year: panelYear.value, quarter: index + 1 };
      const value = formatPeriod(parts, granularity);
      return {
        key: value,
        label: `Q${index + 1}`,
        parts,
        value,
        active: normalizePeriod(model.value, granularity) === value,
        disabled: isPeriodOutOfRange(parts, granularity, props.min, props.max),
      };
    });
  }
  return Array.from({ length: 12 }, (_, index) => {
    const year = decadeStart.value + index;
    const parts: PeriodParts = { year };
    const value = formatPeriod(parts, granularity);
    return {
      key: value,
      label: String(year),
      parts,
      value,
      active: normalizePeriod(model.value, granularity) === value,
      disabled: isPeriodOutOfRange(parts, granularity, props.min, props.max),
    };
  });
});

const displayText = computed(() => normalizePeriod(model.value, props.granularity));
const showPeriodClear = computed(() => props.clearable && !!displayText.value);

const placeholderText = computed(() => {
  if (props.placeholder) return props.placeholder;
  if (props.granularity === "month") return uiConfig.form.monthPlaceholder;
  if (props.granularity === "quarter") return uiConfig.form.selectQuarter;
  return uiConfig.form.yearPlaceholder;
});

const clearLabel = computed(() => {
  if (props.granularity === "month") return uiConfig.form.clearMonth;
  if (props.granularity === "year") return uiConfig.form.clearYear;
  return uiConfig.form.clearDate;
});

const panelAriaLabel = computed(() => {
  if (props.ariaLabel) return props.ariaLabel;
  if (props.granularity === "month") return uiConfig.form.selectMonth;
  if (props.granularity === "quarter") return uiConfig.form.selectQuarter;
  return uiConfig.form.selectYear;
});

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
      content: "w-64 p-3",
      panelHeader: "mb-2 flex items-center justify-between gap-2",
      panelTitle: "text-sm font-medium text-highlighted",
      navButton:
        "grid size-7 place-items-center rounded text-muted transition-colors hover:bg-elevated hover:text-default",
      grid: "grid grid-cols-3 gap-1",
      option:
        "rounded-md px-2 py-1.5 text-center text-sm text-default transition-colors hover:bg-elevated disabled:cursor-not-allowed disabled:opacity-40",
      optionActive: "bg-primary/10 font-medium text-primary",
    },
    props.ui,
    props.class,
  ),
);

function shiftPanel(direction: -1 | 1): void {
  panelYear.value += direction * (props.granularity === "year" ? 12 : 1);
}

function chooseOption(option: PeriodOption): void {
  if (props.disabled || props.readonly || option.disabled) return;
  model.value = option.value;
  panelOpen.value = false;
}

function clearValue(): void {
  if (props.disabled || props.readonly) return;
  model.value = "";
}
</script>

<template>
  <div v-if="!isDay" data-slot="root" :class="resolvedUi.root">
    <UPopover v-model:open="panelOpen" :disabled="disabled || readonly">
      <button
        type="button"
        role="combobox"
        data-slot="trigger"
        :aria-expanded="panelOpen"
        :aria-label="panelAriaLabel"
        :disabled="disabled"
        :class="[resolvedUi.trigger, triggerSize, showPeriodClear ? 'pe-9' : undefined]"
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
          :class="panelOpen ? 'rotate-180' : undefined"
          aria-hidden="true"
        />
      </button>

      <template #content>
        <div data-slot="panel" :class="resolvedUi.content">
          <div data-slot="panel-header" :class="resolvedUi.panelHeader">
            <button
              type="button"
              data-slot="panel-prev"
              :class="resolvedUi.navButton"
              :aria-label="
                granularity === 'year' ? uiConfig.form.prevDecade : uiConfig.form.prevYear
              "
              :title="granularity === 'year' ? uiConfig.form.prevDecade : uiConfig.form.prevYear"
              @click="shiftPanel(-1)"
            >
              <UIcon name="i-lucide-chevron-left" class="size-4" aria-hidden="true" />
            </button>
            <span data-slot="panel-title" :class="resolvedUi.panelTitle">{{ panelTitle }}</span>
            <button
              type="button"
              data-slot="panel-next"
              :class="resolvedUi.navButton"
              :aria-label="
                granularity === 'year' ? uiConfig.form.nextDecade : uiConfig.form.nextYear
              "
              :title="granularity === 'year' ? uiConfig.form.nextDecade : uiConfig.form.nextYear"
              @click="shiftPanel(1)"
            >
              <UIcon name="i-lucide-chevron-right" class="size-4" aria-hidden="true" />
            </button>
          </div>
          <div data-slot="panel-grid" :class="resolvedUi.grid">
            <button
              v-for="option in options"
              :key="option.key"
              type="button"
              data-slot="panel-option"
              :data-value="option.value"
              :disabled="option.disabled"
              :aria-pressed="option.active"
              :class="[resolvedUi.option, option.active ? resolvedUi.optionActive : undefined]"
              @click="chooseOption(option)"
            >
              {{ option.label }}
            </button>
          </div>
        </div>
      </template>
    </UPopover>

    <UButton
      v-if="showPeriodClear"
      icon="i-lucide-x"
      color="neutral"
      variant="ghost"
      size="xs"
      class="absolute top-1/2 right-2 -translate-y-1/2"
      :disabled="disabled || readonly"
      :aria-label="clearLabel"
      :title="clearLabel"
      data-slot="clear"
      @click.stop="clearValue"
    />
  </div>

  <UInputDate
    v-else
    :id="id"
    :model-value="selected"
    :min-value="minDate"
    :max-value="maxDate"
    :name="name"
    :locale="DATE_INPUT_LOCALE"
    :aria-label="ariaLabel"
    :size="size"
    :color="color"
    :variant="variant"
    :disabled="disabled"
    :readonly="readonly"
    :ui="inputUi"
    :class="['w-full', props.class]"
    @update:model-value="setDayValue"
  >
    <template #trailing>
      <div class="flex items-center gap-0.5" data-slot="actions">
        <UButton
          v-if="showClear"
          icon="i-lucide-x"
          color="neutral"
          variant="ghost"
          size="xs"
          :disabled="disabled || readonly"
          :aria-label="uiConfig.form.clearDate"
          :title="uiConfig.form.clearDate"
          data-slot="clear"
          @click="model = ''"
        />
        <UPopover :content="{ side: 'bottom', align: 'end' }">
          <UButton
            icon="i-lucide-calendar"
            color="neutral"
            variant="ghost"
            size="xs"
            :disabled="disabled || readonly"
            :aria-label="uiConfig.schema.selectDate"
            :title="uiConfig.schema.selectDate"
            data-slot="calendar"
          />
          <template #content="{ close }">
            <UCalendar
              class="p-2"
              prevent-deselect
              :model-value="selected"
              :min-value="minDate"
              :max-value="maxDate"
              :disabled="disabled"
              @update:model-value="
                (value: unknown) => {
                  setDayValue(value);
                  close();
                }
              "
            />
          </template>
        </UPopover>
      </div>
    </template>
  </UInputDate>
</template>
