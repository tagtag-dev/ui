<script setup lang="ts">
import { onUnmounted, ref } from "vue";
import { defaultUiLocale, getUiLocale, SearchForm, setUiLocale, type UiLocale } from "@tagjs/ui";
import ApiTable from "@/components/ApiTable.vue";
import CodeBlock from "@/components/CodeBlock.vue";
import DemoCard from "@/components/DemoCard.vue";
import DocsCallout from "@/components/DocsCallout.vue";
import DocsSection from "@/components/DocsSection.vue";
import PageTitle from "@/components/PageTitle.vue";

const locale = ref<UiLocale>(getUiLocale() === "en-US" ? "en-US" : defaultUiLocale);

function switchLocale(next: UiLocale): void {
  setUiLocale(next);
  locale.value = next;
}

onUnmounted(() => setUiLocale(defaultUiLocale));

const basicCode = `import { setUiLocale } from "@tagjs/ui";

// 内置语言包：zh-CN / en-US
setUiLocale("en-US");`;

const overrideCode = `import { configureUi, setUiLocale } from "@tagjs/ui";

// 先整体切换语言，再叠加局部覆盖
setUiLocale("en-US", {
  dataTable: { emptyTitle: "Nothing here yet" },
  common: { refresh: "Reload" },
});

// 只覆盖少量文案，不改变当前语言标识
configureUi({ searchForm: { submit: "Go" } });`;

const customCode = `import { setUiLocale, uiLocales, type UiConfig } from "@tagjs/ui";

const bundle: UiConfig = {
  ...uiLocales["en-US"],
  common: {
    ...uiLocales["en-US"].common,
    confirm: "Got it",
  },
};

setUiLocale(bundle);
// getUiLocale() === "custom"`;

const appCodeVue = `<script setup lang="ts">
import { MessageProvider, Notification } from "@tagjs/ui";
import { zh_cn } from "@tagjs/ui/locale";
import { RouterView } from "vue-router";

// createTagTagApp 的默认根组件 TagTagRoot 已内置 UApp + 语言包 + MessageProvider + Notification；
// 手动装配时按下面写法挂载：
// - zh_cn 交给 Nuxt UI 的 UApp，控制 Nuxt UI 内置组件
// - setUiLocale 控制 TagTag UI 自己的组件文案，并同步 @tagjs/core 的 i18n 语言
</${"script"}>

<template>
  <UApp :locale="zh_cn">
    <RouterView />
    <MessageProvider />
    <Notification />
  </UApp>
</template>`;

const appCodeNuxt = `<script setup lang="ts">
import { MessageProvider, Notification } from "@tagjs/ui";
import { zh_cn } from "@tagjs/ui/locale";

// 与 Vue 一致：UApp 只负责 Nuxt UI 内置组件的语言包；
// TagTag UI 的文案由 setUiLocale 控制，并同步 @tagjs/core 的 i18n 语言。
// MessageProvider / Notification 分别提供全局消息与编程式通知；不要在此再包一层 RouterView。
</${"script"}>

<template>
  <UApp :locale="zh_cn">
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
    <MessageProvider />
    <Notification />
  </UApp>
</template>`;

const sections = [
  "dataTable",
  "searchForm",
  "formDialog",
  "form",
  "pageHeader",
  "errorBoundary",
  "tabs",
  "pagination",
  "common",
  "shell",
  "result",
  "jsonViewer",
  "backTop",
  "chart",
  "qrcode",
  "theme",
];

const apiRows = [
  {
    prop: "setUiLocale(locale, overrides?)",
    type: "UiLocale | UiConfig, UiConfigPatch",
    default: "—",
    description: "切换语言包（内置标识或自定义 UiConfig），可叠加局部覆盖；uiConfig 引用保持不变。",
  },
  {
    prop: "getUiLocale()",
    type: '"zh-CN" | "en-US" | "custom"',
    default: "—",
    description: "当前语言标识；通过 configureUi 局部覆盖不会改变该值。",
  },
  {
    prop: "configureUi(patch)",
    type: "UiConfigPatch",
    default: "—",
    description: "按分区局部覆盖文案，不改变当前语言标识；传 undefined 视为不覆盖。",
  },
  {
    prop: "uiConfig",
    type: "UiConfig",
    default: "zh-CN",
    description: "响应式全局文案对象，组件在渲染阶段读取，切换语言后已挂载组件即时更新。",
  },
  {
    prop: "uiLocales",
    type: "Record<UiLocale, UiConfig>",
    default: "—",
    description: "内置语言包，只读来源；setUiLocale 会拷贝一份，不会原地修改语言包。",
  },
  {
    prop: "defaultUiLocale",
    type: "UiLocale",
    default: '"zh-CN"',
    description: "出厂默认语言，可用于「恢复默认」或测试重置。",
  },
];
</script>

<template>
  <PageTitle
    title="文案与本地化"
    description="TagTag UI 的默认文案集中在响应式 uiConfig 中，内置中英文语言包；切换语言后已挂载组件即时更新，无需刷新页面。"
    action-to="/docs/components"
    action-label="下一节：组件总览"
  />

  <div class="mt-8 space-y-10">
    <DocsSection
      title="内置语言包"
      description="默认提供 zh-CN 与 en-US，覆盖组件操作文案、空态 / 错误态、表单占位符、无障碍标签、主题设置面板与图表 / 二维码状态。"
    >
      <div class="flex flex-wrap gap-2">
        <UBadge color="primary" variant="subtle" size="sm" class="font-mono">zh-CN</UBadge>
        <UBadge color="neutral" variant="subtle" size="sm" class="font-mono">en-US</UBadge>
      </div>
      <CodeBlock :code="basicCode" lang="ts" filename="locale.ts" bare />
      <DocsCallout title="切换是实时的" tone="info">
        uiConfig 是 Vue 的响应式对象，组件在渲染阶段读取它。因此在应用启动后调用
        <code class="font-mono text-xs">setUiLocale</code>
        也会立即更新已挂载的表格、对话框、外壳与表单控件，不需要重新挂载。
      </DocsCallout>
    </DocsSection>

    <DocsSection
      title="切换语言"
      description="下面的查询条直接读取 uiConfig；切换语言后按钮文案会同步变化。离开本页时会恢复默认语言。"
    >
      <DemoCard title="SearchForm 即时切换" :code="basicCode" lang="ts" filename="locale.ts">
        <div class="space-y-3">
          <div class="flex flex-wrap items-center gap-2">
            <UButton
              label="zh-CN"
              size="sm"
              :color="locale === 'zh-CN' ? 'primary' : 'neutral'"
              :variant="locale === 'zh-CN' ? 'solid' : 'soft'"
              @click="switchLocale('zh-CN')"
            />
            <UButton
              label="en-US"
              size="sm"
              :color="locale === 'en-US' ? 'primary' : 'neutral'"
              :variant="locale === 'en-US' ? 'solid' : 'soft'"
              @click="switchLocale('en-US')"
            />
            <span class="text-xs text-muted">
              当前标识：
              <code class="font-mono text-11 text-highlighted">{{ locale }}</code>
            </span>
          </div>
          <SearchForm />
        </div>
      </DemoCard>
    </DocsSection>

    <DocsSection
      title="局部覆盖"
      description="只需要改一两处文案时，用 configureUi 按分区打补丁；它不会重置其他分区，也不会改变当前语言标识。"
    >
      <CodeBlock :code="overrideCode" lang="ts" filename="ui-config.ts" bare />
      <DocsCallout title="覆盖是浅合并" tone="neutral">
        每个分区只覆盖传入的字段，其余字段保持当前语言包的值。若要丢弃所有覆盖并回到某个语言，重新调用
        <code class="font-mono text-xs">setUiLocale</code> 即可。
      </DocsCallout>
    </DocsSection>

    <DocsSection
      title="自定义语言包"
      description="需要更多语言时，构造一份完整的 UiConfig 传给 setUiLocale；建议从内置语言包展开，避免漏字段。"
    >
      <CodeBlock :code="customCode" lang="ts" filename="custom-locale.ts" bare />
      <p class="text-sm leading-relaxed text-muted">
        传入对象时 <code class="font-mono text-xs">getUiLocale()</code> 返回
        <code class="font-mono text-xs">"custom"</code>，便于宿主区分内置语言与自定义语言。
      </p>
    </DocsSection>

    <DocsSection
      title="语言分区"
      description="UiConfig 按组件域拆分，局部覆盖时按分区键名传入。占位与计数类文案使用 {count}、{label}、{width} 等模板，由组件在渲染时替换。"
    >
      <div class="flex flex-wrap gap-1.5">
        <UBadge
          v-for="section in sections"
          :key="section"
          color="neutral"
          variant="subtle"
          size="xs"
          class="font-mono"
        >
          {{ section }}
        </UBadge>
      </div>
      <DocsCallout title="模板占位符" tone="neutral">
        例如 <code class="font-mono text-xs">dataTable.selectedCount</code> 为
        <code class="font-mono text-xs">"已选 {count} 项"</code>，由 DataTable 替换计数；<code
          class="font-mono text-xs"
          >dataTable.filterLabel</code
        >
        为 <code class="font-mono text-xs">"{label}筛选"</code>，由列标题替换。
      </DocsCallout>
    </DocsSection>

    <DocsSection
      title="与 Nuxt UI locale 的关系"
      description="内置根组件 TagTagRoot 会按 getUiLocale() 自动把语言包注入 UApp，并挂载 MessageProvider 与 Notification；手动装配时才需要自行给 UApp 传 locale。setUiLocale 同时切换 @tagjs/core 的 i18n，两套文案共用一个语言入口。"
    >
      <CodeBlock
        :code="appCodeVue"
        :code-nuxt="appCodeNuxt"
        lang="vue"
        filename="App.vue"
        filename-nuxt="app/app.vue"
        bare
      />
      <p class="text-sm leading-relaxed text-muted">
        <code class="font-mono text-xs">@tagjs/ui/locale</code> 会重新导出 Nuxt UI 的语言包，
        宿主只需要安装 <code class="font-mono text-xs">@tagjs/ui</code>，无需再直接依赖
        <code class="font-mono text-xs">@nuxt/ui</code>。
      </p>
    </DocsSection>

    <DocsSection
      title="无障碍与占位符"
      description="默认文案不仅用于可见文字，也覆盖 aria-label 与 title，避免英文界面下仍读出中文。"
    >
      <ul class="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-muted">
        <li>
          <code class="font-mono text-xs">DataTable</code>
          的排序按钮、筛选控件与清除图标使用同一套语言包，排序动作会随升 / 降 / 清除状态变化。
        </li>
        <li>
          外壳的导航、侧栏展开折叠、返回上一级、用户菜单与侧栏拖拽提示均读取
          <code class="font-mono text-xs">shell</code> 分区。
        </li>
        <li>
          主题设置面板的页签、圆角 / 字号档位、侧栏背景与调色板名称读取
          <code class="font-mono text-xs">theme</code> 分区。
        </li>
        <li>
          <code class="font-mono text-xs">PhoneInput</code>、
          <code class="font-mono text-xs">AmountInput</code>、
          <code class="font-mono text-xs">NumberRangeInput</code>、
          <code class="font-mono text-xs">DictSelect</code> 与
          <code class="font-mono text-xs">RemoteSelect</code>
          的占位符在渲染时回退到 uiConfig，切换语言无需重新挂载。
        </li>
      </ul>
    </DocsSection>

    <DocsSection title="API 参考" description="语言相关能力同时从根入口与 @tagjs/ui/locale 导出。">
      <ApiTable :rows="apiRows" title="Locale API" />
    </DocsSection>
  </div>
</template>
