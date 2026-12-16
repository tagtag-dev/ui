<script setup lang="ts">
import { computed, reactive, ref, watch } from "vue";
import UButton from "@nuxt/ui/components/Button.vue";
import UInput from "@nuxt/ui/components/Input.vue";
import type { FormFieldSchema } from "@tagjs/ui/form";
import { SchemaForm } from "@tagjs/ui/form";
import type { DesignField, SchemaRule, WidgetValueType } from "../types";
import { fromRuleDraft, ruleFieldsFor, toRuleDraft, type RuleDraft } from "../inspector";
import DesignerCondition from "./DesignerCondition.vue";

const props = defineProps<{
  field: DesignField | null;
  fields: FormFieldSchema[];
  valueType?: WidgetValueType;
  propFields?: FormFieldSchema[];
  siblings?: DesignField[];
}>();

const emit = defineEmits<{
  update: [patch: Partial<Omit<DesignField, "key">>, tag?: string];
  remove: [];
  duplicate: [];
  shift: [delta: number];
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
</script>

<template>
  <div v-if="!field" class="py-10 text-center text-sm text-muted">选中字段后在此配置属性</div>
  <div v-else class="space-y-5">
    <section>
      <p class="mb-2 text-[11px] font-semibold tracking-wide text-dimmed uppercase">基础属性</p>
      <SchemaForm :state="state" :fields="fields" :show-footer="false" @change="onChange" />
    </section>

    <section v-if="valueType === 'choice'">
      <div class="mb-2 flex items-center justify-between">
        <p class="text-[11px] font-semibold tracking-wide text-dimmed uppercase">选项</p>
        <span class="text-[11px] text-dimmed">{{ options.length }} 项</span>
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
      <p class="mb-2 text-[11px] font-semibold tracking-wide text-dimmed uppercase">控件属性</p>
      <SchemaForm
        :state="extraState"
        :fields="extraFields"
        :show-footer="false"
        @change="onExtraChange"
      />
    </section>

    <section v-if="validationFields.length > 0">
      <p class="mb-2 text-[11px] font-semibold tracking-wide text-dimmed uppercase">校验</p>
      <SchemaForm
        :state="ruleState"
        :fields="validationFields"
        :show-footer="false"
        @change="onRuleChange"
      />
    </section>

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

    <div class="grid grid-cols-2 gap-1.5 border-t border-default pt-3">
      <UButton
        icon="i-lucide-arrow-up"
        label="上移"
        color="neutral"
        variant="soft"
        size="xs"
        block
        @click="emit('shift', -1)"
      />
      <UButton
        icon="i-lucide-arrow-down"
        label="下移"
        color="neutral"
        variant="soft"
        size="xs"
        block
        @click="emit('shift', 1)"
      />
      <UButton
        icon="i-lucide-copy"
        label="复制"
        color="neutral"
        variant="soft"
        size="xs"
        block
        @click="emit('duplicate')"
      />
      <UButton
        icon="i-lucide-trash-2"
        label="删除"
        color="error"
        variant="soft"
        size="xs"
        block
        @click="emit('remove')"
      />
    </div>
  </div>
</template>
