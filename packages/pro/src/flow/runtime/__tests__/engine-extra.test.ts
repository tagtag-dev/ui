import { describe, expect, it } from "vite-plus/test";
import type { FlowSchemaV1 } from "../../types";
import { cancelFlowInstance, completeFlowTask, startFlowInstance } from "../engine";
import { FlowRuntimeError } from "../types";

function baseNodes() {
  return [
    { key: "s", type: "start" as const, label: "开始", x: 0, y: 0 },
    { key: "a", type: "cc" as const, label: "A", x: 100, y: 0 },
    { key: "b", type: "end" as const, label: "结束", x: 200, y: 0 },
  ];
}

describe("selectNextEdge 额外分支", () => {
  it("条件表达式非法时记录 expression-error", () => {
    const schema: FlowSchemaV1 = {
      version: 1,
      id: "cond",
      nodes: baseNodes(),
      edges: [
        { key: "e1", from: "s", to: "a", condition: "days >" },
        { key: "e2", from: "s", to: "b" },
      ],
    };
    const instance = startFlowInstance(schema, { now: 1, variables: { days: 2 } });
    expect(instance.issues[0]?.code).toBe("expression-error");
    expect(instance.currentNodeKey).toBe("s");

    const cancelled = cancelFlowInstance(instance, "停止", 2);
    expect(cancelled.issues).toHaveLength(1);
  });

  it("条件分支都未命中且无默认分支时报告 no-branch", () => {
    const schema: FlowSchemaV1 = {
      version: 1,
      id: "cond",
      nodes: baseNodes(),
      edges: [
        { key: "e1", from: "s", to: "a", condition: "days > 3" },
        { key: "e2", from: "s", to: "b", condition: "days < 0" },
      ],
    };
    const instance = startFlowInstance(schema, { now: 1, variables: { days: 2 } });
    expect(instance.issues[0]?.code).toBe("no-branch");
  });

  it("条件节点表达式决定取第一条或最后一条条件分支", () => {
    const makeSchema = (expression: string): FlowSchemaV1 => ({
      version: 1,
      id: "cond",
      nodes: [
        { key: "s", type: "start", label: "开始", x: 0, y: 0 },
        { key: "c", type: "condition", label: "分支", x: 100, y: 0, expression },
        { key: "a", type: "end", label: "A", x: 200, y: 0 },
        { key: "b", type: "end", label: "B", x: 200, y: 0 },
      ],
      edges: [
        { key: "e0", from: "s", to: "c" },
        { key: "e1", from: "c", to: "a", condition: "x > 1" },
        { key: "e2", from: "c", to: "b", condition: "x > 2" },
      ],
    });

    const truthy = startFlowInstance(makeSchema("flag"), {
      now: 1,
      variables: { flag: true, x: 0 },
    });
    expect(truthy.completedNodeKeys).toContain("a");

    const falsy = startFlowInstance(makeSchema("flag"), {
      now: 1,
      variables: { flag: false, x: 0 },
    });
    expect(falsy.completedNodeKeys).toContain("b");
  });

  it("条件节点表达式非法时记录 expression-error", () => {
    const schema: FlowSchemaV1 = {
      version: 1,
      id: "cond",
      nodes: [
        { key: "s", type: "start", label: "开始", x: 0, y: 0 },
        { key: "c", type: "condition", label: "分支", x: 100, y: 0, expression: "flag >" },
        { key: "a", type: "end", label: "A", x: 200, y: 0 },
        { key: "b", type: "end", label: "B", x: 200, y: 0 },
      ],
      edges: [
        { key: "e0", from: "s", to: "c" },
        { key: "e1", from: "c", to: "a", condition: "x > 1" },
        { key: "e2", from: "c", to: "b", condition: "x > 2" },
      ],
    };
    const instance = startFlowInstance(schema, { now: 1 });
    expect(instance.issues[0]?.code).toBe("expression-error");
  });

  it("条件节点无条件出边时按表达式真假选择首尾出边", () => {
    const makeSchema = (expression: string): FlowSchemaV1 => ({
      version: 1,
      id: "cond",
      nodes: [
        { key: "s", type: "start", label: "开始", x: 0, y: 0 },
        { key: "c", type: "condition", label: "分支", x: 100, y: 0, expression },
        { key: "a", type: "end", label: "A", x: 200, y: 0 },
        { key: "b", type: "end", label: "B", x: 200, y: 0 },
      ],
      edges: [
        { key: "e0", from: "s", to: "c" },
        { key: "e1", from: "c", to: "a" },
        { key: "e2", from: "c", to: "b" },
      ],
    });

    expect(
      startFlowInstance(makeSchema("flag"), { now: 1, variables: { flag: true } })
        .completedNodeKeys,
    ).toContain("a");
    expect(
      startFlowInstance(makeSchema("flag"), { now: 1, variables: { flag: false } })
        .completedNodeKeys,
    ).toContain("b");
  });
});

describe("autoAdvance 异常分支", () => {
  it("连线指向不存在的节点时记录 unknown-node", () => {
    const schema: FlowSchemaV1 = {
      version: 1,
      id: "dangling",
      nodes: [
        { key: "s", type: "start", label: "开始", x: 0, y: 0 },
        { key: "t", type: "approval", label: "审批", x: 100, y: 0 },
      ],
      edges: [
        { key: "e1", from: "s", to: "t" },
        { key: "e2", from: "t", to: "ghost" },
      ],
    };
    const started = startFlowInstance(schema, { now: 1 });
    const next = completeFlowTask(started, schema, "t1", { now: 2 });
    expect(next.issues[0]?.code).toBe("unknown-node");
    expect(next.currentNodeKey).toBeNull();
  });

  it("待办对应节点从 Schema 移除时抛出 unknown-node", () => {
    const schema: FlowSchemaV1 = {
      version: 1,
      id: "removed",
      nodes: [
        { key: "s", type: "start", label: "开始", x: 0, y: 0 },
        { key: "t", type: "task", label: "任务", x: 100, y: 0 },
      ],
      edges: [{ key: "e1", from: "s", to: "t" }],
    };
    const started = startFlowInstance(schema, { now: 1 });
    const withoutTask: FlowSchemaV1 = {
      ...schema,
      nodes: schema.nodes.filter((node) => node.key !== "t"),
    };
    expect(() => completeFlowTask(started, withoutTask, "t1")).toThrow(FlowRuntimeError);
  });
});
