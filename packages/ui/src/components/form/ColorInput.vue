<script setup lang="ts">
/**
 * 颜色输入：字符串双向绑定，支持直接输入与 `UColorPicker` 弹层取色。
 *
 * <p>负责把空值统一成空字符串，并提供预设色板与清空按钮；取色器关闭后
 * 仍保留输入框中的任意合法 CSS 颜色文本。
 */
import { computed, ref } from "vue";
import { uiConfig } from "../../config";
import {
  resolveUi,
  type ClassValue,
  type ColorFormat,
  type ControlColor,
  type ControlSize,
  type InputVariant,
  type UIProp,
} from "../../ui";

defineOptions({ inheritAttrs: false });

const model = defineModel<string>({ default: "" });

const props = withDefaults(
  defineProps<{
    /** 预设色板，传空数组隐藏；默认提供一组常用语义色。 */
    presets?: string[];
    /** 取色器输出格式，默认 hex。 */
    format?: ColorFormat;
    placeholder?: string;
    clearable?: boolean;
    disabled?: boolean;
    size?: ControlSize;
    color?: ControlColor;
    variant?: InputVariant;
    name?: string;
    id?: string;
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    presets: () => [
      "#2563eb",
      "#7c3aed",
      "#db2777",
      "#dc2626",
      "#ea580c",
      "#ca8a04",
      "#16a34a",
      "#0d9488",
      "#0284c7",
      "#475569",
    ],
    format: "hex",
    placeholder: undefined,
    clearable: true,
    disabled: false,
    size: "md",
    color: undefined,
    variant: undefined,
    name: undefined,
    id: undefined,
    ui: undefined,
  },
);

const emit = defineEmits<{
  change: [value: string];
  clear: [];
}>();

const open = ref(false);
const placeholderText = computed(() => props.placeholder ?? uiConfig.form.colorPlaceholder);
const showClear = computed(() => props.clearable && !props.disabled && Boolean(model.value));

const resolvedUi = computed(() =>
  resolveUi(
    {
      root: "relative",
      trigger:
        "relative size-5 shrink-0 rounded-full border border-default shadow-inner outline-none transition-shadow after:absolute after:-inset-1 after:content-[''] focus-visible:ring-2 focus-visible:ring-primary/30 disabled:cursor-not-allowed disabled:opacity-50",
      content: "w-auto p-0",
      presets: "grid grid-cols-6 gap-1.5 border-t border-default p-2",
      preset:
        "size-6 rounded-md border border-default outline-none transition-transform hover:scale-110 focus-visible:ring-2 focus-visible:ring-primary/30",
    },
    props.ui,
    props.class,
  ),
);

function commit(value: string): void {
  const next = value ?? "";
  if (next !== (model.value ?? "")) {
    model.value = next;
    emit("change", next);
  }
}

function setText(value: string | number | undefined): void {
  if (props.disabled) return;
  commit(value === undefined || value === null ? "" : String(value));
}

function onPick(value: string | undefined): void {
  if (props.disabled) return;
  commit(value ?? "");
}

function applyPreset(color: string): void {
  if (props.disabled) return;
  commit(color);
  open.value = false;
}

function clear(): void {
  if (!showClear.value) return;
  model.value = "";
  open.value = false;
  emit("change", "");
  emit("clear");
}
</script>

<template>
  <div data-slot="root" :class="resolvedUi.root">
    <UInput
      :id="id"
      :model-value="model"
      :name="name"
      :placeholder="placeholderText"
      :disabled="disabled"
      :size="size"
      :color="color"
      :variant="variant"
      class="w-full"
      v-bind="$attrs"
      @update:model-value="setText"
    >
      <template #leading>
        <UPopover v-model:open="open" :disabled="disabled">
          <button
            type="button"
            data-slot="trigger"
            :aria-label="uiConfig.form.colorPicker"
            :title="uiConfig.form.colorPicker"
            :disabled="disabled"
            :class="resolvedUi.trigger"
            :style="{ backgroundColor: model || 'transparent' }"
          />
          <template #content>
            <div data-slot="content" :class="resolvedUi.content">
              <UColorPicker
                :model-value="model || undefined"
                :format="format"
                :disabled="disabled"
                @update:model-value="onPick"
              />
              <div v-if="presets.length" data-slot="presets" :class="resolvedUi.presets">
                <button
                  v-for="color in presets"
                  :key="color"
                  type="button"
                  data-slot="preset"
                  :data-color="color"
                  :aria-label="`${uiConfig.form.colorPreset} ${color}`"
                  :title="color"
                  :class="[
                    resolvedUi.preset,
                    color.toLowerCase() === (model || '').toLowerCase()
                      ? 'ring-2 ring-primary/40'
                      : undefined,
                  ]"
                  :style="{ backgroundColor: color }"
                  @click="applyPreset(color)"
                />
              </div>
            </div>
          </template>
        </UPopover>
      </template>

      <template #trailing>
        <UButton
          v-if="showClear"
          icon="i-lucide-x"
          color="neutral"
          variant="ghost"
          size="xs"
          :aria-label="uiConfig.common.clear"
          :title="uiConfig.common.clear"
          data-slot="clear"
          @click="clear"
        />
      </template>
    </UInput>
  </div>
</template>
