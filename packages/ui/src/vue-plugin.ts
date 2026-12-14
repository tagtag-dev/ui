import nuxtUi from "@nuxt/ui/vue-plugin";
import { permissionPlugin } from "@tagtag/core";
import type { App, Plugin } from "vue";

/**
 * `@tagtag/ui/vue-plugin`：Vite / Vue 3 宿主的运行时装配。
 *
 * <p>安装 Nuxt UI 的运行时插件（图标、路由与主题集成），并按需注册
 * `v-permission` 指令。宿主只需 `app.use(ui)`，无需再直接引用 `@nuxt/ui`
 * 或 `@tagtag/core`。
 */
export interface TagTagVuePluginOptions {
  /** 是否注册 `v-permission` 指令，默认 `true`。 */
  permission?: boolean;
}

/** 创建带选项的插件实例；需要关闭权限指令时使用。 */
export function createTagTagUi(options: TagTagVuePluginOptions = {}): Plugin {
  const { permission = true } = options;
  return {
    install(app: App) {
      app.use(nuxtUi as Plugin);
      if (permission) app.use(permissionPlugin);
    },
  };
}

/** 默认插件：Nuxt UI 运行时 + `v-permission`。 */
const plugin: Plugin = createTagTagUi();

export default plugin;
