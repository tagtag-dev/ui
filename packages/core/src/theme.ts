/**
 * 主题引擎统一出口。
 *
 * <p>按职责拆分到 `./theme/*`：
 * - `palettes`：全量色板与由品牌色生成色阶；
 * - `presets`：预设主题与语义 token 骨架；
 * - `options`：圆角 / 侧栏背景 / 字号 / 外观模式选项；
 * - `engine`：运行时写入 `<html>` 的样式表生成与应用；
 * - `store`：持久化设置与 Pinia Store。
 *
 * 此处仅做 re-export，保持 `@tagjs/core` 的对外接口不变。
 */
export * from "./theme/palettes";
export * from "./theme/presets";
export * from "./theme/options";
export * from "./theme/engine";
export * from "./theme/boot-cache";
export * from "./theme/store";
