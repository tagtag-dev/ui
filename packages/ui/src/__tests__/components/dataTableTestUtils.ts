import { vi } from "vite-plus/test";
import DataTable from "../../components/ui/DataTable.vue";
import type { DataTableColumn } from "../../ui";
import { mountComponent } from "../helpers/mount";

export const columns: DataTableColumn[] = [
  { key: "name", label: "姓名", sortable: true, filter: true },
  { key: "age", label: "年龄" },
];

export const data = [
  { id: 1, name: "张三", age: 28 },
  { id: 2, name: "李四", age: 34 },
];

export function componentProp(component: { props: unknown }, name: string): unknown {
  return (component.props as (key: string) => unknown)(name);
}

export function cellText(value: unknown): string {
  return typeof value === "string" || typeof value === "number" || typeof value === "boolean"
    ? String(value)
    : "";
}

export function stubDragRowRects(elements: HTMLElement[], height = 30): void {
  elements.forEach((element, index) => {
    vi.spyOn(element, "getBoundingClientRect").mockReturnValue({
      top: index * height,
      bottom: index * height + height,
      height,
      left: 0,
      right: 0,
      width: 0,
      x: 0,
      y: index * height,
      toJSON: () => ({}),
    } as DOMRect);
  });
}

export function mountTable(props: Record<string, unknown> = {}) {
  return mountComponent(DataTable, {
    props: { columns, data, rowId: "id", ...props },
  });
}
