export default defineAppConfig({
  ui: {
    // 与 @tagtag/core 的默认预设一致：避免 SSR 首帧使用 Nuxt UI 的绿色主色再被运行时主题覆盖。
    colors: {
      primary: "indigo",
      neutral: "slate",
    },
  },
});
