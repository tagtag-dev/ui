/**
 * 布局基元的类名解析：堆叠 / 栅格的间距、列数与对齐。
 *
 * <p>Tailwind（v4）只扫描源码里的字面类名，`grid-cols-${n}` / `gap-${n}` 这类
 * 拼接不会被产出，因此这里用显式映射表保证每个类名都是字面量。
 */
import type { GridAlign, GridColumns, SpaceSize, StackAlign, StackJustify } from "../../ui";

type Breakpoint = "" | "sm:" | "md:" | "lg:";

const GAP: Record<SpaceSize, string> = {
  0: "gap-0",
  1: "gap-1",
  2: "gap-2",
  3: "gap-3",
  4: "gap-4",
  5: "gap-5",
  6: "gap-6",
  8: "gap-8",
  10: "gap-10",
  12: "gap-12",
};

const GAP_X: Record<SpaceSize, string> = {
  0: "gap-x-0",
  1: "gap-x-1",
  2: "gap-x-2",
  3: "gap-x-3",
  4: "gap-x-4",
  5: "gap-x-5",
  6: "gap-x-6",
  8: "gap-x-8",
  10: "gap-x-10",
  12: "gap-x-12",
};

const GAP_Y: Record<SpaceSize, string> = {
  0: "gap-y-0",
  1: "gap-y-1",
  2: "gap-y-2",
  3: "gap-y-3",
  4: "gap-y-4",
  5: "gap-y-5",
  6: "gap-y-6",
  8: "gap-y-8",
  10: "gap-y-10",
  12: "gap-y-12",
};

const COLUMNS: Record<GridColumns, Record<Breakpoint, string>> = {
  1: {
    "": "grid-cols-1",
    "sm:": "sm:grid-cols-1",
    "md:": "md:grid-cols-1",
    "lg:": "lg:grid-cols-1",
  },
  2: {
    "": "grid-cols-2",
    "sm:": "sm:grid-cols-2",
    "md:": "md:grid-cols-2",
    "lg:": "lg:grid-cols-2",
  },
  3: {
    "": "grid-cols-3",
    "sm:": "sm:grid-cols-3",
    "md:": "md:grid-cols-3",
    "lg:": "lg:grid-cols-3",
  },
  4: {
    "": "grid-cols-4",
    "sm:": "sm:grid-cols-4",
    "md:": "md:grid-cols-4",
    "lg:": "lg:grid-cols-4",
  },
  5: {
    "": "grid-cols-5",
    "sm:": "sm:grid-cols-5",
    "md:": "md:grid-cols-5",
    "lg:": "lg:grid-cols-5",
  },
  6: {
    "": "grid-cols-6",
    "sm:": "sm:grid-cols-6",
    "md:": "md:grid-cols-6",
    "lg:": "lg:grid-cols-6",
  },
  7: {
    "": "grid-cols-7",
    "sm:": "sm:grid-cols-7",
    "md:": "md:grid-cols-7",
    "lg:": "lg:grid-cols-7",
  },
  8: {
    "": "grid-cols-8",
    "sm:": "sm:grid-cols-8",
    "md:": "md:grid-cols-8",
    "lg:": "lg:grid-cols-8",
  },
  9: {
    "": "grid-cols-9",
    "sm:": "sm:grid-cols-9",
    "md:": "md:grid-cols-9",
    "lg:": "lg:grid-cols-9",
  },
  10: {
    "": "grid-cols-10",
    "sm:": "sm:grid-cols-10",
    "md:": "md:grid-cols-10",
    "lg:": "lg:grid-cols-10",
  },
  11: {
    "": "grid-cols-11",
    "sm:": "sm:grid-cols-11",
    "md:": "md:grid-cols-11",
    "lg:": "lg:grid-cols-11",
  },
  12: {
    "": "grid-cols-12",
    "sm:": "sm:grid-cols-12",
    "md:": "md:grid-cols-12",
    "lg:": "lg:grid-cols-12",
  },
};

const STACK_ALIGN: Record<StackAlign, string> = {
  start: "items-start",
  center: "items-center",
  end: "items-end",
  stretch: "items-stretch",
  baseline: "items-baseline",
};

const STACK_JUSTIFY: Record<StackJustify, string> = {
  start: "justify-start",
  center: "justify-center",
  end: "justify-end",
  between: "justify-between",
  around: "justify-around",
  evenly: "justify-evenly",
};

const GRID_ALIGN: Record<GridAlign, string> = {
  start: "items-start",
  center: "items-center",
  end: "items-end",
  stretch: "items-stretch",
};

/** 双向间距类名。 */
export function gapClass(size: SpaceSize): string {
  return GAP[size];
}

/** 横向间距类名。 */
export function colGapClass(size: SpaceSize): string {
  return GAP_X[size];
}

/** 纵向间距类名。 */
export function rowGapClass(size: SpaceSize): string {
  return GAP_Y[size];
}

/** 栅格列数类名（可按断点）；非法列数回退单列。 */
export function gridColumnsClass(n: GridColumns, breakpoint: Breakpoint = ""): string {
  return COLUMNS[n]?.[breakpoint] ?? COLUMNS[1][breakpoint] ?? COLUMNS[1][""];
}

/** 堆叠交叉轴对齐类名。 */
export function stackAlignClass(value: StackAlign): string {
  return STACK_ALIGN[value];
}

/** 堆叠主轴分布类名。 */
export function stackJustifyClass(value: StackJustify): string {
  return STACK_JUSTIFY[value];
}

/** 栅格交叉轴对齐类名。 */
export function gridAlignClass(value: GridAlign): string {
  return GRID_ALIGN[value];
}
