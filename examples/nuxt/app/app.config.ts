import { APP_ENV } from "./config/env";

export default defineAppConfig({
  ui: {
    // 与运行时配置同源：避免修改 APP_ENV 后首帧主色与运行时主题不一致。
    colors: {
      primary: APP_ENV.primary,
      neutral: APP_ENV.neutral,
    },
  },
});
