/**
 * 应用专属色相 —— 门户卡片、启动器、侧栏共用。
 *
 * <p>把模块 key 稳定散列成 0-359 的色相，注入 CSS 变量 `--accent-h` 后由
 * `.accent-tile` 派生图标底色 / 描边 / 悬停色。
 */
export function hueFromString(key: string): number {
  let h = 0;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) % 360;
  return h;
}
