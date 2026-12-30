import { describe, expect, it } from "vite-plus/test";
import { createFlowSchema } from "../operations";
import { parseFlowSchema, serializeFlowSchema, serializeFlowSchemaToString } from "../serialize";
import type { FlowSchemaV1 } from "../types";

function sample(): FlowSchemaV1 {
  return createFlowSchema({
    id: "leave",
    title: "请假审批",
    nodes: [
      { key: "n1", type: "start", label: "开始", x: 0, y: 0 },
      {
        key: "n2",
        type: "approval",
        label: "主管审批",
        x: 220,
        y: 0,
        assignees: [{ type: "user", value: "manager" }],
        formId: "leave-form",
      },
      { key: "n3", type: "end", label: "结束", x: 440, y: 0 },
    ],
    edges: [
      { key: "e1", from: "n1", to: "n2" },
      { key: "e2", from: "n2", to: "n3", label: "通过", condition: "days <= 3" },
    ],
  });
}

describe("serializeFlowSchema", () => {
  it("保留节点 key 与连线条件", () => {
    const serialized = serializeFlowSchema(sample());
    expect(serialized).toMatchObject({ version: 1, id: "leave", title: "请假审批" });
    expect(serialized.nodes[1]).toMatchObject({
      key: "n2",
      assignees: [{ type: "user", value: "manager" }],
    });
    expect(serialized.edges[1]).toMatchObject({ from: "n2", to: "n3", condition: "days <= 3" });
  });

  it("导出 JSON 字符串可读", () => {
    const json = serializeFlowSchemaToString(sample(), 0);
    expect(json).not.toContain("\n");
    expect(JSON.parse(json).nodes).toHaveLength(3);
  });
});

describe("parseFlowSchema", () => {
  it("只保留白名单字段并忽略未知节点类型", () => {
    const parsed = parseFlowSchema({
      version: 1,
      id: "leave",
      nodes: [
        { key: "n1", type: "start", label: "开始", evil: () => 1 },
        { key: "n2", type: "unknown", label: "未知" },
        { key: "n3", type: "end", label: "结束" },
      ],
      edges: [
        { key: "e1", from: "n1", to: "n3" },
        { key: "e2", from: "n1", to: "missing" },
      ],
    });
    expect(parsed.nodes).toHaveLength(2);
    expect(parsed.nodes[0]).not.toHaveProperty("evil");
    expect(parsed.edges).toHaveLength(1);
  });

  it("重新生成重复或缺失的 key 并重映射连线", () => {
    const parsed = parseFlowSchema({
      version: 1,
      nodes: [
        { key: "n1", type: "start", label: "开始" },
        { key: "n1", type: "approval", label: "审批" },
        { type: "end", label: "结束" },
      ],
      edges: [
        { key: "e1", from: "n1", to: "n1_2" },
        { key: "e2", from: "n1_2", to: "n3" },
      ],
    });
    expect(parsed.nodes.map((node) => node.key)).toEqual(["n1", "n1_2", "n3"]);
    expect(parsed.edges.map((edge) => [edge.from, edge.to])).toEqual([
      ["n1", "n1_2"],
      ["n1_2", "n3"],
    ]);
  });

  it("校验 version 与 JSON 格式", () => {
    expect(() => parseFlowSchema({ version: 2 })).toThrow("version 1");
    expect(() => parseFlowSchema("{")).toThrow("JSON 格式无效");
    expect(() => parseFlowSchema("[]")).toThrow("必须是对象");
  });
});
