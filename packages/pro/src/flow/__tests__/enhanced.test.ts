import { describe, expect, it } from "vite-plus/test";
import { useFlowDesigner } from "../composables/useFlowDesigner";
import { createFlowSchema, reconnectFlowEdge, validateFlowSchema } from "../operations";
import { parseFlowSchema, serializeFlowSchema } from "../serialize";
import { FLOW_NODE_DEFINITIONS } from "../registry";
import type { FlowSchemaV1 } from "../types";

describe("流程 Schema 新增字段与校验", () => {
  it("导入 / 导出保留处理人规则、审批模式、时限与表单绑定", () => {
    const parsed = parseFlowSchema({
      version: 1,
      id: "enhanced",
      nodes: [
        { key: "s", type: "start", label: "开始" },
        {
          key: "a",
          type: "approval",
          label: "审批",
          assignees: [
            { type: "role", value: "manager" },
            { type: "initiator" },
            { type: "bad", value: "x" },
            { type: "user", value: "" },
          ],
          approvalMode: "all",
          dueInMinutes: 30,
          formId: "f1",
          formBinding: {
            formId: "f2",
            mode: "edit",
            fieldPermissions: { title: "readonly", bad: "weird" },
          },
        },
        { key: "f", type: "fork", label: "并行" },
        { key: "j", type: "join", label: "汇聚" },
        { key: "e", type: "end", label: "结束" },
      ],
      edges: [
        { key: "e1", from: "s", to: "a" },
        { key: "e2", from: "a", to: "f" },
        { key: "e3", from: "f", to: "j" },
        { key: "e4", from: "f", to: "e" },
        { key: "e5", from: "j", to: "e" },
      ],
    });
    const approval = parsed.nodes.find((item) => item.key === "a");
    expect(approval?.assignees).toEqual([
      { type: "role", value: "manager" },
      { type: "initiator" },
    ]);
    expect(approval?.approvalMode).toBe("all");
    expect(approval?.dueInMinutes).toBe(30);
    expect(approval?.formBinding).toEqual({
      formId: "f2",
      mode: "edit",
      fieldPermissions: { title: "readonly" },
    });
    const roundtrip = parseFlowSchema(serializeFlowSchema(parsed));
    expect(roundtrip.nodes.find((item) => item.key === "a")).toMatchObject({
      approvalMode: "all",
      dueInMinutes: 30,
    });
  });

  it("节点面板包含 fork / join，校验检查出入度与处理人规则", () => {
    expect(FLOW_NODE_DEFINITIONS.map((item) => item.type)).toEqual(
      expect.arrayContaining(["fork", "join"]),
    );
    const schema = createFlowSchema({
      id: "check",
      nodes: [
        { key: "s", type: "start", label: "开始", x: 0, y: 0 },
        { key: "f", type: "fork", label: "分支", x: 100, y: 0 },
        { key: "j", type: "join", label: "汇聚", x: 300, y: 0 },
        {
          key: "a",
          type: "approval",
          label: "审批",
          x: 200,
          y: 0,
          assignees: [{ type: "role", value: "" }],
        },
        { key: "e", type: "end", label: "结束", x: 400, y: 0 },
      ],
      edges: [
        { key: "e1", from: "s", to: "f" },
        { key: "e2", from: "f", to: "a" },
        { key: "e3", from: "a", to: "j" },
        { key: "e4", from: "j", to: "e" },
      ],
    });
    const codes = validateFlowSchema(schema).map((issue) => issue.code);
    expect(codes).toContain("fork-degree");
    expect(codes).toContain("join-degree");
    expect(codes).toContain("invalid-assignee");
  });
});

function branchSchema(): FlowSchemaV1 {
  return createFlowSchema({
    id: "branch",
    nodes: [
      { key: "s", type: "start", label: "开始", x: 0, y: 0 },
      { key: "c", type: "condition", label: "条件", x: 100, y: 0 },
      { key: "a", type: "task", label: "A", x: 200, y: 0 },
      { key: "b", type: "task", label: "B", x: 200, y: 100 },
      { key: "e", type: "end", label: "结束", x: 300, y: 0 },
    ],
    edges: [
      { key: "e1", from: "s", to: "c" },
      { key: "e2", from: "c", to: "a", condition: "x > 1" },
      { key: "e3", from: "a", to: "e" },
      { key: "e4", from: "b", to: "e" },
    ],
  });
}

describe("流程设计器 · 连线重连与条件校验", () => {
  it("重连连线端点并拒绝非法改动", () => {
    const schema = branchSchema();
    const moved = reconnectFlowEdge(schema, "e2", { to: "b" });
    expect(moved.edges.find((edge) => edge.key === "e2")).toMatchObject({
      from: "c",
      to: "b",
      condition: "x > 1",
    });
    expect(reconnectFlowEdge(schema, "e2", { from: "c" })).toBe(schema);
    expect(reconnectFlowEdge(schema, "missing", { to: "b" })).toBe(schema);
    expect(reconnectFlowEdge(schema, "e2", { to: "c" })).toBe(schema);
    expect(reconnectFlowEdge(schema, "e2", { to: "s" })).toBe(schema);
    expect(reconnectFlowEdge(schema, "e2", { from: "e" })).toBe(schema);
    expect(reconnectFlowEdge(schema, "e2", { to: "missing" })).toBe(schema);
    expect(reconnectFlowEdge(schema, "e2", { from: "a" })).toBe(schema);

    const duplicate = createFlowSchema({
      id: "dup",
      nodes: [
        { key: "s", type: "start", label: "开始", x: 0, y: 0 },
        { key: "a", type: "task", label: "A", x: 100, y: 0 },
        { key: "b", type: "task", label: "B", x: 100, y: 100 },
      ],
      edges: [
        { key: "e1", from: "s", to: "a" },
        { key: "e2", from: "s", to: "b" },
      ],
    });
    expect(reconnectFlowEdge(duplicate, "e2", { to: "a" })).toBe(duplicate);
  });

  it("设计器重连记录撤销历史，非法重连不产生历史", () => {
    const designer = useFlowDesigner({ schema: branchSchema() });
    expect(designer.reconnectEdge("e2", { to: "b" })).toBe(true);
    expect(designer.edges.value.find((edge) => edge.key === "e2")?.to).toBe("b");
    expect(designer.selection.value).toEqual({ kind: "edge", key: "e2" });
    designer.undo();
    expect(designer.edges.value.find((edge) => edge.key === "e2")?.to).toBe("a");

    expect(designer.reconnectEdge("e2", { to: "c" })).toBe(false);
    expect(designer.reconnectEdge("missing", { to: "b" })).toBe(false);
  });

  it("校验条件表达式语法与缺失默认分支", () => {
    const schema = branchSchema();
    const codes = validateFlowSchema(schema).map((issue) => issue.code);
    expect(codes).toContain("default-branch");

    const withDefault = createFlowSchema({
      ...schema,
      edges: [...schema.edges, { key: "e5", from: "c", to: "e" }],
    });
    expect(validateFlowSchema(withDefault).some((issue) => issue.code === "default-branch")).toBe(
      false,
    );

    const withNodeExpression = createFlowSchema({
      ...schema,
      nodes: schema.nodes.map((node) =>
        node.key === "c" ? { ...node, expression: "flag" } : node,
      ),
    });
    expect(
      validateFlowSchema(withNodeExpression).some((issue) => issue.code === "default-branch"),
    ).toBe(false);

    const badNode = createFlowSchema({
      ...schema,
      nodes: schema.nodes.map((node) =>
        node.key === "c" ? { ...node, expression: "days >" } : node,
      ),
    });
    expect(validateFlowSchema(badNode).some((issue) => issue.code === "invalid-condition")).toBe(
      true,
    );

    const badEdge = createFlowSchema({
      ...withDefault,
      edges: withDefault.edges.map((edge) =>
        edge.key === "e5" ? { ...edge, condition: "flag >" } : edge,
      ),
    });
    expect(validateFlowSchema(badEdge).some((issue) => issue.code === "invalid-condition")).toBe(
      true,
    );
  });
});
