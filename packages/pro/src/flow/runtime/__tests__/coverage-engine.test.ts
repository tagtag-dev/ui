import { describe, expect, it } from "vite-plus/test";
import type { FlowNode, FlowSchemaV1 } from "../../types";
import {
  addSignTask,
  cancelFlowInstance,
  claimTask,
  completeFlowTask,
  delegateTask,
  expireTask,
  getActiveNodeKeys,
  getPendingTask,
  getPendingTasks,
  getPendingTasksFor,
  listPendingTasks,
  markCcRead,
  startFlowInstance,
  transferTask,
  withdrawFlowInstance,
} from "../engine";
import { FlowRuntimeError } from "../types";
import { parseFlowInstance } from "../serialize";

function node(key: string, type: FlowNode["type"], extra: Partial<FlowNode> = {}): FlowNode {
  return { key, type, label: key, x: 0, y: 0, ...extra };
}

function edge(key: string, from: string, to: string, extra: Record<string, unknown> = {}) {
  return { key, from, to, ...extra };
}

function simpleApproval(extra: Partial<FlowNode> = {}): FlowSchemaV1 {
  return {
    version: 1,
    id: "simple",
    nodes: [
      node("s", "start"),
      node("a", "approval", { assignees: [{ type: "user", value: "alice" }], ...extra }),
      node("e", "end"),
    ],
    edges: [edge("e1", "s", "a"), edge("e2", "a", "e")],
  };
}

function rawInstance(raw: Record<string, unknown>) {
  return parseFlowInstance({
    version: 2,
    id: "raw",
    schemaId: "simple",
    status: "running",
    currentNodeKey: null,
    tokens: [],
    tasks: [],
    ...raw,
  });
}

describe("表单、附件与抄送", () => {
  it("保留表单绑定、附件与节点数据，并支持抄送已读幂等", () => {
    const schema: FlowSchemaV1 = {
      version: 1,
      id: "form",
      nodes: [
        node("s", "start"),
        node("cc", "cc", {
          assignees: [{ type: "user", value: "watcher" }],
          formBinding: { formId: "form-cc" },
        }),
        node("a", "approval", {
          assignees: [{ type: "user", value: "alice" }],
          formId: "form-a",
          dueInMinutes: 5,
        }),
        node("e", "end"),
      ],
      edges: [edge("e1", "s", "cc"), edge("e2", "cc", "a"), edge("e3", "a", "e")],
    };
    const started = startFlowInstance(schema, { id: "form-1", initiator: "u1", now: 0 });
    expect(started.ccs[0]?.formId).toBe("form-cc");
    expect(getPendingTasks(started)[0]?.formId).toBe("form-a");
    const finished = completeFlowTask(started, schema, "t1", {
      operator: "alice",
      formData: { days: 3 },
      attachments: [{ name: "proof.pdf", id: "file-1", url: "https://files/proof.pdf" }],
      comment: "同意",
      now: 10,
    });
    expect(finished.status).toBe("completed");
    const task = finished.tasks[0]!;
    expect(task.attachments).toEqual([
      { name: "proof.pdf", id: "file-1", url: "https://files/proof.pdf" },
    ]);
    expect(finished.nodeData.a?.[0]).toMatchObject({
      operator: "alice",
      comment: "同意",
      outcome: "approve",
      data: { days: 3 },
      attachments: [{ name: "proof.pdf", id: "file-1", url: "https://files/proof.pdf" }],
    });

    const read = markCcRead(started, "c1", { operator: "watcher", now: 5 });
    expect(read.ccs[0]?.readBy).toEqual(["watcher"]);
    const duplicate = markCcRead(read, "c1", { reader: "watcher", now: 6 });
    expect(duplicate.ccs[0]?.readBy).toEqual(["watcher"]);
    expect(() => markCcRead(started, "c1")).toThrow(FlowRuntimeError);
    expect(() => markCcRead(started, "missing", { reader: "u1" })).toThrow(FlowRuntimeError);
  });

  it("超时跳过自动完成，取消后重复撤回保持幂等", () => {
    const schema = simpleApproval();
    const started = startFlowInstance(schema, { now: 0 });
    const skipped = expireTask(started, schema, "t1", {
      action: "skip",
      operator: "alice",
      now: 1,
    });
    expect(skipped.status).toBe("completed");
    expect(getPendingTasks(skipped)).toHaveLength(0);

    const cancelled = cancelFlowInstance(started, "手动", 2);
    expect(withdrawFlowInstance(cancelled).status).toBe("cancelled");
  });
});

describe("连线选择与并行边界", () => {
  it("条件未命中时走默认分支，条件节点无表达式时取首条", () => {
    const withDefault: FlowSchemaV1 = {
      version: 1,
      id: "default",
      nodes: [node("s", "start"), node("a", "end"), node("b", "end")],
      edges: [edge("e1", "s", "a", { condition: "x > 100" }), edge("e2", "s", "b")],
    };
    const defaulted = startFlowInstance(withDefault, { variables: { x: 1 } });
    expect(defaulted.completedNodeKeys).toContain("b");

    const invalidNodeExpression: FlowSchemaV1 = {
      version: 1,
      id: "bad-expr",
      nodes: [node("s", "start", { expression: "x >" }), node("a", "end"), node("b", "end")],
      edges: [
        edge("e1", "s", "a", { condition: "x > 100" }),
        edge("e2", "s", "b", { condition: "x > 200" }),
      ],
    };
    const failed = startFlowInstance(invalidNodeExpression, { variables: { x: 1 } });
    expect(failed.issues[0]?.code).toBe("expression-error");

    const plainCondition: FlowSchemaV1 = {
      version: 1,
      id: "plain-cond",
      nodes: [node("s", "start"), node("c", "condition"), node("a", "end")],
      edges: [edge("e1", "s", "c"), edge("e2", "c", "a")],
    };
    expect(startFlowInstance(plainCondition).completedNodeKeys).toContain("a");
  });

  it("fork 没有出边时记录 dead-end 并停留", () => {
    const schema: FlowSchemaV1 = {
      version: 1,
      id: "empty-fork",
      nodes: [node("s", "start"), node("f", "fork")],
      edges: [edge("e1", "s", "f")],
    };
    const instance = startFlowInstance(schema);
    expect(instance.issues[0]).toMatchObject({ code: "dead-end", nodeKey: "f" });
    expect(instance.tokens[0]).toMatchObject({ nodeKey: "f", status: "waiting" });
  });

  it("并行汇聚无入边与汇聚后无出边都会报告问题", () => {
    const noIncomingSchema: FlowSchemaV1 = {
      version: 1,
      id: "join-no-in",
      nodes: [node("j", "join"), node("x", "task"), node("e", "end")],
      edges: [edge("e1", "x", "e")],
    };
    const noIncoming = rawInstance({
      tokens: [{ id: "tk1", nodeKey: "j", attempt: 1, status: "active" }],
      tasks: [{ key: "t1", nodeKey: "x", label: "任务", status: "pending", createdAt: 1 }],
    });
    const afterNoIncoming = completeFlowTask(noIncoming, noIncomingSchema, "t1", { now: 2 });
    expect(afterNoIncoming.issues.some((issue) => issue.code === "dead-end")).toBe(true);

    const noOutgoingSchema: FlowSchemaV1 = {
      version: 1,
      id: "join-no-out",
      nodes: [
        node("s", "start"),
        node("f", "fork"),
        node("a", "approval", { assignees: [{ type: "user", value: "alice" }] }),
        node("b", "approval", { assignees: [{ type: "user", value: "bob" }] }),
        node("j", "join"),
      ],
      edges: [
        edge("e1", "s", "f"),
        edge("e2", "f", "a"),
        edge("e3", "f", "b"),
        edge("e4", "a", "j"),
        edge("e5", "b", "j"),
      ],
    };
    const started = startFlowInstance(noOutgoingSchema);
    const afterAlice = completeFlowTask(started, noOutgoingSchema, "t1", { operator: "alice" });
    const afterBob = completeFlowTask(afterAlice, noOutgoingSchema, "t2", { operator: "bob" });
    expect(
      afterBob.issues.some((issue) => issue.code === "dead-end" && issue.nodeKey === "j"),
    ).toBe(true);
    expect(getActiveNodeKeys(afterBob)).toEqual(["j"]);
  });
});

describe("引擎内部边界分支", () => {
  it("驳回时基于既有任务与令牌计算新一轮 attempt", () => {
    const schema: FlowSchemaV1 = {
      version: 1,
      id: "loop",
      nodes: [
        node("s", "start"),
        node("a", "approval", { assignees: [{ type: "user", value: "alice" }] }),
        node("b", "approval", { assignees: [{ type: "user", value: "bob" }] }),
        node("e", "end"),
      ],
      edges: [edge("e1", "s", "a"), edge("e2", "a", "b"), edge("e3", "b", "e")],
    };
    const started = startFlowInstance(schema, { now: 1 });
    const afterA = completeFlowTask(started, schema, "t1", { operator: "alice", now: 2 });
    afterA.tokens.push({ id: "tk9", nodeKey: "a", attempt: 3, status: "waiting" });
    const rejected = completeFlowTask(afterA, schema, "t2", {
      operator: "bob",
      outcome: "reject",
      rejectTo: "a",
      now: 3,
    });
    expect(getPendingTasks(rejected)[0]?.attempt).toBe(4);
    expect(rejected.tokens[0]?.attempt).toBe(4);
  });

  it("驳回目标非法时拒绝", () => {
    const schema = simpleApproval();
    const started = startFlowInstance(schema, { now: 1 });
    expect(() =>
      completeFlowTask(started, schema, "t1", { outcome: "reject", rejectTo: "missing" }),
    ).toThrow("驳回目标");
    expect(() =>
      completeFlowTask(started, schema, "t1", { outcome: "reject", rejectTo: "s" }),
    ).toThrow("驳回目标");
  });

  it("待办已存在时不重复创建，且处理中状态校验生效", () => {
    const schema: FlowSchemaV1 = {
      version: 1,
      id: "open",
      nodes: [node("a", "approval"), node("x", "task"), node("e", "end")],
      edges: [edge("e1", "x", "e")],
    };
    const instance = rawInstance({
      tokens: [
        { id: "tk2", nodeKey: "a", attempt: 1, status: "active" },
        { id: "tk1", nodeKey: "x", attempt: 1, status: "waiting" },
      ],
      tasks: [
        {
          key: "t1",
          nodeKey: "x",
          label: "X",
          status: "pending",
          createdAt: 1,
          tokenId: "missing",
        },
        {
          key: "t2",
          nodeKey: "a",
          label: "A",
          status: "pending",
          createdAt: 1,
          tokenId: "tk2",
          attempt: 1,
        },
      ],
    });
    const after = completeFlowTask(instance, schema, "t1", { now: 2 });
    expect(after.tasks.find((task) => task.key === "t2")?.status).toBe("pending");
    expect(after.tokens.find((token) => token.id === "tk2")?.status).toBe("waiting");

    const nonRunning = rawInstance({
      status: "cancelled",
      tasks: [{ key: "t1", nodeKey: "a", label: "A", status: "pending", createdAt: 1 }],
    });
    expect(() => completeFlowTask(nonRunning, simpleApproval(), "t1")).toThrow("流程已结束");
    expect(() => completeFlowTask(nonRunning, simpleApproval(), "missing")).toThrow("不存在");
  });

  it("缺少关联令牌时会补建或回退等待令牌", () => {
    const schema = simpleApproval();
    const created = rawInstance({
      tasks: [
        { key: "t1", nodeKey: "a", label: "A", status: "pending", createdAt: 1 },
        {
          key: "t2",
          nodeKey: "a",
          label: "A2",
          status: "pending",
          createdAt: 1,
          attempt: 2,
          tokenId: "tk1",
        },
      ],
    });
    const finished = completeFlowTask(created, schema, "t1", { now: 2 });
    expect(finished.tasks.find((task) => task.key === "t2")?.status).toBe("pending");
    expect(finished.status).toBe("completed");

    const fallback = rawInstance({
      tokens: [{ id: "tk5", nodeKey: "a", attempt: 1, status: "waiting" }],
      tasks: [{ key: "t1", nodeKey: "a", label: "A", status: "pending", createdAt: 1 }],
    });
    const moved = completeFlowTask(fallback, schema, "t1", { now: 2 });
    expect(moved.status).toBe("completed");
    expect(moved.tokens).toEqual([]);

    const withToken = rawInstance({
      tokens: [{ id: "tk3", nodeKey: "a", attempt: 1, status: "waiting" }],
      tasks: [
        { key: "t1", nodeKey: "a", label: "A", status: "pending", createdAt: 1, tokenId: "tk3" },
        {
          key: "t2",
          nodeKey: "a",
          label: "A2",
          status: "pending",
          createdAt: 1,
          attempt: 2,
          tokenId: "tk3",
        },
      ],
    });
    const result = completeFlowTask(withToken, schema, "t1", { now: 2 });
    expect(result.tasks.find((task) => task.key === "t2")).toBeDefined();
  });

  it("顺序审批补建待办时带截止时间，加签支持前加签与顺序后加签", () => {
    const dueSchema = simpleApproval({
      assignees: [
        { type: "user", value: "alice" },
        { type: "user", value: "bob" },
      ],
      approvalMode: "sequential",
      dueInMinutes: 5,
    });
    const started = startFlowInstance(dueSchema, { now: 0 });
    const second = completeFlowTask(started, dueSchema, "t1", { operator: "alice", now: 10 });
    expect(getPendingTasks(second)[0]).toMatchObject({ assignee: "bob", dueAt: 10 + 5 * 60_000 });
    expect(getPendingTasks(second)[0]?.mode).toBe("sequential");

    const before = addSignTask(started, dueSchema, "t1", {
      operator: "alice",
      to: "carol",
      position: "before",
      now: 20,
    });
    expect(before.tasks.some((task) => task.label.includes("前加签"))).toBe(true);

    const after = addSignTask(started, dueSchema, "t1", {
      operator: "alice",
      to: "dave",
      now: 30,
    });
    expect(getPendingTasks(after)).toHaveLength(1);
    const afterAlice = completeFlowTask(after, dueSchema, "t1", { operator: "alice", now: 40 });
    const nextTask = getPendingTasks(afterAlice)[0];
    expect(["bob", "dave"]).toContain(nextTask?.assignee);
  });

  it("任务协作各入口的参数与状态校验", () => {
    const schema = simpleApproval();
    const started = startFlowInstance(schema, { now: 1 });
    expect(() => claimTask(started, "missing")).toThrow("不存在");
    expect(() => claimTask(started, "t1")).toThrow("必须提供操作人");
    const claimed = claimTask(started, "t1", { operator: "alice", now: 2 });
    const completed = completeFlowTask(claimed, schema, "t1", { operator: "alice", now: 3 });
    expect(() => claimTask(completed, "t1", { operator: "alice" })).toThrow("已处理");
    expect(() => transferTask(started, "t1", { to: " ", operator: "alice" })).toThrow("不能为空");
    expect(() => delegateTask(started, "t1", { to: "", operator: "alice" })).toThrow("不能为空");
    expect(() => addSignTask(started, schema, "t1", { to: " ", operator: "alice" })).toThrow(
      "不能为空",
    );

    const delegated = delegateTask(started, "t1", { to: "bob", operator: "alice", now: 4 });
    expect(() => delegateTask(delegated, "t1", { to: "carol", operator: "bob", now: 5 })).toThrow(
      "重复委派",
    );

    const withoutAssignees: FlowSchemaV1 = {
      version: 1,
      id: "none",
      nodes: [node("s", "start"), node("a", "approval"), node("e", "end")],
      edges: [edge("e1", "s", "a"), edge("e2", "a", "e")],
    };
    const anonymous = startFlowInstance(withoutAssignees, { now: 1 });
    const anonymousTask = getPendingTasks(anonymous)[0]!.key;
    expect(() => delegateTask(anonymous, anonymousTask, { to: "bob" })).toThrow("没有当前处理人");
    expect(completeFlowTask(anonymous, withoutAssignees, anonymousTask).status).toBe("completed");

    const removedNodeSchema: FlowSchemaV1 = {
      ...schema,
      nodes: schema.nodes.filter((item) => item.key !== "a"),
    };
    expect(() => addSignTask(started, removedNodeSchema, "t1", { to: "bob" })).toThrow(
      "只有任务或审批节点",
    );

    const noToken = rawInstance({
      tasks: [{ key: "t1", nodeKey: "a", label: "A", status: "pending", createdAt: 1 }],
    });
    const tokenSchema: FlowSchemaV1 = {
      version: 1,
      id: "token",
      nodes: [
        node("a", "approval", { assignees: [{ type: "user", value: "alice" }] }),
        node("e", "end"),
      ],
      edges: [edge("e1", "a", "e")],
    };
    expect(() => addSignTask(noToken, tokenSchema, "t1", { to: "bob" })).toThrow("关联的执行令牌");
  });
});

describe("待办查询与活动节点", () => {
  it("按 owner / candidates / assignee 匹配待办，跳过非运行实例", () => {
    const running = rawInstance({
      tokens: [
        { id: "tk1", nodeKey: "a", attempt: 1, status: "waiting" },
        { id: "tk2", nodeKey: "a", attempt: 1, status: "waiting" },
        { id: "tk3", nodeKey: "b", attempt: 1, status: "waiting" },
      ],
      tasks: [
        { key: "t1", nodeKey: "a", label: "认领", status: "claimed", owner: "u1", createdAt: 1 },
        {
          key: "t2",
          nodeKey: "a",
          label: "候选",
          status: "pending",
          candidates: ["u2"],
          createdAt: 1,
        },
        { key: "t3", nodeKey: "b", label: "指派", status: "pending", assignee: "u3", createdAt: 1 },
        { key: "t4", nodeKey: "b", label: "无主", status: "pending", createdAt: 1 },
      ],
    });
    const finished = rawInstance({
      id: "done",
      status: "completed",
      tasks: [{ key: "t9", nodeKey: "a", label: "完成", status: "pending", createdAt: 1 }],
    });
    expect(getPendingTasksFor(running, "u1").map((task) => task.key)).toEqual(["t1"]);
    expect(getPendingTasksFor(running, "u2").map((task) => task.key)).toEqual(["t2"]);
    expect(getPendingTasksFor(running, "u3").map((task) => task.key)).toEqual(["t3"]);
    expect(getPendingTasksFor(running, "nobody")).toEqual([]);
    expect(getPendingTask(running)?.key).toBe("t1");
    expect(listPendingTasks([running, finished])).toHaveLength(4);
    expect(listPendingTasks([running, finished], "u3").map((task) => task.key)).toEqual(["t3"]);
    expect(getActiveNodeKeys(running)).toEqual(["a", "b"]);
    expect(getActiveNodeKeys(finished)).toEqual([]);
  });
});
