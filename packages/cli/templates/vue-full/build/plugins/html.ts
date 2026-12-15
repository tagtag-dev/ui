import type { Plugin } from "vite-plus";
import type { AppBuildEnv } from "../env";

export function htmlTitle(env: AppBuildEnv): Plugin {
  return {
    name: "tagtag:html-title",
    transformIndexHtml(html) {
      const title = env.titleSuffix || "TagTag Admin";
      return html.replace(/<title>.*?<\/title>/, `<title>${title}</title>`);
    },
  };
}
