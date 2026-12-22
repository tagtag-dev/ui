<script setup lang="ts">
/**
 * 日历：月视图日期选择，支持区间约束与自定义禁用。
 *
 * <p>提供上/下月切换、「回到今天」与 6×7 网格；周起始、区域语言可配置。
 * 值类型为 `@internationalized/date` 的 `CalendarDate`，选中时抛出同一类型。
 */
import { computed, shallowRef, watch } from "vue";
import {
  getLocalTimeZone,
  isSameDay,
  startOfMonth,
  today,
  type CalendarDate,
} from "@internationalized/date";
import { resolveUi, type ClassValue, type UIProp } from "../../ui";
import { uiConfig } from "../../config";
import {
  buildCalendarDays,
  calendarWeekdays,
  formatCalendarMonth,
  isDateDisabled,
  type CalendarCell,
} from "./calendar";

const model = defineModel<CalendarDate | null>({ default: null });

const props = withDefaults(
  defineProps<{
    /** 区域语言，用于月份与星期文案。 */
    locale?: string;
    /** 一周起始：0 = 周日，1 = 周一。 */
    firstDayOfWeek?: number;
    /** 可选最早日期。 */
    min?: CalendarDate;
    /** 可选最晚日期。 */
    max?: CalendarDate;
    /** 自定义禁用规则。 */
    disabledDate?: (date: CalendarDate) => boolean;
    /** 是否展示「今天」快捷按钮。 */
    showToday?: boolean;
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    locale: "zh-CN",
    firstDayOfWeek: 1,
    min: undefined,
    max: undefined,
    disabledDate: undefined,
    showToday: true,
    ui: undefined,
  },
);

const emit = defineEmits<{
  change: [date: CalendarDate];
  select: [date: CalendarDate];
  "month-change": [month: CalendarDate];
}>();

const selectedDate = computed(() => model.value);
const todayDate = today(getLocalTimeZone());
// CalendarDate 含私有字段，用 ref 的深层解包会丢掉类身份，导致传参/事件类型不匹配。
const viewDate = shallowRef<CalendarDate>(startOfMonth(selectedDate.value ?? todayDate));

watch(selectedDate, (date) => {
  if (date) viewDate.value = startOfMonth(date);
});

const days = computed(() => buildCalendarDays(viewDate.value, props.firstDayOfWeek));
const weekdays = computed(() => calendarWeekdays(props.locale, props.firstDayOfWeek));
const title = computed(() => formatCalendarMonth(viewDate.value, props.locale));

const disabledOptions = computed(() => ({
  min: props.min,
  max: props.max,
  disabledDate: props.disabledDate,
}));

const resolvedUi = computed(() =>
  resolveUi(
    {
      root: "w-full select-none rounded-lg border border-default bg-default p-3",
      header: "mb-2 flex items-center justify-between gap-2",
      title: "text-sm font-medium text-highlighted",
      nav: "flex items-center gap-1",
      navButton:
        "grid size-7 place-items-center rounded-md text-muted transition-colors hover:bg-elevated hover:text-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30",
      weekdays: "grid grid-cols-7 gap-1",
      weekday: "grid h-7 place-items-center text-xs font-medium text-dimmed",
      grid: "mt-1 grid grid-cols-7 gap-1",
      cell: "grid h-8 place-items-center rounded-md text-sm text-default transition-colors hover:bg-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30",
      outside: "text-dimmed/70",
      today: "font-semibold text-primary",
      selected: "bg-primary font-medium text-inverted hover:bg-primary",
      disabled: "cursor-not-allowed opacity-40 hover:bg-transparent",
    },
    props.ui,
    props.class,
  ),
);

function isDisabled(cell: CalendarCell): boolean {
  return isDateDisabled(cell.date, disabledOptions.value);
}

function isSelected(cell: CalendarCell): boolean {
  return Boolean(selectedDate.value && isSameDay(cell.date, selectedDate.value));
}

function isToday(cell: CalendarCell): boolean {
  return isSameDay(cell.date, todayDate);
}

function cellClass(cell: CalendarCell): ClassValue {
  return [
    resolvedUi.value.cell,
    !cell.inMonth ? resolvedUi.value.outside : "",
    isToday(cell) ? resolvedUi.value.today : "",
    isSelected(cell) ? resolvedUi.value.selected : "",
    isDisabled(cell) ? resolvedUi.value.disabled : "",
  ];
}

function select(cell: CalendarCell): void {
  if (isDisabled(cell)) return;
  model.value = cell.date;
  emit("change", cell.date);
  emit("select", cell.date);
}

function shiftMonth(amount: number): void {
  viewDate.value = viewDate.value.add({ months: amount });
  emit("month-change", viewDate.value);
}

function goToday(): void {
  const current = today(getLocalTimeZone());
  viewDate.value = startOfMonth(current);
  emit("month-change", viewDate.value);
  if (!isDateDisabled(current, disabledOptions.value)) {
    model.value = current;
    emit("change", current);
    emit("select", current);
  }
}
</script>

<template>
  <div data-slot="root" :class="resolvedUi.root">
    <div data-slot="header" :class="resolvedUi.header">
      <p data-slot="title" :class="resolvedUi.title">{{ title }}</p>
      <div data-slot="nav" :class="resolvedUi.nav">
        <button
          type="button"
          data-slot="prev"
          :aria-label="uiConfig.calendar.previousMonth"
          :class="resolvedUi.navButton"
          @click="shiftMonth(-1)"
        >
          <UIcon name="i-lucide-chevron-left" class="size-4" />
        </button>
        <button
          v-if="showToday"
          type="button"
          data-slot="today"
          :aria-label="uiConfig.calendar.today"
          :class="resolvedUi.navButton"
          @click="goToday"
        >
          <UIcon name="i-lucide-calendar-days" class="size-4" />
        </button>
        <button
          type="button"
          data-slot="next"
          :aria-label="uiConfig.calendar.nextMonth"
          :class="resolvedUi.navButton"
          @click="shiftMonth(1)"
        >
          <UIcon name="i-lucide-chevron-right" class="size-4" />
        </button>
      </div>
    </div>

    <div data-slot="weekdays" :class="resolvedUi.weekdays" aria-hidden="true">
      <span v-for="(weekday, index) in weekdays" :key="index" :class="resolvedUi.weekday">
        {{ weekday }}
      </span>
    </div>

    <div data-slot="grid" role="grid" :class="resolvedUi.grid">
      <button
        v-for="cell in days"
        :key="cell.key"
        type="button"
        role="gridcell"
        data-slot="cell"
        :data-in-month="cell.inMonth ? 'true' : 'false'"
        :data-selected="isSelected(cell) ? 'true' : 'false'"
        :data-today="isToday(cell) ? 'true' : 'false'"
        :disabled="isDisabled(cell)"
        :aria-selected="isSelected(cell) ? 'true' : 'false'"
        :aria-label="cell.key"
        :class="cellClass(cell)"
        @click="select(cell)"
      >
        {{ cell.day }}
      </button>
    </div>
  </div>
</template>
