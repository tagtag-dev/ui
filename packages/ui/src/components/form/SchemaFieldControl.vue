<script setup lang="ts">
/**
 * 单个 Schema 字段的控件渲染。
 *
 * <p>从 `SchemaForm` 抽出的纯控件层：只负责把 `FormFieldSchema` 映射到具体控件，
 * 并把值写回 `state`。标签、错误与布局由 `SchemaFields` 负责，容器可递归复用。
 */
import {
  CalendarDateTime,
  parseDate,
  parseTime,
  type DateValue,
  type Time,
} from "@internationalized/date";
import type { FormFieldSchema } from "../../ui";
import AmountInput from "./AmountInput.vue";
import DictSelect from "./DictSelect.vue";
import FileUpload from "./FileUpload.vue";
import PhoneInput from "./PhoneInput.vue";
import RemoteSelect from "./RemoteSelect.vue";

const props = defineProps<{
  field: FormFieldSchema;
  state: Record<string, unknown>;
  disabled: boolean;
  setValue: (value: unknown) => void;
}>();

function controlProps(field: FormFieldSchema): Record<string, unknown> {
  const base = { ...field.props };
  if (field.placeholder !== undefined) base.placeholder = field.placeholder;
  return base;
}

/** 时/分两列：左侧 00–23，右侧 00–59。 */
const HOUR_OPTIONS = Array.from({ length: 24 }, (_, index) => String(index).padStart(2, "0"));
const MINUTE_OPTIONS = Array.from({ length: 60 }, (_, index) => String(index).padStart(2, "0"));

/** 弹层打开时把当前选中项滚到可视区中间。 */
const vReveal = {
  mounted(el: HTMLElement) {
    const active = el.querySelector<HTMLElement>("[data-active]");
    if (!active) return;
    const item = active.getBoundingClientRect();
    const box = el.getBoundingClientRect();
    el.scrollTop += item.top - box.top - (box.height - item.height) / 2;
  },
};

/** 日期输入只取日期部分。 */
function datePart(field: FormFieldSchema): DateValue | null {
  const raw = String(props.state[field.name] ?? "").slice(0, 10);
  if (!raw) return null;
  try {
    return parseDate(raw);
  } catch {
    return null;
  }
}

/** 日期+时间单框的值：把 `YYYY-MM-DDTHH:mm` 还原成带分钟的日期时间。 */
function dateTimeValue(field: FormFieldSchema): DateValue | null {
  const raw = String(props.state[field.name] ?? "");
  if (!raw) return null;
  try {
    const date = parseDate(raw.slice(0, 10));
    const text = raw.includes("T") ? raw.slice(11, 16) : "00:00";
    const time = parseTime(text);
    return new CalendarDateTime(date.year, date.month, date.day, time.hour, time.minute);
  } catch {
    return null;
  }
}

function todayText(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

/** 时间输入只取时间部分，兼容 `HH:mm` 与 `YYYY-MM-DDTHH:mm`。 */
function timePart(field: FormFieldSchema): Time | null {
  const raw = String(props.state[field.name] ?? "");
  const text = raw.includes("T") ? raw.slice(11, 16) : raw.slice(0, 5);
  if (!text) return null;
  try {
    return parseTime(text);
  } catch {
    return null;
  }
}

/** 当前时间文本，用于高亮时间列表。 */
function timeText(field: FormFieldSchema): string {
  const raw = String(props.state[field.name] ?? "");
  const text = raw.includes("T") ? raw.slice(11, 16) : raw.slice(0, 5);
  return /^\d{2}:\d{2}$/.test(text) ? text : "";
}

function hourText(field: FormFieldSchema): string {
  return timeText(field).slice(0, 2);
}

function minuteText(field: FormFieldSchema): string {
  return timeText(field).slice(3, 5);
}

/** 只改小时，保留当前分钟；没有值时从 00:00 起。 */
function setHour(field: FormFieldSchema, hour: string): void {
  const minute = (timeText(field) || "00:00").slice(3, 5);
  setTimePart(field, `${hour}:${minute}`);
}

/** 只改分钟，保留当前小时。 */
function setMinute(field: FormFieldSchema, minute: string): void {
  const hour = (timeText(field) || "00:00").slice(0, 2);
  setTimePart(field, `${hour}:${minute}`);
}

/** 写回日期部分；`datetime` 保留已选时间。 */
function setDatePart(field: FormFieldSchema, value: unknown): void {
  if (!value) {
    props.setValue("");
    return;
  }
  const date = String(value).slice(0, 10);
  if (field.widget !== "datetime") {
    props.setValue(date);
    return;
  }
  const raw = String(props.state[field.name] ?? "");
  const time = raw.includes("T")
    ? raw.slice(11, 16)
    : /^\d{2}:\d{2}/.test(raw)
      ? raw.slice(0, 5)
      : "00:00";
  props.setValue(`${date}T${time}`);
}

/** 单框日期+时间写回，保持 `YYYY-MM-DDTHH:mm`。 */
function setDateTimeValue(value: unknown): void {
  if (!value) {
    props.setValue("");
    return;
  }
  const text = String(value);
  const date = text.slice(0, 10);
  const time = text.includes("T") && text.length >= 16 ? text.slice(11, 16) : "00:00";
  props.setValue(`${date}T${time}`);
}

/** 写回时间部分；`datetime` 保留已选日期，未选日期时落到今天。 */
function setTimePart(field: FormFieldSchema, value: unknown): void {
  const time = value ? String(value).slice(0, 5) : "";
  if (field.widget !== "datetime") {
    props.setValue(time);
    return;
  }
  const date = String(props.state[field.name] ?? "").slice(0, 10) || todayText();
  props.setValue(time ? `${date}T${time}` : date);
}

/** 日期/时间控件不接受原生的 `placeholder`/`min`/`max`，转成组件自己的属性。 */
function temporalProps(
  field: FormFieldSchema,
  part: "date" | "time" | "datetime",
): Record<string, unknown> {
  const { min, max, placeholder: _placeholder, ...rest } = controlProps(field);
  const edge = (raw: unknown) => {
    if (typeof raw !== "string" || !raw) return null;
    try {
      if (part === "time") return parseTime(raw.slice(-5));
      const date = parseDate(raw.slice(0, 10));
      if (part === "date") return date;
      const time = parseTime(raw.includes("T") ? raw.slice(11, 16) : "00:00");
      return new CalendarDateTime(date.year, date.month, date.day, time.hour, time.minute);
    } catch {
      return null;
    }
  };
  const minValue = edge(min);
  const maxValue = edge(max);
  if (minValue) rest.minValue = minValue;
  if (maxValue) rest.maxValue = maxValue;
  return rest;
}
</script>

<template>
  <UInput
    v-if="!field.widget || field.widget === 'input' || field.widget === 'color'"
    v-bind="controlProps(field)"
    class="w-full"
    :type="field.widget === 'color' ? 'color' : 'text'"
    :model-value="state[field.name] as string | number | undefined"
    :disabled="disabled"
    @update:model-value="(v: unknown) => setValue(v)"
  />
  <div
    v-else-if="field.widget === 'date' || field.widget === 'time' || field.widget === 'datetime'"
    class="w-full"
  >
    <UInputDate
      v-if="field.widget === 'datetime'"
      v-bind="temporalProps(field, 'datetime')"
      class="w-full"
      granularity="minute"
      :model-value="dateTimeValue(field)"
      :disabled="disabled"
      @update:model-value="(v: unknown) => setDateTimeValue(v)"
    >
      <template #trailing>
        <UPopover :content="{ side: 'bottom', align: 'end' }">
          <UButton
            icon="i-lucide-calendar-clock"
            color="neutral"
            variant="ghost"
            size="xs"
            aria-label="选择日期和时间"
          />
          <template #content="{ close }">
            <div class="flex flex-col">
              <div class="flex flex-col sm:flex-row">
                <UCalendar
                  class="p-2"
                  prevent-deselect
                  :model-value="datePart(field)"
                  :disabled="disabled"
                  @update:model-value="(v: unknown) => setDatePart(field, v)"
                />
                <div class="flex shrink-0 border-t border-default sm:border-s sm:border-t-0">
                  <div class="flex w-20 flex-col">
                    <div class="border-b border-default py-1 text-center text-10 text-muted">
                      时
                    </div>
                    <div v-reveal class="flex max-h-56 flex-col gap-1 overflow-y-auto p-1.5">
                      <UButton
                        v-for="hour in HOUR_OPTIONS"
                        :key="hour"
                        :label="hour"
                        :aria-label="`${hour} 时`"
                        size="xs"
                        block
                        class="justify-center font-mono"
                        :data-active="hour === hourText(field) || undefined"
                        :color="hour === hourText(field) ? 'primary' : 'neutral'"
                        :variant="hour === hourText(field) ? 'soft' : 'ghost'"
                        @click="setHour(field, hour)"
                      />
                    </div>
                  </div>
                  <div class="flex w-20 flex-col border-s border-default">
                    <div class="border-b border-default py-1 text-center text-10 text-muted">
                      分
                    </div>
                    <div v-reveal class="flex max-h-56 flex-col gap-1 overflow-y-auto p-1.5">
                      <UButton
                        v-for="minute in MINUTE_OPTIONS"
                        :key="minute"
                        :label="minute"
                        :aria-label="`${minute} 分`"
                        size="xs"
                        block
                        class="justify-center font-mono"
                        :data-active="minute === minuteText(field) || undefined"
                        :color="minute === minuteText(field) ? 'primary' : 'neutral'"
                        :variant="minute === minuteText(field) ? 'soft' : 'ghost'"
                        @click="setMinute(field, minute)"
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div class="flex justify-end border-t border-default p-1.5">
                <UButton size="xs" variant="soft" label="完成" @click="close()" />
              </div>
            </div>
          </template>
        </UPopover>
      </template>
    </UInputDate>
    <UInputDate
      v-else-if="field.widget === 'date'"
      v-bind="temporalProps(field, 'date')"
      class="w-full"
      :model-value="datePart(field)"
      :disabled="disabled"
      @update:model-value="(v: unknown) => setDatePart(field, v)"
    >
      <template #trailing>
        <UPopover :content="{ side: 'bottom', align: 'end' }">
          <UButton
            icon="i-lucide-calendar"
            color="neutral"
            variant="ghost"
            size="xs"
            aria-label="选择日期"
          />
          <template #content="{ close }">
            <UCalendar
              class="p-2"
              prevent-deselect
              :model-value="datePart(field)"
              :disabled="disabled"
              @update:model-value="
                (v: unknown) => {
                  setDatePart(field, v);
                  close();
                }
              "
            />
          </template>
        </UPopover>
      </template>
    </UInputDate>
    <UInputTime
      v-else
      v-bind="temporalProps(field, 'time')"
      class="w-full"
      :model-value="timePart(field)"
      :disabled="disabled"
      @update:model-value="(v: unknown) => setTimePart(field, v)"
    >
      <template #trailing>
        <UPopover :content="{ side: 'bottom', align: 'end' }">
          <UButton
            icon="i-lucide-clock"
            color="neutral"
            variant="ghost"
            size="xs"
            aria-label="选择时间"
          />
          <template #content="{ close }">
            <div class="flex flex-col">
              <div class="flex">
                <div class="flex w-20 flex-col">
                  <div class="border-b border-default py-1 text-center text-10 text-muted">时</div>
                  <div v-reveal class="flex max-h-56 flex-col gap-1 overflow-y-auto p-1.5">
                    <UButton
                      v-for="hour in HOUR_OPTIONS"
                      :key="hour"
                      :label="hour"
                      :aria-label="`${hour} 时`"
                      size="xs"
                      block
                      class="justify-center font-mono"
                      :data-active="hour === hourText(field) || undefined"
                      :color="hour === hourText(field) ? 'primary' : 'neutral'"
                      :variant="hour === hourText(field) ? 'soft' : 'ghost'"
                      @click="setHour(field, hour)"
                    />
                  </div>
                </div>
                <div class="flex w-20 flex-col border-s border-default">
                  <div class="border-b border-default py-1 text-center text-10 text-muted">分</div>
                  <div v-reveal class="flex max-h-56 flex-col gap-1 overflow-y-auto p-1.5">
                    <UButton
                      v-for="minute in MINUTE_OPTIONS"
                      :key="minute"
                      :label="minute"
                      :aria-label="`${minute} 分`"
                      size="xs"
                      block
                      class="justify-center font-mono"
                      :data-active="minute === minuteText(field) || undefined"
                      :color="minute === minuteText(field) ? 'primary' : 'neutral'"
                      :variant="minute === minuteText(field) ? 'soft' : 'ghost'"
                      @click="setMinute(field, minute)"
                    />
                  </div>
                </div>
              </div>
              <div class="flex justify-end border-t border-default p-1.5">
                <UButton size="xs" variant="soft" label="完成" @click="close()" />
              </div>
            </div>
          </template>
        </UPopover>
      </template>
    </UInputTime>
  </div>
  <UInputNumber
    v-else-if="field.widget === 'number'"
    v-bind="controlProps(field)"
    class="w-full"
    :model-value="state[field.name] as number | null"
    :disabled="disabled"
    @update:model-value="(v: number | null) => setValue(v)"
  />
  <UTextarea
    v-else-if="field.widget === 'textarea'"
    v-bind="controlProps(field)"
    class="w-full"
    :model-value="state[field.name] as string | undefined"
    :disabled="disabled"
    @update:model-value="(v: unknown) => setValue(v)"
  />
  <USelectMenu
    v-else-if="field.widget === 'select'"
    v-bind="controlProps(field)"
    class="w-full"
    :items="field.options ?? []"
    value-key="value"
    :model-value="state[field.name] as string | undefined"
    :disabled="disabled"
    @update:model-value="(v: unknown) => setValue(v)"
  />
  <RemoteSelect
    v-else-if="field.widget === 'remote'"
    v-bind="controlProps(field)"
    class="w-full"
    :model-value="state[field.name]"
    :disabled="disabled"
    @update:model-value="(v: unknown) => setValue(v)"
  />
  <USwitch
    v-else-if="field.widget === 'switch'"
    v-bind="controlProps(field)"
    :model-value="Boolean(state[field.name])"
    :disabled="disabled"
    @update:model-value="(v: unknown) => setValue(v)"
  />
  <UCheckbox
    v-else-if="field.widget === 'checkbox'"
    v-bind="controlProps(field)"
    :model-value="Boolean(state[field.name])"
    :disabled="disabled"
    @update:model-value="(v: unknown) => setValue(v)"
  />
  <URadioGroup
    v-else-if="field.widget === 'radio'"
    v-bind="controlProps(field)"
    :items="field.options ?? []"
    :model-value="state[field.name] as string | undefined"
    :disabled="disabled"
    @update:model-value="(v: unknown) => setValue(v)"
  />
  <USlider
    v-else-if="field.widget === 'slider'"
    v-bind="controlProps(field)"
    :model-value="Number(state[field.name] ?? 0)"
    :disabled="disabled"
    @update:model-value="(v: number | number[] | undefined) => setValue(v ?? 0)"
  />
  <UInputTags
    v-else-if="field.widget === 'tags'"
    v-bind="controlProps(field)"
    class="w-full"
    :model-value="(state[field.name] as string[] | undefined) ?? []"
    :disabled="disabled"
    @update:model-value="(v: string[]) => setValue(v)"
  />
  <UInputRating
    v-else-if="field.widget === 'rating'"
    v-bind="controlProps(field)"
    :model-value="Number(state[field.name] ?? 0)"
    :disabled="disabled"
    @update:model-value="(v: number) => setValue(v)"
  />
  <AmountInput
    v-else-if="field.widget === 'amount'"
    v-bind="controlProps(field)"
    class="w-full"
    :model-value="state[field.name] as number | null"
    :disabled="disabled"
    @update:model-value="(v: unknown) => setValue(v)"
  />
  <FileUpload
    v-else-if="field.widget === 'file'"
    v-bind="controlProps(field)"
    class="w-full"
    :model-value="state[field.name] as File | File[] | null"
    :disabled="disabled"
    @update:model-value="(v: unknown) => setValue(v)"
  />
  <PhoneInput
    v-else-if="field.widget === 'phone'"
    v-bind="controlProps(field)"
    class="w-full"
    :model-value="(state[field.name] as string | null | undefined) ?? ''"
    :disabled="disabled"
    @update:model-value="(v: unknown) => setValue(v)"
  />
  <DictSelect
    v-else-if="field.widget === 'dict'"
    v-bind="controlProps(field)"
    class="w-full"
    :dict="field.dict ?? []"
    :model-value="state[field.name]"
    :disabled="disabled"
    @update:model-value="(v: unknown) => setValue(v)"
  />
</template>
