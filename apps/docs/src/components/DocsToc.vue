<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, shallowRef, watch } from "vue";
import { useRoute } from "vue-router";
import { slugify } from "@/lib/slug";

interface TocItem {
  id: string;
  label: string;
}

const props = withDefaults(defineProps<{ variant?: "aside" | "inline" }>(), {
  variant: "aside",
});

const route = useRoute();
const items = shallowRef<TocItem[]>([]);
const activeId = shallowRef("");
const open = shallowRef(false);

function onToggle(event: Event): void {
  open.value = (event.target as HTMLDetailsElement).open;
}

function goTo(event: MouseEvent, id: string): void {
  const target = document.getElementById(id);
  if (!target) return;
  event.preventDefault();
  history.replaceState(null, "", `#${id}`);
  target.scrollIntoView({
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    block: "start",
  });
  activeId.value = id;
  open.value = false;
}

function updateActive(): void {
  if (!items.value.length) return;
  let current = items.value[0].id;
  for (const item of items.value) {
    const heading = document.getElementById(item.id);
    if (!heading) continue;
    const headerH =
      Number.parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue("--docs-header-h"),
      ) || 64;
    if (heading.getBoundingClientRect().top <= headerH + 24) current = item.id;
    else break;
  }
  activeId.value = current;
}

function collect(): void {
  const root = document.getElementById("docs-content");
  if (!root) {
    items.value = [];
    return;
  }
  const used = new Set<string>();
  items.value = [...root.querySelectorAll<HTMLElement>("h2")]
    .filter((heading) => !heading.closest("[data-docs-preview]"))
    .map((heading) => {
      const label = heading.textContent?.trim() ?? "";
      if (!label) return undefined;
      const base = heading.id || slugify(label);
      let id = base;
      let suffix = 2;
      while (used.has(id)) id = `${base}-${suffix++}`;
      used.add(id);
      if (heading.id !== id) heading.id = id;
      return { id, label };
    })
    .filter((item): item is TocItem => Boolean(item));

  updateActive();
}

function onScroll(): void {
  updateActive();
}

/** 深链进入时 TOC 可能刚补上标题 id，这里再兜底定位一次。 */
function scrollToHash(): void {
  const hash = route.hash.slice(1);
  if (!hash) return;
  const id = decodeURIComponent(hash);
  const target = document.getElementById(id);
  if (!target) return;
  target.scrollIntoView({ behavior: "auto", block: "start" });
  activeId.value = id;
}

onMounted(() => {
  void nextTick(() => {
    collect();
    window.requestAnimationFrame(scrollToHash);
  });
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
});

onBeforeUnmount(() => {
  window.removeEventListener("scroll", onScroll);
  window.removeEventListener("resize", onScroll);
});

watch(
  () => route.fullPath,
  async () => {
    await nextTick();
    window.requestAnimationFrame(() => {
      collect();
      scrollToHash();
    });
  },
  { flush: "post" },
);
</script>

<template>
  <nav v-if="props.variant === 'aside' && items.length > 1" aria-label="本页目录">
    <p class="vz-label mb-3">On this page</p>
    <ul class="space-y-0.5 border-l border-default">
      <li v-for="item in items" :key="item.id">
        <a
          :href="`#${item.id}`"
          :aria-current="activeId === item.id ? 'location' : undefined"
          class="relative -ml-px block border-l py-1.5 pl-3 text-xs leading-relaxed transition-colors"
          :class="
            activeId === item.id
              ? 'border-primary font-medium text-primary'
              : 'border-transparent text-muted hover:border-default hover:text-default'
          "
          @click="goTo($event, item.id)"
        >
          {{ item.label }}
        </a>
      </li>
    </ul>
  </nav>

  <details
    v-else-if="props.variant === 'inline' && items.length > 1"
    :open="open"
    class="group/toc rounded-none border border-default bg-default/60"
    @toggle="onToggle"
  >
    <summary
      class="flex cursor-pointer list-none items-center justify-between gap-2 rounded-none px-3 py-2 text-xs font-medium text-default [&::-webkit-details-marker]:hidden"
    >
      <span class="flex items-center gap-1.5">
        <UIcon name="i-lucide-list" class="size-3.5 text-primary" />
        本页目录
      </span>
      <UIcon
        name="i-lucide-chevron-down"
        class="size-3.5 text-dimmed transition-transform"
        :class="open ? 'rotate-180' : ''"
      />
    </summary>
    <ul class="grid gap-1 border-t border-default/70 px-3 py-2 sm:grid-cols-2">
      <li v-for="item in items" :key="item.id">
        <a
          :href="`#${item.id}`"
          :aria-current="activeId === item.id ? 'location' : undefined"
          class="block rounded-sm px-1.5 py-1 text-xs leading-relaxed"
          :class="
            activeId === item.id
              ? 'bg-primary/10 font-medium text-primary'
              : 'text-muted hover:text-default'
          "
          @click="goTo($event, item.id)"
        >
          {{ item.label }}
        </a>
      </li>
    </ul>
  </details>
</template>
