import type { App as VueApp } from "vue";
import type { Router } from "vue-router";

export function installErrorHandlers(app: VueApp, router: Router): void {
  app.config.errorHandler = (error, _instance, info) => {
    console.error(`[admin] vue error (${info}) [${__APP_VERSION__} @ ${__BUILD_TIME__}]`, error);
  };
  window.addEventListener("unhandledrejection", (event) => {
    console.error("[admin] unhandled rejection", event.reason);
  });
  router.onError((error) => {
    console.error("[admin] router error", error);
  });
}
