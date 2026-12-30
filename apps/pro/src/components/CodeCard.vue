<script setup lang="ts">
import { computed, onBeforeUnmount, shallowRef } from "vue";

const props = withDefaults(
  defineProps<{
    title: string;
    icon?: string;
    language?: string;
    code: string;
    copyable?: boolean;
  }>(),
  { icon: "i-lucide-code-2", language: "JSON", copyable: false },
);

type TokenKind = "key" | "str" | "num" | "kw" | "lit" | "";

interface Token {
  text: string;
  kind: TokenKind;
}

interface CodeLine {
  tokens: Token[];
}

const TOKEN_PATTERN =
  /("(?:\\.|[^"\\])*"\s*:|"(?:\\.|[^"\\])*")|\b(true|false|null)\b|(-?\d+(?:\.\d+)?)|\b(import|from|const|let|export|return)\b/g;

function classify(match: string): TokenKind {
  if (match.startsWith('"')) return match.trimEnd().endsWith(":") ? "key" : "str";
  if (match === "true" || match === "false" || match === "null") return "lit";
  if (/^-?\d/.test(match)) return "num";
  return "kw";
}

function tokenizeLine(text: string): Token[] {
  if (!text) return [];
  const tokens: Token[] = [];
  let last = 0;
  for (const match of text.matchAll(TOKEN_PATTERN)) {
    const index = match.index ?? 0;
    if (index > last) tokens.push({ text: text.slice(last, index), kind: "" });
    const value = match[0];
    tokens.push({ text: value, kind: classify(value) });
    last = index + value.length;
  }
  if (last < text.length) tokens.push({ text: text.slice(last), kind: "" });
  return tokens;
}

const lines = computed<CodeLine[]>(() =>
  props.code.split("\n").map((text) => ({ tokens: tokenizeLine(text) })),
);
const lineCount = computed(() => (props.code ? props.code.split("\n").length : 0));

const copyState = shallowRef<"idle" | "copied" | "error">("idle");
let copyTimer: number | undefined;

const copyLabel = computed(() =>
  copyState.value === "copied" ? "已复制" : copyState.value === "error" ? "重试复制" : "复制",
);

async function copy(): Promise<void> {
  if (copyTimer !== undefined) window.clearTimeout(copyTimer);
  try {
    await navigator.clipboard.writeText(props.code);
    copyState.value = "copied";
  } catch {
    copyState.value = "error";
  }
  copyTimer = window.setTimeout(() => {
    copyState.value = "idle";
  }, 1800);
}

onBeforeUnmount(() => {
  if (copyTimer !== undefined) window.clearTimeout(copyTimer);
});
</script>

<template>
  <section class="pro-deck-code min-w-0" :aria-label="title">
    <div class="pro-deck-code-bar flex items-center gap-2.5 px-3.5 py-2.5 sm:px-4">
      <span class="mr-0.5 flex shrink-0 items-center gap-1.5" aria-hidden="true">
        <span class="biz-window-dot" />
        <span class="biz-window-dot" />
        <span class="biz-window-dot" />
      </span>
      <UIcon :name="icon" class="pro-code-icon size-3.5 shrink-0" aria-hidden="true" />
      <h3 class="pro-code-title min-w-0 truncate font-mono text-xs font-medium">{{ title }}</h3>
      <span class="pro-code-chip vz-mono shrink-0 rounded-none px-1.5 py-0.5 text-10">
        {{ language }}
      </span>
      <span class="pro-code-meta hidden shrink-0 font-mono text-10 tabular-nums md:inline">
        {{ lineCount }} 行
      </span>
      <button
        v-if="copyable"
        type="button"
        class="pro-code-action vz-mono ml-auto inline-flex shrink-0 items-center gap-1 rounded-none px-2 py-1 text-11 transition-colors duration-normal"
        :class="copyState === 'copied' ? 'is-copied' : ''"
        :aria-label="copyState === 'copied' ? '已复制代码' : `复制 ${title}`"
        @click="copy"
      >
        <UIcon
          :name="copyState === 'copied' ? 'i-lucide-check' : 'i-lucide-copy'"
          class="size-3.5"
          aria-hidden="true"
        />
        <span aria-live="polite">{{ copyLabel }}</span>
      </button>
    </div>

    <div class="pro-deck-code-scroll py-3 font-mono text-xs">
      <div class="w-max min-w-full">
        <div v-for="(line, index) in lines" :key="index" class="pro-code-line">
          <span class="pro-code-gutter">{{ index + 1 }}</span
          ><span class="pro-code-body"
            ><span
              v-for="(token, ti) in line.tokens"
              :key="ti"
              :class="token.kind ? `tok-${token.kind}` : undefined"
              >{{ token.text }}</span
            ></span
          >
        </div>
      </div>
    </div>
    <slot />
  </section>
</template>
