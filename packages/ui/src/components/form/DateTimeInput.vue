<script setup lang="ts">
/**
 * 日期时间输入：对外用 `YYYY-MM-DDTHH:mm`（或空格分隔）字符串双向绑定。
 *
 * <p>内部包装 `UInputDate`（`granularity="minute"`）与日期时间弹层
 * （日历 + 时/分列表），支持 `min` / `max` 约束、一键清空；选日期保留已选时间，
 * 选时/分保留已选日期（未选日期时落到今天）。
 */
import { computed } from "vue";
import { uiConfig } from "../../config";
import {
  resolveUi,
  type ClassValue,
  type ControlColor,
  type ControlSize,
  type InputVariant,
  type UIProp,
} from "../../ui";
import {
  DATE_INPUT_LOCALE,
  DATETIME_SEGMENT_UI,
  toCalendarDate,
  toCalendarDateTime,
  toDateTimeString,
  toTimeString,
} from "./temporal";
import SchemaTimeColumns from "./SchemaTimeColumns.vue";

const model = defineModel<string>({ default: "" });

const props = withDefaults(
  defineProps<{
    /** 可选最早时刻，接受 `YYYY-MM-DDTHH:mm` / `YYYY-MM-DD` / `Date`。 */
    min?: string | Date;
    /** 可选最晚时刻，接受 `YYYY-MM-DDTHH:mm` / `YYYY-MM-DD` / `Date`。 */
    max?: string | Date;
    /** 输出格式：`iso` → `YYYY-MM-DDTHH:mm`，`space` → `YYYY-MM-DD HH:mm`。 */
    format?: "iso" | "space";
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
    min: undefined,
    max: undefined,
    format: "iso",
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

const separator = computed<"T" | " ">(() => (props.format === "space" ? " " : "T"));

const selected = computed(() => toCalendarDateTime(model.value) ?? undefined);
const datePart = computed(() => toCalendarDate(model.value) ?? undefined);
const minValue = computed(() => toCalendarDateTime(props.min) ?? undefined);
const maxValue = computed(() => toCalendarDateTime(props.max) ?? undefined);
const minDate = computed(() => toCalendarDate(props.min) ?? undefined);
const maxDate = computed(() => toCalendarDate(props.max) ?? undefined);
const showClear = computed(() => props.clearable && !!selected.value);

const timeText = computed(() => toTimeString(model.value));
const hourText = computed(() => timeText.value.slice(0, 2));
const minuteText = computed(() => timeText.value.slice(3, 5));

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

function todayText(): string {
  const now = new Date();
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

const inputUi = computed<UIProp>(() =>
  resolveUi(
    {
      ...DATETIME_SEGMENT_UI,
      base: [DATETIME_SEGMENT_UI.base, showClear.value ? "pe-16" : undefined],
    },
    props.ui,
  ),
);

function setValue(value: unknown): void {
  model.value = toDateTimeString(value, separator.value);
}

/** 日历只选日期：保留当前已选时间，未选时间时按 00:00 处理。 */
function setDate(value: unknown): void {
  const date = toCalendarDate(value);
  if (!date) {
    model.value = "";
    return;
  }
  const time = toTimeString(model.value) || "00:00";
  model.value = `${date.year}-${pad(date.month)}-${pad(date.day)}${separator.value}${time}`;
}

/** 写回时/分：保留已选日期，未选日期时落到今天。 */
function writeTime(hour: string, minute: string): void {
  const date = datePart.value;
  const dateText = date ? `${date.year}-${pad(date.month)}-${pad(date.day)}` : todayText();
  model.value = `${dateText}${separator.value}${hour}:${minute}`;
}

function setHour(hour: string): void {
  writeTime(hour, minuteText.value || "00");
}

function setMinute(minute: string): void {
  writeTime(hourText.value || "00", minute);
}
</script>

<template>
  <UInputDate
    :id="id"
    :model-value="selected"
    :min-value="minValue"
    :max-value="maxValue"
    :name="name"
    :locale="DATE_INPUT_LOCALE"
    granularity="minute"
    :hour-cycle="24"
    :size="size"
    :color="color"
    :variant="variant"
    :disabled="disabled"
    :readonly="readonly"
    :ui="inputUi"
    :class="['w-full', props.class]"
    @update:model-value="setValue"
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
          :aria-label="uiConfig.form.clearDateTime"
          :title="uiConfig.form.clearDateTime"
          data-slot="clear"
          @click="model = ''"
        />
        <UPopover :content="{ side: 'bottom', align: 'end' }">
          <UButton
            icon="i-lucide-calendar-clock"
            color="neutral"
            variant="ghost"
            size="xs"
            :disabled="disabled || readonly"
            :aria-label="uiConfig.schema.selectDateTime"
            :title="uiConfig.schema.selectDateTime"
            data-slot="calendar"
          />
          <template #content="{ close }">
            <div class="flex flex-col">
              <div class="flex flex-col sm:flex-row" data-slot="panel">
                <UCalendar
                  class="p-2"
                  prevent-deselect
                  :model-value="datePart"
                  :min-value="minDate"
                  :max-value="maxDate"
                  :disabled="disabled"
                  @update:model-value="setDate"
                />
                <div
                  class="flex shrink-0 border-t border-default sm:border-s sm:border-t-0"
                  data-slot="time-columns"
                >
                  <SchemaTimeColumns
                    :hour="hourText"
                    :minute="minuteText"
                    @update:hour="setHour"
                    @update:minute="setMinute"
                  />
                </div>
              </div>
              <div class="flex justify-end border-t border-default p-1.5" data-slot="panel-footer">
                <UButton
                  size="xs"
                  variant="soft"
                  :label="uiConfig.schema.done"
                  data-slot="done"
                  @click="close()"
                />
              </div>
            </div>
          </template>
        </UPopover>
      </div>
    </template>
  </UInputDate>
</template>
