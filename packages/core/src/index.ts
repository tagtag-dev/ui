/**
 * @tagjs/core —— TagTag Framework 核心运行时。
 *
 * <p>提供：配置、运行时上下文、HTTP 客户端、鉴权 / 菜单 / 标签页 / 主题 Store、
 * 路由工厂与基础 composables。UI 组件库与应用都建立在这一层之上。
 * 演示菜单等「应用数据」位于 `@tagjs/core/demo` 子入口。
 */
export * from "./types";
export * from "./config";
export * from "./runtime";
export * from "./i18n";
export * from "./http";
export * from "./http-client";
export * from "./mock";
export * from "./storage";
export * from "./persisted";
export * from "./request-gate";
export * from "./request-cache";
export * from "./interceptors";
export * from "./auth";
export * from "./auth-adapter";
export * from "./menu";
export * from "./tabs";
export * from "./notifications";
export * from "./theme";
export * from "./router";
export * from "./permission";
export * from "./services/message";
export * from "./utils/moduleAccent";
export * from "./composables/useForm";
export * from "./composables/usePageTitle";
export * from "./composables/useResizablePanel";
export * from "./composables/useShellSidebar";
export * from "./composables/useRequest";
