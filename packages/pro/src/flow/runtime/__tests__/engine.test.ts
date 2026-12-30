import { describe, expect, it } from "vite-plus/test";
import type { FlowSchemaV1 } from "../../types";
import {
  cancelFlowInstance,
  completeFlowTask,
  getCurrentNode,
  getPendingTask,
  isFlowFinished,
  startFlowInstance,
} from "../engine";
import { FlowRuntimeError } from "../types";

function leaveSchema(): FlowSchemaV1 {
  return {
    version: 1,
    id: "leave-flow",
    nodes: [
      { key: "s", type: "start", label: "发起申请", x: 0, y: 0 },
      {
        key: "m1",
        type: "approval",
        label: "主管审批",
        x: 200,
        y: 0,
        assignees: [{ type: "user", value: "manager" }],
      },
      { key: "c1", type: "condition", label: "天数 > 3", x: 400, y: 0, expression: "days > 3" },
      {
        key: "m2",
        type: "approval",
        label: "人事审批",
        x: 600,
        y: 0,
        assignees: [{ type: "user", value: "hr" }],
      },
      { key: "cc1", type: "cc", label: "抄送行政", x: 800, y: 0 },
      { key: "e", type: "end", label: "结束", x: 1000, y: 0 },
    ],
    edges: [
      { key: "e1", from: "s", to: "m1" },
      { key: "e2", from: "m1", to: "c1" },
      { key: "e3", from: "c1", to: "m2" },
      { key: "e4", from: "m2", to: "cc1" },
      { key: "e5", from: "cc1", to: "e" },
      { key: "e6", from: "c1", to: "e" },
    ],
  };
}

describe("startFlowInstance", () => {
  it("启动后自动推进到第一个待办", () => {
    const schema = leaveSchema();
    const instance = startFlowInstance(schema, { id: "f1", now: 1000 });
    expect(instance.id).toBe("f1");
    expect(instance.status).toBe("running");
    expect(instance.currentNodeKey).toBe("m1");
    expect(instance.completedNodeKeys).toEqual(["s"]);
    const task = getPendingTask(instance);
    expect(task).toMatchObject({
      nodeKey: "m1",
      status: "pending",
      assignee: "manager",
      key: "t1",
    });
    expect(instance.history.map((entry) => entry.type)).toEqual(["start", "auto", "enter"]);
  });

  it("缺少开始节点时抛出异常", () => {
    const schema = leaveSchema();
    schema.nodes = schema.nodes.filter((node) => node.type !== "start");
    expect(() => startFlowInstance(schema)).toThrow(FlowRuntimeError);
  });
});

describe("completeFlowTask", () => {
  it("条件为真时走人事审批，抄送自动通过后结束", () => {
    const schema = leaveSchema();
    const started = startFlowInstance(schema, { id: "f2", now: 1000, variables: { days: 5 } });
    const afterManager = completeFlowTask(started, schema, "t1", {
      now: 2000,
      operator: "manager",
    });
    expect(afterManager.currentNodeKey).toBe("m2");
    expect(afterManager.completedNodeKeys).toContain("m1");
    expect(afterManager.completedNodeKeys).toContain("c1");
    expect(getPendingTask(afterManager)?.nodeKey).toBe("m2");

    const finished = completeFlowTask(afterManager, schema, "t2", {
      now: 3000,
      outcome: "approve",
    });
    expect(finished.status).toBe("completed");
    expect(finished.currentNodeKey).toBeNull();
    expect(finished.completedNodeKeys).toEqual(["s", "m1", "c1", "m2", "cc1", "e"]);
    expect(isFlowFinished(finished)).toBe(true);
    expect(finished.history.at(-1)?.type).toBe("end");
  });

  it("条件为假时直接结束", () => {
    const schema = leaveSchema();
    const started = startFlowInstance(schema, { id: "f3", now: 1000, variables: { days: 2 } });
    const finished = completeFlowTask(started, schema, "t1", { now: 2000 });
    expect(finished.status).toBe("completed");
    expect(finished.completedNodeKeys).toEqual(["s", "m1", "c1", "e"]);
    expect(finished.tasks).toHaveLength(1);
  });

  it("拒绝后流程取消", () => {
    const schema = leaveSchema();
    const started = startFlowInstance(schema, { now: 1000 });
    const cancelled = completeFlowTask(started, schema, "t1", {
      now: 2000,
      outcome: "reject",
      comment: "材料不全",
    });
    expect(cancelled.status).toBe("cancelled");
    expect(cancelled.currentNodeKey).toBeNull();
    expect(cancelled.tasks[0]).toMatchObject({ outcome: "reject", comment: "材料不全" });
    expect(cancelled.history.at(-1)?.type).toBe("cancel");
  });

  it("驳回到上一审批节点会回退并重置后续进度", () => {
    const schema = leaveSchema();
    const started = startFlowInstance(schema, { now: 1000, variables: { days: 5 } });
    const atHr = completeFlowTask(started, schema, "t1", { now: 2000 });
    expect(atHr.currentNodeKey).toBe("m2");
    const rejected = completeFlowTask(atHr, schema, "t2", {
      now: 3000,
      outcome: "reject",
      rejectTo: "m1",
      comment: "请补充证明",
    });
    expect(rejected.status).toBe("running");
    expect(rejected.currentNodeKey).toBe("m1");
    expect(rejected.completedNodeKeys).toEqual(["s"]);
    expect(rejected.tasks).toHaveLength(3);
    expect(getPendingTask(rejected)).toMatchObject({ nodeKey: "m1", status: "pending" });
    expect(rejected.history.find((entry) => entry.type === "reject")?.message).toBe(
      "驳回：人事审批 → 主管审批",
    );
    const again = completeFlowTask(rejected, schema, "t3", { now: 4000 });
    expect(again.currentNodeKey).toBe("m2");
    expect(getPendingTask(again)?.nodeKey).toBe("m2");
  });

  it("驳回到自身会重新生成待办", () => {
    const schema = leaveSchema();
    const started = startFlowInstance(schema, { now: 1000 });
    const rejected = completeFlowTask(started, schema, "t1", {
      now: 2000,
      outcome: "reject",
      rejectTo: "m1",
    });
    expect(rejected.currentNodeKey).toBe("m1");
    expect(rejected.completedNodeKeys).toEqual(["s"]);
    expect(rejected.tasks).toHaveLength(2);
    expect(getPendingTask(rejected)?.key).toBe("t2");
  });

  it("驳回目标非法时抛错", () => {
    const schema = leaveSchema();
    const started = startFlowInstance(schema, { now: 1000 });
    expect(() =>
      completeFlowTask(started, schema, "t1", { outcome: "reject", rejectTo: "missing" }),
    ).toThrow(FlowRuntimeError);
    expect(() =>
      completeFlowTask(started, schema, "t1", { outcome: "reject", rejectTo: "s" }),
    ).toThrow(FlowRuntimeError);
  });

  it("处理时合并变量", () => {
    const schema = leaveSchema();
    const started = startFlowInstance(schema, { now: 1000 });
    const next = completeFlowTask(started, schema, "t1", { now: 2000, variables: { days: 1 } });
    expect(next.variables).toEqual({ days: 1 });
  });

  it("重复处理同一个待办会抛错", () => {
    const schema = leaveSchema();
    const started = startFlowInstance(schema, { now: 1000 });
    const next = completeFlowTask(started, schema, "t1", { now: 2000 });
    expect(() => completeFlowTask(next, schema, "t1", { now: 3000 })).toThrow(FlowRuntimeError);
  });

  it("待办不存在时抛错", () => {
    const schema = leaveSchema();
    const started = startFlowInstance(schema, { now: 1000 });
    expect(() => completeFlowTask(started, schema, "missing")).toThrow(FlowRuntimeError);
  });

  it("出边条件优先于条件节点表达式", () => {
    const schema = leaveSchema();
    schema.nodes.find((node) => node.key === "c1")!.expression = "true";
    schema.edges.find((edge) => edge.key === "e6")!.condition = "days <= 3";
    const started = startFlowInstance(schema, { now: 1000, variables: { days: 2 } });
    const next = completeFlowTask(started, schema, "t1", { now: 2000 });
    expect(next.status).toBe("completed");
    expect(next.completedNodeKeys).toContain("e");
  });

  it("条件表达式非法时记录问题并停在当前节点", () => {
    const schema = leaveSchema();
    schema.nodes.find((node) => node.key === "c1")!.expression = "days >";
    const started = startFlowInstance(schema, { now: 1000, variables: { days: 5 } });
    const next = completeFlowTask(started, schema, "t1", { now: 2000 });
    expect(next.status).toBe("running");
    expect(next.currentNodeKey).toBe("c1");
    expect(next.issues[0]?.code).toBe("expression-error");
  });
});

describe("异常流程", () => {
  it("自动节点环路触发 loop-guard", () => {
    const schema: FlowSchemaV1 = {
      version: 1,
      id: "loop",
      nodes: [
        { key: "s", type: "start", label: "开始", x: 0, y: 0 },
        { key: "a", type: "cc", label: "A", x: 100, y: 0 },
        { key: "b", type: "service", label: "B", x: 200, y: 0 },
      ],
      edges: [
        { key: "e1", from: "s", to: "a" },
        { key: "e2", from: "a", to: "b" },
        { key: "e3", from: "b", to: "a" },
      ],
    };
    const instance = startFlowInstance(schema, { now: 1000 });
    expect(instance.status).toBe("running");
    expect(instance.issues[0]?.code).toBe("loop-guard");
  });

  it("人工节点没有出边时记录 dead-end", () => {
    const schema: FlowSchemaV1 = {
      version: 1,
      id: "dead",
      nodes: [
        { key: "s", type: "start", label: "开始", x: 0, y: 0 },
        { key: "t", type: "task", label: "孤岛任务", x: 200, y: 0 },
      ],
      edges: [{ key: "e1", from: "s", to: "t" }],
    };
    const started = startFlowInstance(schema, { now: 1000 });
    const next = completeFlowTask(started, schema, "t1", { now: 2000 });
    expect(next.issues[0]?.code).toBe("dead-end");
  });

  it("手动取消流程", () => {
    const schema = leaveSchema();
    const started = startFlowInstance(schema, { now: 1000 });
    const cancelled = cancelFlowInstance(started, "申请人撤回", 2000);
    expect(cancelled.status).toBe("cancelled");
    expect(cancelled.currentNodeKey).toBeNull();
    expect(cancelled.history.at(-1)?.message).toBe("申请人撤回");
    expect(cancelFlowInstance(cancelled).status).toBe("cancelled");
  });
});

describe("查询辅助", () => {
  it("getCurrentNode 与 getPendingTask", () => {
    const schema = leaveSchema();
    const started = startFlowInstance(schema, { now: 1000 });
    expect(getCurrentNode(started, schema)?.label).toBe("主管审批");
    expect(getPendingTask(started)?.label).toBe("主管审批");
    expect(getCurrentNode({ ...started, currentNodeKey: null }, schema)).toBeUndefined();
  });
});

describe("service 节点执行失败", () => {
  it("handler 抛错时记录 service-error 并令令牌等待", () => {
    const schema: FlowSchemaV1 = {
      version: 1,
      id: "svc-fail",
      nodes: [
        { key: "s", type: "start", label: "开始", x: 0, y: 0 },
        {
          key: "svc",
          type: "service",
          label: "通知服务",
          x: 100,
          y: 0,
          props: { handler: "boom" },
        },
        { key: "e", type: "end", label: "结束", x: 200, y: 0 },
      ],
      edges: [
        { key: "e1", from: "s", to: "svc" },
        { key: "e2", from: "svc", to: "e" },
      ],
    };
    const instance = startFlowInstance(schema, {
      now: 1000,
      services: {
        boom: () => {
          throw new Error("下游超时");
        },
      },
    });
    expect(instance.status).toBe("running");
    const issue = instance.issues.find((entry) => entry.code === "service-error");
    expect(issue?.message).toContain("下游超时");
    expect(instance.tokens.some((token) => token.status === "waiting")).toBe(true);
    expect(instance.events.some((event) => event.type === "service-failed")).toBe(true);
  });

  it("handler 正常返回时继续推进并合并变量", () => {
    const schema: FlowSchemaV1 = {
      version: 1,
      id: "svc-ok",
      nodes: [
        { key: "s", type: "start", label: "开始", x: 0, y: 0 },
        { key: "svc", type: "service", label: "取数", x: 100, y: 0 },
        { key: "e", type: "end", label: "结束", x: 200, y: 0 },
      ],
      edges: [
        { key: "e1", from: "s", to: "svc" },
        { key: "e2", from: "svc", to: "e" },
      ],
    };
    const instance = startFlowInstance(schema, {
      now: 1000,
      services: { svc: () => ({ variables: { fetched: true }, message: "done" }) },
    });
    expect(instance.status).toBe("completed");
    expect(instance.variables.fetched).toBe(true);
    expect(instance.history.some((entry) => entry.message.includes("done"))).toBe(true);
  });
});
