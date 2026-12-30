import { describe, expect, it } from "vite-plus/test";
import { buildConditionTargetGroups, conditionValueControl, parseOptionLines } from "../inspector";
import { createFormSchema, duplicateFields, moveFields, removeFields } from "../operations";
import { useFormDesigner } from "../composables/useFormDesigner";
import type { DesignField, FormSchemaV1 } from "../types";

function field(patch: Partial<DesignField> = {}): DesignField {
  return { key: "f1", name: "name", widget: "input", span: 24, ...patch };
}

function schemaWithContainers(): FormSchemaV1 {
  return createFormSchema({
    id: "ux",
    title: "UX 测试表单",
    fields: [
      field({ key: "top1", name: "top1", label: "顶层一" }),
      field({ key: "top2", name: "top2", label: "顶层二" }),
      field({ key: "top3", name: "top3", label: "顶层三" }),
      field({
        key: "g1",
        name: "g1",
        label: "基础信息",
        widget: "group",
        container: "group",
        children: [
          field({ key: "c1", name: "leaveType", label: "请假类型", widget: "select" }),
          field({ key: "c2", name: "", label: "未命名输入", widget: "input" }),
          field({ key: "c3", name: "days", label: "天数", widget: "number" }),
        ],
      }),
    ],
  });
}

describe("conditionValueControl", () => {
  it("按参考字段控件映射比较值输入方式", () => {
    expect(conditionValueControl("select")).toBe("select");
    expect(conditionValueControl("radio")).toBe("select");
    expect(conditionValueControl("switch")).toBe("boolean");
    expect(conditionValueControl("checkbox")).toBe("boolean");
    expect(conditionValueControl("date")).toBe("date");
    expect(conditionValueControl("datetime")).toBe("date");
    expect(conditionValueControl("number")).toBe("number");
    expect(conditionValueControl("slider")).toBe("number");
    expect(conditionValueControl("input")).toBe("text");
    expect(conditionValueControl(undefined)).toBe("text");
  });
});

describe("buildConditionTargetGroups", () => {
  it("按所在容器分组，label 带字段 name 以便区分同名标签", () => {
    const groups = buildConditionTargetGroups(schemaWithContainers().fields, "top1");
    const labels = groups.map((group) => group.label);
    expect(labels).toContain("表单顶层");
    expect(labels).toContain("基础信息");
    const group = groups.find((item) => item.label === "基础信息")!;
    expect(group.items.find((item) => item.value === "leaveType")?.label).toBe(
      "请假类型 · leaveType",
    );
    expect(group.items.some((item) => item.value === "g1")).toBe(false);
  });

  it("未命名字段保留但置灰并提示先填写字段名，同时排除自身与容器", () => {
    const groups = buildConditionTargetGroups(schemaWithContainers().fields, "top1");
    const group = groups.find((item) => item.label === "基础信息")!;
    const unnamed = group.items.find((item) => item.disabled);
    expect(unnamed?.description).toBe("请先填写字段名");
    const topGroup = groups.find((item) => item.label === "表单顶层")!;
    expect(topGroup.items.some((item) => item.value === "top1")).toBe(false);
  });
});

describe("parseOptionLines", () => {
  it("解析 名称,值 / 中文逗号 / Tab / 仅名称 并跳过空行", () => {
    const rows = parseOptionLines("选项A,1\n选项B，2\n选项C\t3\n\n  选项D  \n ,5 ");
    expect(rows).toEqual([
      { label: "选项A", value: "1" },
      { label: "选项B", value: "2" },
      { label: "选项C", value: "3" },
      { label: "选项D", value: "选项D" },
    ]);
  });
});

describe("多选批量操作纯函数", () => {
  it("moveFields 保持相对顺序移动同父级字段，跨父级拒绝移动", () => {
    const schema = schemaWithContainers();
    const moved = moveFields(schema, ["top1", "top3"], 2);
    expect(moved.fields.map((item) => item.key).slice(0, 4)).toEqual([
      "top2",
      "top1",
      "top3",
      "g1",
    ]);
    expect(moveFields(schema, ["top1", "c1"], 0)).toBe(schema);
  });

  it("removeFields 与 duplicateFields 批量删除 / 复制同父级字段", () => {
    const schema = schemaWithContainers();
    const removed = removeFields(schema, ["top1", "top3"]);
    expect(removed.fields.map((item) => item.key)).toEqual(["top2", "g1"]);

    const duplicated = duplicateFields(schema, ["top1", "top2"]);
    expect(duplicated.fields).toHaveLength(6);
    const keys = duplicated.fields.map((item) => item.key);
    expect(new Set(keys).size).toBe(6);
    expect(duplicated.fields[2]?.name).not.toBe("top2");
  });
});

describe("useFormDesigner 多选与一步撤销", () => {
  it("toggleSelection 限制同父级多选，跨父级改为单选", () => {
    const designer = useFormDesigner({ schema: schemaWithContainers() });
    designer.select("top1");
    designer.toggleSelection("top2");
    expect(designer.selectedKeys.value).toEqual(["top1", "top2"]);
    expect(designer.selectedKey.value).toBe("top1");

    designer.toggleSelection("c1");
    expect(designer.selectedKeys.value).toEqual(["c1"]);
  });

  it("批量删除与整体移动均可一步撤销", () => {
    let clock = 0;
    const designer = useFormDesigner({
      schema: schemaWithContainers(),
      now: () => clock,
      editWindowMs: 500,
    });
    designer.selectMany(["top1", "top2"]);
    designer.removeSelection();
    expect(designer.schema.value.fields.map((item) => item.key)).toEqual(["top3", "g1"]);
    clock += 10;
    designer.undo();
    expect(designer.schema.value.fields.map((item) => item.key)).toEqual([
      "top1",
      "top2",
      "top3",
      "g1",
    ]);

    clock += 1000;
    designer.selectMany(["top1", "top3"]);
    designer.moveMany(["top1", "top3"], 2);
    expect(designer.schema.value.fields.map((item) => item.key).slice(0, 3)).toEqual([
      "top2",
      "top1",
      "top3",
    ]);
    designer.undo();
    expect(designer.schema.value.fields.map((item) => item.key)).toEqual([
      "top1",
      "top2",
      "top3",
      "g1",
    ]);
  });

  it("批量复制把新副本设为当前多选并一步撤销", () => {
    const designer = useFormDesigner({ schema: schemaWithContainers() });
    designer.selectMany(["top1", "top2"]);
    designer.duplicateSelection();
    expect(designer.schema.value.fields).toHaveLength(6);
    expect(designer.selectedKeys.value).toHaveLength(2);
    expect(designer.selectedKeys.value).not.toContain("top1");
    designer.undo();
    expect(designer.schema.value.fields.map((item) => item.key)).toEqual([
      "top1",
      "top2",
      "top3",
      "g1",
    ]);
  });
});
