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
    <div class="overflow-x-auto rounded-xl border border-default">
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
