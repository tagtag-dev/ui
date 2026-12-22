<script setup lang="ts">
/**
 * 密码输入：`UInput` 之上补充明文切换与可选强度提示。
 *
 * <p>对外仍绑定原始字符串，不改变值；切换按钮不触发表单提交，
 * 强度条按长度、大小写、数字与符号四个维度给出弱 / 中 / 强。
 */
import { computed, ref } from "vue";
import { uiConfig } from "../../config";
import type {
  ClassValue,
  ControlColor,
  ControlSize,
  InputVariant,
  PasswordStrength,
  UIProp,
} from "../../ui";

defineOptions({ inheritAttrs: false });

const model = defineModel<string>({ default: "" });

const props = withDefaults(
  defineProps<{
    placeholder?: string;
    disabled?: boolean;
    readonly?: boolean;
    size?: ControlSize;
    color?: ControlColor;
    variant?: InputVariant;
    name?: string;
    id?: string;
    autocomplete?: string;
    maxlength?: number;
    /** 显示密码强度条，默认 false。 */
    showStrength?: boolean;
    /** 隐藏明文切换按钮。 */
    hideToggle?: boolean;
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    placeholder: undefined,
    disabled: false,
    readonly: false,
    size: "md",
    color: undefined,
    variant: undefined,
    name: undefined,
    id: undefined,
    autocomplete: undefined,
    maxlength: undefined,
    showStrength: false,
    hideToggle: false,
    ui: undefined,
  },
);

const emit = defineEmits<{
  toggle: [visible: boolean];
  change: [value: string];
}>();

const visible = ref(false);

const toggleLabel = computed(() =>
  visible.value ? uiConfig.form.passwordHide : uiConfig.form.passwordShow,
);

const inputType = computed(() => (visible.value ? "text" : "password"));

const strength = computed<{
  score: number;
  label: string;
  strength: PasswordStrength | "";
}>(() => {
  const value = model.value ?? "";
  if (!value) return { score: 0, label: "", strength: "" };
  let score = 0;
  if (value.length >= 8) score += 1;
  if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score += 1;
  if (/\d/.test(value)) score += 1;
  if (/[^A-Za-z0-9]/.test(value)) score += 1;
  if (score <= 2) {
    return { score: Math.max(1, score), label: uiConfig.form.passwordWeak, strength: "weak" };
  }
  if (score === 3) {
    return { score, label: uiConfig.form.passwordMedium, strength: "medium" };
  }
  return { score, label: uiConfig.form.passwordStrong, strength: "strong" };
});

const activeBars = computed(() => {
  if (strength.value.strength === "weak") return 1;
  if (strength.value.strength === "medium") return 2;
  return 3;
});

const barClass = computed(() => {
  if (strength.value.strength === "weak") return "bg-error";
  if (strength.value.strength === "medium") return "bg-warning";
  return "bg-success";
});

function setValue(value: string | number | undefined): void {
  const next = value === undefined || value === null ? "" : String(value);
  if (next === (model.value ?? "")) return;
  model.value = next;
  emit("change", next);
}

function toggle(): void {
  if (props.disabled) return;
  visible.value = !visible.value;
  emit("toggle", visible.value);
}
</script>

<template>
  <div
    data-slot="root"
    class="w-full"
    :class="[props.class, showStrength && strength.strength ? 'space-y-1.5' : undefined]"
  >
    <UInput
      :id="id"
      :model-value="model"
      :type="inputType"
      :name="name"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readonly"
      :autocomplete="autocomplete"
      :maxlength="maxlength"
      :size="size"
      :color="color"
      :variant="variant"
      :ui="props.ui"
      class="w-full"
      v-bind="$attrs"
      @update:model-value="setValue"
    >
      <template v-if="$slots.leading" #leading>
        <slot name="leading" />
      </template>
      <template #trailing>
        <slot name="trailing" />
        <UButton
          v-if="!hideToggle"
          :icon="visible ? 'i-lucide-eye-off' : 'i-lucide-eye'"
          color="neutral"
          variant="ghost"
          size="xs"
          type="button"
          :disabled="disabled"
          :aria-label="toggleLabel"
          :title="toggleLabel"
          :aria-pressed="visible"
          data-slot="toggle"
          @click="toggle"
        />
      </template>
    </UInput>

    <div
      v-if="showStrength && strength.strength"
      data-slot="strength"
      :data-strength="strength.strength"
      class="flex items-center gap-2"
    >
      <div class="flex flex-1 gap-1" aria-hidden="true">
        <span
          v-for="bar in 3"
          :key="bar"
          data-slot="bar"
          class="h-1 flex-1 rounded-full transition-colors"
          :class="bar <= activeBars ? barClass : 'bg-elevated'"
        />
      </div>
      <span data-slot="strength-label" class="shrink-0 text-xs text-muted">
        {{ strength.label }}
      </span>
    </div>
  </div>
</template>
