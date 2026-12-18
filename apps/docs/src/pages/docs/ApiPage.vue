<script setup lang="ts">
import { computed, ref } from "vue";
import { PageShell } from "@tagjs/ui";
import ApiTable from "@/components/ApiTable.vue";
import { API_COMPONENTS, type ApiComponent } from "@/data/api.generated";

const query = ref("");

function anchor(name: string): string {
  return `api-${name.toLowerCase()}`;
}

function matches(component: ApiComponent, keyword: string): boolean {
  if (component.name.toLowerCase().includes(keyword)) return true;
  return [component.props, component.emits, component.slots].some((members) =>
    members.some(
      (member) =>
        member.name.toLowerCase().includes(keyword) ||
        member.description.toLowerCase().includes(keyword),
    ),
  );
}

const filtered = computed(() => {
  const keyword = query.value.trim().toLowerCase();
  if (!keyword) return API_COMPONENTS;
  return API_COMPONENTS.filter((component) => matches(component, keyword));
});

function propRows(component: ApiComponent) {
  return component.props.map((item) => ({
    prop: item.optional ? `${item.name}?` : item.name,
    type: item.type || "—",
    default: item.default,
    description: item.description || "—",
  }));
}
</script>

<template>
  <PageShell
    title="API 参考"
    :description="`覆盖 ${API_COMPONENTS.length} 个公开组件的 props / emits / slots 契约，直接由组件源码解析生成，并随发布门禁校验漂移。`"
    size="md"
    :ui="{
      title: 'text-3xl leading-[1.12] tracking-[-0.03em] sm:text-4xl',
      description: 'mt-2.5 max-w-3xl text-base leading-[1.75]',
      wrapper: 'gap-5',
    }"
  >
    <template #actions>
      <UBadge color="primary" variant="subtle" size="sm">
        {{ filtered.length }} / {{ API_COMPONENTS.length }} 个组件
      </UBadge>
    </template>

    <div
      class="sticky top-[4.5rem] z-10 rounded-xl border border-default bg-default/90 p-2 backdrop-blur"
    >
      <UInput
        v-model="query"
        icon="i-lucide-search"
        placeholder="搜索组件、属性、事件或插槽…"
        class="w-full"
        aria-label="搜索 API"
      />
    </div>

    <p
      v-if="!filtered.length"
      class="rounded-2xl border border-dashed border-default p-8 text-center text-sm text-muted"
    >
      没有匹配「{{ query }}」的组件或成员。
    </p>

    <div v-else class="mt-6 space-y-6">
      <section
        v-for="component in filtered"
        :id="anchor(component.name)"
        :key="component.name"
        class="scroll-mt-24 rounded-2xl border border-default bg-default p-5 sm:p-6"
      >
        <div class="flex flex-wrap items-baseline justify-between gap-2">
          <h2 class="font-mono text-base font-semibold text-highlighted">{{ component.name }}</h2>
          <code class="text-10 text-dimmed">{{ component.source }}</code>
        </div>

        <div class="mt-4 space-y-4">
          <ApiTable v-if="component.props.length" title="Props" :rows="propRows(component)" />

          <div v-if="component.emits.length" class="min-w-0 space-y-2">
            <h3
              class="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-dimmed uppercase"
            >
              <UIcon name="i-lucide-zap" class="size-3.5" />
              Emits
            </h3>
            <div class="overflow-x-auto rounded-xl border border-default">
              <table class="w-full min-w-[28rem] text-left text-sm">
                <thead class="bg-elevated/60 text-xs text-muted">
                  <tr>
                    <th scope="col" class="px-3 py-2 font-medium">事件</th>
                    <th scope="col" class="px-3 py-2 font-medium">参数</th>
                    <th scope="col" class="px-3 py-2 font-medium">说明</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-default">
                  <tr v-for="item in component.emits" :key="item.name">
                    <td class="whitespace-nowrap px-3 py-2 font-mono text-xs text-highlighted">
                      {{ item.name }}
                    </td>
                    <td class="px-3 py-2 font-mono text-xs text-muted">{{ item.type || "—" }}</td>
                    <td class="px-3 py-2 text-xs text-muted">{{ item.description || "—" }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div v-if="component.slots.length" class="min-w-0 space-y-2">
            <h3
              class="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-dimmed uppercase"
            >
              <UIcon name="i-lucide-layers" class="size-3.5" />
              Slots
            </h3>
            <div class="overflow-x-auto rounded-xl border border-default">
              <table class="w-full min-w-[24rem] text-left text-sm">
                <thead class="bg-elevated/60 text-xs text-muted">
                  <tr>
                    <th scope="col" class="px-3 py-2 font-medium">插槽</th>
                    <th scope="col" class="px-3 py-2 font-medium">说明</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-default">
                  <tr v-for="item in component.slots" :key="item.name">
                    <td class="whitespace-nowrap px-3 py-2 font-mono text-xs text-highlighted">
                      {{ item.name }}
                    </td>
                    <td class="px-3 py-2 text-xs text-muted">{{ item.description || "—" }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <p
            v-if="!component.props.length && !component.emits.length && !component.slots.length"
            class="text-xs text-muted"
          >
            无公开 props / emits / slots。
          </p>
        </div>
      </section>
    </div>
  </PageShell>
</template>
