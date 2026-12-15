<script setup lang="ts">
withDefaults(
  defineProps<{
    title?: string;
    rows: {
      prop: string;
      type: string;
      default?: string;
      description: string;
    }[];
  }>(),
  { title: "API" },
);
</script>

<template>
  <div class="min-w-0 space-y-2">
    <h3 class="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-dimmed uppercase">
      <UIcon name="i-lucide-braces" class="size-3.5" />
      {{ title }}
    </h3>

    <!-- 移动端：属性表改成卡片，避免横向滚动时丢掉上下文。 -->
    <div class="space-y-2 sm:hidden">
      <div
        v-for="row in rows"
        :key="row.prop"
        class="rounded-xl border border-default bg-elevated/20 p-3"
      >
        <div class="flex flex-wrap items-center justify-between gap-2">
          <code class="font-mono text-xs font-semibold text-highlighted">{{ row.prop }}</code>
          <code class="rounded-md bg-default px-1.5 py-0.5 font-mono text-10 text-muted">
            {{ row.type }}
          </code>
        </div>
        <p class="mt-1.5 text-xs leading-relaxed text-muted">{{ row.description }}</p>
        <p v-if="row.default" class="mt-1.5 text-10 text-dimmed">
          默认：<code class="font-mono text-highlighted">{{ row.default }}</code>
        </p>
      </div>
    </div>

    <div class="hidden overflow-x-auto rounded-xl border border-default sm:block">
      <table class="w-full min-w-[36rem] text-left text-sm">
        <caption class="sr-only">
          {{ title }}
          属性表
        </caption>
        <thead class="bg-elevated/60 text-xs text-muted">
          <tr>
            <th scope="col" class="px-3 py-2 font-medium">属性</th>
            <th scope="col" class="px-3 py-2 font-medium">类型</th>
            <th scope="col" class="px-3 py-2 font-medium">默认</th>
            <th scope="col" class="px-3 py-2 font-medium">说明</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-default">
          <tr v-for="row in rows" :key="row.prop" class="transition-colors hover:bg-elevated/30">
            <td class="whitespace-nowrap px-3 py-2 font-mono text-xs text-highlighted">
              {{ row.prop }}
            </td>
            <td class="whitespace-nowrap px-3 py-2 font-mono text-xs text-muted">{{ row.type }}</td>
            <td class="whitespace-nowrap px-3 py-2 font-mono text-xs text-dimmed">
              {{ row.default ?? "—" }}
            </td>
            <td class="px-3 py-2 text-xs text-muted">{{ row.description }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
