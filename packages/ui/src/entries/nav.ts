/** 导航：面包屑与多级菜单。 */
// 此文件由 scripts/gen-entries.mjs 根据 components-manifest.ts 生成，请勿手改。
export { default as Breadcrumb } from "../components/nav/Breadcrumb.vue";
export { default as Anchor } from "../components/nav/Anchor.vue";
export { default as NavMenu } from "../components/nav/NavMenu.vue";

export { anchorKey, flattenAnchorItems, resolveActiveAnchor } from "../components/nav/anchor";
export type { AnchorOffsetEntry, FlatAnchorItem } from "../components/nav/anchor";
export type { AnchorItem, BreadcrumbItem, NavMenuItem } from "../ui";
