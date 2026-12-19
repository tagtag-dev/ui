import type { AppBuildEnv } from "../env";

export function createProxy(env: AppBuildEnv) {
  return {
    "/api": {
      target: env.apiProxyTarget,
      changeOrigin: true,
    },
  };
}
