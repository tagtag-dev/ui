import { join } from "node:path";
import { loadEnv, type ConfigEnv } from "vite-plus";
import uiPkg from "@tagjs/ui/package.json";

export interface AppBuildEnv {
  mode: string;
  isProduction: boolean;
  root: string;
  srcDir: string;
  base: string;
  devHost: string | boolean;
  devPort: number;
  apiProxyTarget: string;
  primary: string;
  neutral: string;
  sourcemap: boolean;
  appVersion: string;
  buildTime: string;
  titleSuffix: string;
}

export function loadAppEnv(configEnv: ConfigEnv, root: string): AppBuildEnv {
  const env = loadEnv(configEnv.mode, root, "VITE_");
  return {
    mode: configEnv.mode,
    isProduction: configEnv.mode === "production",
    root,
    srcDir: join(root, "src"),
    base: env.VITE_BASE_URL || "/",
    devHost: env.VITE_DEV_HOST || "localhost",
    devPort: Number(env.VITE_DEV_PORT) || 5173,
    apiProxyTarget: env.VITE_API_PROXY_TARGET || "http://127.0.0.1:8081",
    primary: env.VITE_PRIMARY_COLOR || "indigo",
    neutral: env.VITE_NEUTRAL_COLOR || "slate",
    sourcemap: env.VITE_SOURCEMAP === "true",
    appVersion: env.VITE_APP_VERSION || uiPkg.version,
    buildTime: new Date().toISOString(),
    titleSuffix: env.VITE_APP_TITLE_SUFFIX || "TAGTAG ADMIN",
  };
}
