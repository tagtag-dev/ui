<script setup lang="ts">
import UIcon from "@nuxt/ui/components/Icon.vue";
import UInput from "@nuxt/ui/components/Input.vue";
import USwitch from "@nuxt/ui/components/Switch.vue";

defineProps<{
  title?: string;
  fieldCount?: number;
  containerCount?: number;
  showGuides?: boolean;
}>();

const emit = defineEmits<{
  "update-page": [title: string];
  "update-guides": [value: boolean];
}>();

function onPageTitle(value: string | number): void {
  emit("update-page", String(value ?? ""));
}

function setGuides(value: boolean): void {
  emit("update-guides", Boolean(value));
}
</script>

<template>
  <div class="flex h-full flex-col gap-4">
    <div class="flex items-start gap-2.5">
      <span
        class="flex size-9 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-primary/10 to-primary/5 text-primary ring-1 ring-primary/15"
      >
        <UIcon name="i-lucide-layout-template" class="size-4" />
      </span>
      <div class="min-w-0 flex-1">
        <p class="text-sm font-semibold text-highlighted">页面设置</p>
        <p class="text-11 leading-5 text-muted">未选中字段时，在这里调整整张表单。</p>
      </div>
    </div>

    <section class="space-y-1">
      <span class="text-11 font-medium text-muted">表单标题</span>
      <UInput
        :model-value="title ?? ''"
        size="xs"
        placeholder="未命名表单"
        @update:model-value="onPageTitle"
      />
    </section>

    <section class="space-y-2 rounded-xl border border-default bg-elevated/40 p-3">
      <div class="flex items-center justify-between">
        <span class="text-11 font-semibold text-highlighted">24 栅格</span>
        <span class="rounded-md bg-primary/10 px-1.5 py-0.5 text-10 font-medium text-primary">
          统一布局
        </span>
      </div>
      <p class="text-11 leading-5 text-muted">
        页面与容器都按 24 栅格排布。拖拽画布中字段或容器右缘调整宽度并自动吸附 1–24
        栅格；双击手柄恢复整行，拖动中按 Esc 取消。
      </p>
      <div class="grid grid-cols-3 gap-1 text-center text-10 text-dimmed">
        <span class="rounded-md bg-default px-1.5 py-1">{{ fieldCount ?? 0 }} 个字段</span>
        <span class="rounded-md bg-default px-1.5 py-1">{{ containerCount ?? 0 }} 个容器</span>
        <span class="rounded-md bg-default px-1.5 py-1">移动端单列</span>
      </div>
      <label
        class="flex cursor-pointer items-center justify-between gap-2 rounded-lg bg-default px-2 py-1.5"
      >
        <span class="flex items-center gap-1.5 text-11 text-muted">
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
      <p class="text-11 font-medium text-muted">布局小贴士</p>
      <p class="text-11 leading-5 text-muted">
        顶层与容器内部共用同一套 24 栅格，字段宽度按比例分配，例如 12 即占半行；拖拽时按 Esc
        取消，手柄上可用 ← / → 微调。
      </p>
      <p class="text-11 leading-5 text-muted">
        窄屏下自动回退为单列，可先在预览里切到「手机」确认效果。
      </p>
    </div>
  </div>
</template>
