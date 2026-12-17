import type { ContainerKind } from "./types";

export interface ContainerMeta {
  label: string;
  icon: string;
  description: string;
}

export const CONTAINER_META: Record<ContainerKind, ContainerMeta> = {
  group: {
    label: "分组",
    icon: "i-lucide-layout-panel-top",
    description: "把相关字段收在一块卡片里，只影响排版。",
  },
  grid: {
    label: "分栏",
    icon: "i-lucide-columns-2",
    description: "在容器内部按 24 栅格并排字段，只影响排版。",
  },
  tabs: {
    label: "标签页",
    icon: "i-lucide-app-window",
    description: "把字段分到多个标签页，减少首屏长度。",
  },
  collapse: {
    label: "折叠面板",
    icon: "i-lucide-chevrons-up-down",
    description: "默认收起，适合低频或进阶信息。",
  },
};
