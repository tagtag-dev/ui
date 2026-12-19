/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE?: string;
  readonly VITE_API_PROXY_TARGET?: string;
  readonly VITE_BASE_URL?: string;
  readonly VITE_DEMO?: string;
  readonly VITE_APP_TITLE_SUFFIX?: string;
  readonly VITE_APP_ADMIN_TITLE?: string;
  readonly VITE_APP_ADMIN_SUBTITLE?: string;
  readonly VITE_APP_FOOTER_LEFT?: string;
  readonly VITE_APP_FOOTER_RIGHT?: string;
  readonly VITE_APP_VERSION?: string;
  readonly VITE_PRIMARY_COLOR?: string;
  readonly VITE_NEUTRAL_COLOR?: string;
  readonly VITE_DEV_HOST?: string;
  readonly VITE_DEV_PORT?: string;
  readonly VITE_SOURCEMAP?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare const __APP_VERSION__: string;
declare const __BUILD_TIME__: string;

declare module "*.vue" {
  import type { DefineComponent } from "vue";
  const component: DefineComponent<Record<string, unknown>, Record<string, unknown>, unknown>;
  export default component;
}
