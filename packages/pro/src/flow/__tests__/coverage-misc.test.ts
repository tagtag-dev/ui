import { describe, expect, it } from "vite-plus/test";
import type { FlowNodeType, FlowSchemaV1 } from "../types";
import { isFlowApprovalMode } from "../registry";
import { parseFlowSchema, serializeFlowSchema, serializeFlowSchemaToString } from "../serialize";
import { createFlowSchema, moveFlowNode, nextEdgeKey, validateFlowSchema } from "../operations";

describe("流程注册表与 Schema 辅助", () => {
  it("审批模式类型守卫覆盖所有分支", () => {
    expect(isFlowApprovalMode("any")).toBe(true);
    expect(isFlowApprovalMode("all")).toBe(true);
    expect(isFlowApprovalMode("sequential")).toBe(true);
    expect(isFlowApprovalMode("other")).toBe(false);
    expect(isFlowApprovalMode(null)).toBe(false);
  });

  it("导入时清洗处理人规则与表单绑定", () => {
    const parsed = parseFlowSchema({
      version: 1,
      id: "clean",
      nodes: [
        { type: "task", key: "t1", assignees: "bad" },
        {
          type: "task",
          key: "t2",
          assignees: [
            null,
            { type: "bad" },
            { type: "user", value: " " },
            { type: "user", value: " alice " },
            { type: "initiator" },
          ],
        },
        { type: "task", key: "t3", assignees: [{ type: "bad" }] },
        {
          type: "task",
          key: "f1",
          formBinding: {
            formId: " form ",
            mode: "edit",
            fieldPermissions: { a: "readonly", b: "bad" },
          },
        },
        { type: "task", key: "f2", formBinding: { mode: "bad", fieldPermissions: "bad" } },
        { type: "task", key: "f3", formBinding: { fieldPermissions: { bad: "x" } } },
        { type: "task", key: "f4", formBinding: { mode: "readonly" } },
        { type: "task", key: "f5", formBinding: { mode: "create" } },
        { type: "task", key: "f6", formBinding: "bad" },
        {
          type: "task",
          key: "f7",
          formBinding: {
            fieldPermissions: { a: "visible", b: "hidden", c: "required" },
          },
        },
        { type: "task", key: "f8", formBinding: { formId: " " } },
      ],
      edges: [],
    });
    const byKey = Object.fromEntries(parsed.nodes.map((node) => [node.key, node]));
    expect(byKey.t1).not.toHaveProperty("assignees");
    expect(byKey.t2?.assignees).toEqual([{ type: "user", value: "alice" }, { type: "initiator" }]);
    expect(byKey.t3).not.toHaveProperty("assignees");
    expect(byKey.f1?.formBinding).toEqual({
      formId: "form",
      mode: "edit",
      fieldPermissions: { a: "readonly" },
    });
    expect(byKey.f2).not.toHaveProperty("formBinding");
    expect(byKey.f3).not.toHaveProperty("formBinding");
    expect(byKey.f4?.formBinding).toEqual({ mode: "readonly" });
    expect(byKey.f5?.formBinding).toEqual({ mode: "create" });
    expect(byKey.f6).not.toHaveProperty("formBinding");
    expect(byKey.f7?.formBinding?.fieldPermissions).toEqual({
      a: "visible",
      b: "hidden",
      c: "required",
    });
    expect(byKey.f8).not.toHaveProperty("formBinding");

    const serialized = serializeFlowSchema(parsed);
    expect(serialized.version).toBe(1);
    expect(JSON.parse(serializeFlowSchemaToString(parsed, 0))).toEqual(serialized);
  });

  it("Schema 归一化覆盖非法端点、重复 key 与坐标回退", () => {
    const schema = createFlowSchema({
      nodes: [
        { key: "a", type: "task", label: "A", x: 0, y: 0 },
        { key: "b", type: "task", label: "B", x: 0, y: 0 },
      ],
      edges: [
        { key: "x1", from: "a", to: 5 as unknown as string },
        { key: "x2", from: "a", to: "" },
        { key: "x3", from: 5 as unknown as string, to: "a" },
        { key: "x4", from: undefined as unknown as string, to: "a" },
        { key: "x5", from: "", to: "a" },
        { key: "custom", from: "a", to: "b" },
      ],
    });
    expect(schema.edges.map((edge) => [edge.key, edge.from, edge.to])).toEqual([
      ["custom", "a", "b"],
    ]);
    expect(nextEdgeKey(schema)).toBe("e1");
    expect(
      nextEdgeKey({
        edges: [
          { key: "custom", from: "a", to: "b" },
          { key: "e3", from: "b", to: "a" },
        ],
      }),
    ).toBe("e4");

    const badSchema: FlowSchemaV1 = {
      version: 1,
      id: "bad",
      nodes: [
        { key: "bad", type: "task", label: "坏", x: Number.NaN, y: Number.POSITIVE_INFINITY },
      ],
      edges: [],
    };
    expect(moveFlowNode(badSchema, "bad", Number.NaN, Number.NaN).nodes[0]).toMatchObject({
      x: 0,
      y: 0,
    });
    expect(createFlowSchema({}).id).toBe("flow");
    const emptyType = createFlowSchema({
      nodes: [{ key: "x", type: "unknown" as FlowNodeType, label: "X", x: 1, y: 2 }],
    });
    expect(emptyType.nodes[0]?.type).toBe("task");
  });

  it("校验并行度与条件默认分支", () => {
    const valid: FlowSchemaV1 = {
      version: 1,
      id: "valid",
      nodes: [
        { key: "s", type: "start", label: "开始", x: 0, y: 0 },
        { key: "c", type: "condition", label: "分支", x: 0, y: 0, expression: "x > 1" },
        { key: "f", type: "fork", label: "并行", x: 0, y: 0 },
        { key: "a", type: "task", label: "A", x: 0, y: 0 },
        { key: "b", type: "task", label: "B", x: 0, y: 0 },
        { key: "j", type: "join", label: "汇聚", x: 0, y: 0 },
        { key: "e", type: "end", label: "结束", x: 0, y: 0 },
        { key: "c2", type: "condition", label: "分支2", x: 0, y: 0, expression: "" },
      ],
      edges: [
        { key: "e1", from: "s", to: "c" },
        { key: "e2", from: "c", to: "f", condition: "x > 1" },
        { key: "e3", from: "c", to: "e" },
        { key: "e4", from: "f", to: "a" },
        { key: "e5", from: "f", to: "b" },
        { key: "e6", from: "a", to: "j" },
        { key: "e7", from: "b", to: "j" },
        { key: "e8", from: "j", to: "e" },
        { key: "e9", from: "c2", to: "e" },
      ],
    };
    const codes = validateFlowSchema(valid).map((issue) => issue.code);
    expect(codes).not.toContain("fork-degree");
    expect(codes).not.toContain("join-degree");
    expect(codes).not.toContain("default-branch");
  });
});
