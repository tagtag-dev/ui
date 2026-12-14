import { createHighlighterCore, type HighlighterCore } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";
import type { LanguageInput } from "shiki";
import githubLight from "shiki/themes/github-light-high-contrast.mjs";
import githubDark from "shiki/themes/github-dark-high-contrast.mjs";

type LangLoader = () => Promise<{ default: LanguageInput }>;

/** 语言按需加载：只有代码块真正用到某语言时才拉取对应语法包。 */
const LANG_LOADERS: Record<string, LangLoader> = {
  vue: () => import("shiki/langs/vue.mjs"),
  typescript: () => import("shiki/langs/typescript.mjs"),
  javascript: () => import("shiki/langs/javascript.mjs"),
  css: () => import("shiki/langs/css.mjs"),
  json: () => import("shiki/langs/json.mjs"),
  bash: () => import("shiki/langs/bash.mjs"),
  html: () => import("shiki/langs/html.mjs"),
  markdown: () => import("shiki/langs/markdown.mjs"),
};

let highlighter: Promise<HighlighterCore> | undefined;

/** 单例高亮器：仅加载主题与引擎，语法包由 resolveLanguage 按需加载。 */
function getHighlighter(): Promise<HighlighterCore> {
  highlighter ??= createHighlighterCore({
    themes: [githubLight, githubDark],
    engine: createJavaScriptRegexEngine(),
  });
  return highlighter;
}

const LANG_ALIASES: Record<string, string> = {
  js: "javascript",
  ts: "typescript",
  md: "markdown",
  sh: "bash",
  shell: "bash",
  zsh: "bash",
  vue: "vue",
  html: "html",
  htm: "html",
  json: "json",
  css: "css",
  text: "text",
  txt: "text",
};

async function resolveLanguage(instance: HighlighterCore, name: string): Promise<string> {
  if (name === "text") return "text";
  if (instance.getLoadedLanguages().includes(name)) return name;
  const loader = LANG_LOADERS[name];
  if (!loader) return "text";
  try {
    const module = await loader();
    await instance.loadLanguage(module.default);
    return name;
  } catch {
    return "text";
  }
}

/** 双主题输出：同一段 HTML 内同时写入 light / dark 变量，由 CSS 按 `.dark` 切换。 */
export async function highlightCode(code: string, lang: string): Promise<string> {
  const instance = await getHighlighter();
  const requested = LANG_ALIASES[lang.toLowerCase()] ?? lang;
  const resolved = await resolveLanguage(instance, requested);
  return instance.codeToHtml(code, {
    lang: resolved,
    themes: { light: "github-light-high-contrast", dark: "github-dark-high-contrast" },
    defaultColor: false,
  });
}
