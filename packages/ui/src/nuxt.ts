import {
  addComponent,
  addImportsSources,
  addPluginTemplate,
  defineNuxtModule,
  hasNuxtModule,
  logger,
} from "@nuxt/kit";
import type { DeepPartial, TagTagConfig } from "@tagjs/core";
import { COMPONENTS } from "./components-manifest.ts";
import { createThemeBootScript } from "./theme-boot.ts";
import { mergeUiTheme, TAGTAG_UI_THEME, type TagTagUiTheme } from "./theme-overrides.ts";

/** 发布包名：自动导入统一走包入口，由宿主的条件导出选择源码或产物。 */
const PACKAGE_NAME = "@tagjs/ui";

/** 默认组件前缀，与 Vue 侧的自动导入保持一致。 */
const DEFAULT_PREFIX = "Tag";

/** 默认存储前缀，与 `@tagjs/core` 的 `TagTagConfig` 兜底值一致。 */
const DEFAULT_STORAGE_PREFIX = "tagtag";

/** 默认标题后缀，与 `@tagjs/core` 的 `DEFAULTS.titleSuffix` 一致。 */
const DEFAULT_TITLE_SUFFIX = "TAGTAG";

export interface TagTagNuxtOptions {
  /** `Tag*` 自动导入前缀，默认 `Tag`。 */
  prefix?: string;
  /** 是否注册 `Tag*` 自动导入，默认 `true`。 */
  components?: boolean;
  /** 是否注册 `v-permission` 指令，默认 `true`。 */
  permission?: boolean;
  /** 是否自动导入 `@tagjs/core` 的配置、Store 与 composables，默认 `true`。 */
  autoImports?: boolean;
  /** 是否注入首屏主题脚本，默认 `true`。 */
  themeBoot?: boolean;
  /** localStorage 前缀，必须与运行时配置一致，默认 `tagtag`。 */
  storagePrefix?: string;
  /** 应用名，写入运行时上下文，默认 `tagtag`。 */
  appName?: string;
  /** 默认主色与中性色；不传时沿用 @tagjs/core 的预设。 */
  colors?: { primary?: string; neutral?: string };
  /**
   * 额外透传给 `createTagTag({ config })` 的配置，如 `apiBase`、`titleSuffix`、`demo`。
   *
   * <p>`appName`、`storagePrefix`、`colors` 仍以模块顶层选项为准，避免首屏脚本
   * 与运行时 Store 使用不同的存储前缀。
   */
  config?: DeepPartial<TagTagConfig>;
  /** 各外壳的固定标签（不可关闭的锚点页）；应用层声明，核心不内置。 */
  affix?: Partial<Record<"admin" | "portal", { path: string; title: string; icon?: string }>>;
}

/**
 * `@tagjs/ui/nuxt`：Nuxt 4 一体化接入。
 *
 * <p>一次注册完成三件事：让 `@nuxt/ui` 以 `colorMode: false` 启动（明暗交给
 * TagTag 主题引擎）、注册 `Tag*` 自动导入、写入运行时配置与首屏主题脚本。
 */
export default defineNuxtModule<TagTagNuxtOptions>({
  meta: {
    name: "@tagjs/ui",
    configKey: "tagtag",
    compatibility: { nuxt: ">=4.1.0" },
  },
  defaults: {
    prefix: DEFAULT_PREFIX,
    components: true,
    permission: true,
    themeBoot: true,
    autoImports: true,
    storagePrefix: DEFAULT_STORAGE_PREFIX,
    appName: DEFAULT_STORAGE_PREFIX,
  },
  /**
   * 把 `@nuxt/ui` 声明为模块依赖，而不是在 setup 里 `installModule`。
   *
   * <p>`installModule` 不会展开被安装模块自己的 `moduleDependencies`，@nuxt/ui 依赖的
   * `@nuxt/icon`、`@nuxt/fonts` 等不会被注册，运行时会报 `#build/nuxt-icon-svg` 缺失。
   * 走依赖图则会被 Nuxt 一并安装。
   *
   * <p>同时在这里先写回 `colorMode: false`：@nuxt/ui 的 `moduleDependencies` 会同步读取
   * `nuxt.options.ui`，晚于此处设置就会把 `@nuxtjs/color-mode` 一并装上，与 TagTag 主题
   * Store 争抢 `<html>` 的 dark 类。
   */
  moduleDependencies(nuxt) {
    const ui = ((nuxt.options as { ui?: { colorMode?: boolean } }).ui ??= {});
    ui.colorMode ??= false;
    return {
      "@nuxt/ui": {
        defaults: { colorMode: ui.colorMode },
        version: ">=4.1.0",
      },
    };
  },
  setup: (options, nuxt) => {
    const prefix = options.prefix || DEFAULT_PREFIX;

    // 作为 app.config.ui 的默认值；`@nuxt/ui` 的 setup 在本模块之后执行并沿用已有配置，
    // app.config.ts 里用户手写的 ui 字段因位于 override 侧而优先保留。
    const appConfig = nuxt.options.appConfig as { ui?: TagTagUiTheme };
    appConfig.ui = mergeUiTheme(TAGTAG_UI_THEME, appConfig.ui);

    // 工作区源码接入时需要交给构建器编译；发布包重复 transpile 也无副作用。
    for (const pkg of ["@tagjs/ui", "@tagjs/core"]) {
      if (!nuxt.options.build.transpile.includes(pkg)) nuxt.options.build.transpile.push(pkg);
    }

    if (options.components) {
      for (const entry of COMPONENTS) {
        // 关键：filePath 使用包名而非工作区源码路径。生成代码与类型声明都指向
        // `@tagjs/ui` 的公开入口，宿主的 typecheck 不会把 packages/ui/src 卷进来；
        // 开发态由 `development` 条件取源码，生产态取 dist。
        addComponent({
          name: `${prefix}${entry.name}`,
          export: entry.name,
          filePath: PACKAGE_NAME,
        });
      }
    }

    if (options.autoImports) {
      // 页面里直接写 useTagTag() / useThemeStore()，不必逐处 import。
      addImportsSources({
        from: "@tagjs/core",
        imports: [
          "useTagTag",
          "useThemeStore",
          "useAuthStore",
          "useMenuStore",
          "useTagTabsStore",
          "useNotificationStore",
          "useRequest",
          "usePageTitle",
        ],
      });
    }

    const hasPinia = hasNuxtModule("@pinia/nuxt");
    if (!hasPinia) {
      logger.warn(
        "[tagtag/ui] 未检测到 @pinia/nuxt。主题与标签 Store 依赖 Pinia，请把它加入 modules。",
      );
    }

    const runtimeConfig = {
      ...options.config,
      appName: options.appName,
      storagePrefix: options.storagePrefix,
      ...(options.colors ? { colors: options.colors } : {}),
    };

    addPluginTemplate({
      filename: "tagtag-ui.plugin.mjs",
      getContents: () => {
        const pluginImports = [
          "createTagTag",
          ...(options.permission ? ["permissionPlugin"] : []),
          ...(hasPinia ? ["useThemeStore"] : []),
        ];
        return [
          `import { ${pluginImports.join(", ")} } from "@tagjs/core";`,
          "",
          "export default defineNuxtPlugin((nuxtApp) => {",
          `  const tagtag = createTagTag({`,
          `    config: ${JSON.stringify(runtimeConfig)},`,
          ...(options.affix ? [`    affix: ${JSON.stringify(options.affix)},`] : []),
          "    pinia: nuxtApp.$pinia,",
          "  });",
          "  nuxtApp.vueApp.use(tagtag);",
          // Nuxt 的 router 由框架创建，不复用 core 的 createTagTagRouter，
          // 因此这里补齐它负责的浏览器标题：route.meta.title + titleSuffix。
          "  const route = useRoute();",
          "  const config = tagtag.config;",
          "  useHead({",
          "    title: () => {",
          '      const title = typeof route.meta.title === "string" ? route.meta.title.trim() : "";',
          "      const suffix = config.titleSuffix;",
          "      if (!title) return suffix || config.appName;",
          "      return suffix ? `${title} · ${suffix}` : title;",
          "    },",
          "  });",
          ...(options.permission ? ["  nuxtApp.vueApp.use(permissionPlugin);"] : []),
          ...(hasPinia ? ["  if (nuxtApp.$pinia) useThemeStore(nuxtApp.$pinia);"] : []),
          "});",
          "",
        ].join("\n");
      },
    });

    const head = nuxt.options.app.head;
    // SPA 模式下的静态壳也要带标题，否则 JS 接管前 / 发布后的标签页会显示 URL。
    // 逐页标题由上面的插件按 route.meta.title 动态维护。
    if (!head.title) head.title = options.config?.titleSuffix ?? DEFAULT_TITLE_SUFFIX;

    if (options.themeBoot) {
      const script = {
        innerHTML: createThemeBootScript({ storagePrefix: options.storagePrefix }),
        tagPosition: "head",
      };
      head.script = [...(head.script ?? []), script] as typeof head.script;
    }
  },
});
