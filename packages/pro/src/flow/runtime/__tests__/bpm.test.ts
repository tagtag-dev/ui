import { describe, expect, it } from "vite-plus/test";
import type { FlowNode, FlowSchemaV1 } from "../../types";
import {
  addSignTask,
  claimTask,
  completeFlowTask,
  delegateTask,
  expireTask,
  getPendingTasks,
  getPendingTasksFor,
  listPendingTasks,
  markCcRead,
  startFlowInstance,
  transferTask,
  withdrawFlowInstance,
} from "../engine";
import { FlowRuntimeError } from "../types";
import { parseFlowInstance, serializeFlowInstance } from "../serialize";
import { resolveFlowAssignees } from "../assignee";

function node(key: string, type: FlowNode["type"], extra: Partial<FlowNode> = {}): FlowNode {
  return { key, type, label: key, x: 0, y: 0, ...extra };
}

function edge(key: string, from: string, to: string) {
  return { key, from, to };
}

function parallelSchema(): FlowSchemaV1 {
  return {
    version: 1,
    id: "parallel",
    nodes: [
      node("s", "start"),
      node("f", "fork"),
      node("a", "approval", { assignee: "alice" }),
      node("b", "approval", { assignee: "bob" }),
      node("j", "join"),
      node("e", "end"),
    ],
    edges: [
      edge("e1", "s", "f"),
      edge("e2", "f", "a"),
      edge("e3", "f", "b"),
      edge("e4", "a", "j"),
      edge("e5", "b", "j"),
      edge("e6", "j", "e"),
    ],
  };
}

describe("并行分支与汇聚", () => {
  it("fork 同时生成多个待办，join 等待所有分支到达后结束", () => {
    const schema = parallelSchema();
    const started = startFlowInstance(schema, { id: "p1", now: 100 });
    expect(started.tokens).toHaveLength(2);
    expect(getPendingTasks(started).map((task) => task.assignee)).toEqual(["alice", "bob"]);

    const afterAlice = completeFlowTask(started, schema, "t1", { operator: "alice", now: 200 });
    expect(afterAlice.status).toBe("running");
    expect(getPendingTasks(afterAlice).map((task) => task.assignee)).toEqual(["bob"]);
    expect(afterAlice.currentNodeKey).toBe("j");

    const finished = completeFlowTask(afterAlice, schema, "t2", { operator: "bob", now: 300 });
    expect(finished.status).toBe("completed");
    expect(finished.currentNodeKey).toBeNull();
    expect(finished.completedNodeKeys).toEqual(
      expect.arrayContaining(["s", "f", "a", "b", "j", "e"]),
    );
  });

  it("某条入边不可达时记录 join-dead-path", () => {
    const schema: FlowSchemaV1 = {
      version: 1,
      id: "dead",
      nodes: [
        node("s", "start"),
        node("f", "fork"),
        node("a", "approval", { assignee: "alice" }),
        node("b", "approval", { assignee: "bob" }),
        node("j", "join"),
        node("e", "end"),
      ],
      edges: [
        edge("e1", "s", "f"),
        edge("e2", "f", "a"),
        edge("e3", "f", "b"),
        edge("e4", "a", "j"),
        edge("e5", "b", "e"),
        edge("e6", "b", "j"),
        edge("e7", "j", "e"),
      ],
    };
    const started = startFlowInstance(schema, { id: "p2", now: 100 });
    const afterBob = completeFlowTask(started, schema, "t2", { operator: "bob", now: 200 });
    expect(afterBob.status).toBe("running");
    const afterAlice = completeFlowTask(afterBob, schema, "t1", { operator: "alice", now: 300 });
    expect(afterAlice.issues.some((issue) => issue.code === "join-dead-path")).toBe(true);
    expect(afterAlice.status).toBe("running");
  });
});

describe("审批模式", () => {
  function modeSchema(mode: "any" | "all" | "sequential"): FlowSchemaV1 {
    return {
      version: 1,
      id: "mode",
      nodes: [
        node("s", "start"),
        node("a", "approval", {
          assignees: [
            { type: "user", value: "alice" },
            { type: "user", value: "bob" },
          ],
          approvalMode: mode,
        }),
        node("e", "end"),
      ],
      edges: [edge("e1", "s", "a"), edge("e2", "a", "e")],
    };
  }

  it("any 或签：多人共享一个待办，任一候选人可通过", () => {
    const schema = modeSchema("any");
    const started = startFlowInstance(schema, { now: 10 });
    const tasks = getPendingTasks(started);
    expect(tasks).toHaveLength(1);
    expect(tasks[0]?.candidates).toEqual(["alice", "bob"]);
    expect(getPendingTasksFor(started, "bob")).toHaveLength(1);
    expect(getPendingTasksFor(started, "carol")).toHaveLength(0);
    expect(() => completeFlowTask(started, schema, tasks[0]!.key, { operator: "carol" })).toThrow(
      FlowRuntimeError,
    );
    const finished = completeFlowTask(started, schema, tasks[0]!.key, { operator: "bob" });
    expect(finished.status).toBe("completed");
  });

  it("all 会签：每个人各有一个待办，全部完成才通过", () => {
    const schema = modeSchema("all");
    const started = startFlowInstance(schema, { now: 10 });
    expect(getPendingTasks(started)).toHaveLength(2);
    const first = completeFlowTask(started, schema, "t1", { operator: "alice" });
    expect(first.status).toBe("running");
    expect(getPendingTasks(first)).toHaveLength(1);
    const finished = completeFlowTask(first, schema, "t2", { operator: "bob" });
    expect(finished.status).toBe("completed");
  });

  it("sequential 依次审批：前一人完成后才生成下一人的待办", () => {
    const schema = modeSchema("sequential");
    const started = startFlowInstance(schema, { now: 10 });
    const first = getPendingTasks(started);
    expect(first).toHaveLength(1);
    expect(first[0]?.assignee).toBe("alice");
    const second = completeFlowTask(started, schema, first[0]!.key, { operator: "alice" });
    const next = getPendingTasks(second);
    expect(next).toHaveLength(1);
    expect(next[0]?.assignee).toBe("bob");
    const finished = completeFlowTask(second, schema, next[0]!.key, { operator: "bob" });
    expect(finished.status).toBe("completed");
  });
});

describe("驳回保留历史与表单数据", () => {
  it("rejectTo 开启新一轮且不清空已提交数据", () => {
    const schema: FlowSchemaV1 = {
      version: 1,
      id: "reject",
      nodes: [
        node("s", "start"),
        node("a", "approval", { assignee: "alice" }),
        node("b", "approval", { assignee: "bob" }),
        node("e", "end"),
      ],
      edges: [edge("e1", "s", "a"), edge("e2", "a", "b"), edge("e3", "b", "e")],
    };
    const started = startFlowInstance(schema, { now: 1 });
    const afterA = completeFlowTask(started, schema, "t1", {
      operator: "alice",
      formData: { reason: "年假" },
      comment: "同意",
      now: 2,
    });
    expect(afterA.nodeData.a).toHaveLength(1);
    const rejected = completeFlowTask(afterA, schema, "t2", {
      operator: "bob",
      outcome: "reject",
      rejectTo: "a",
      comment: "材料不足",
      now: 3,
    });
    expect(rejected.status).toBe("running");
    expect(rejected.currentNodeKey).toBe("a");
    expect(rejected.nodeData.a).toHaveLength(1);
    expect(rejected.nodeData.a?.[0]?.data).toEqual({ reason: "年假" });
    const pending = getPendingTasks(rejected);
    expect(pending).toHaveLength(1);
    expect(pending[0]?.attempt).toBe(2);
    expect(rejected.tasks.find((task) => task.key === "t2")?.outcome).toBe("reject");

    const afterRedo = completeFlowTask(rejected, schema, pending[0]!.key, {
      operator: "alice",
      formData: { reason: "年假", attachment: "proof.pdf" },
      now: 4,
    });
    expect(afterRedo.nodeData.a).toHaveLength(2);
    expect(afterRedo.nodeData.a?.[1]?.attempt).toBe(2);
    expect(getPendingTasks(afterRedo)[0]?.nodeKey).toBe("b");
  });
});

describe("处理人规则解析", () => {
  it("支持 user / role / dept / initiator / initiatorLeader / formField / expression", () => {
    const result = resolveFlowAssignees(
      [
        { type: "user", value: "u1,u2" },
        { type: "role", value: "manager" },
        { type: "dept", value: "dev" },
        { type: "initiator" },
        { type: "initiatorLeader" },
        { type: "formField", value: "applicant.approver" },
        { type: "expression", value: "extraUsers" },
      ],
      {
        initiator: "u3",
        variables: { applicant: { approver: "u4" }, extraUsers: ["u5", "u1"] },
        directory: {
          expandRole: () => ["u2", "u6"],
          expandDept: () => ["u7"],
          getLeader: () => "u8",
        },
      },
    );
    expect(result.users).toEqual(["u1", "u2", "u6", "u7", "u3", "u8", "u4", "u5"]);
    expect(result.issues).toEqual([]);
  });

  it("无目录或空配置时给出 issue，显式规则记录 unresolved-assignee", () => {
    const resolved = resolveFlowAssignees(
      [
        { type: "role", value: "manager" },
        { type: "user", value: "" },
      ],
      { variables: {} },
    );
    expect(resolved.users).toEqual([]);
    expect(resolved.issues).toHaveLength(2);

    const schema: FlowSchemaV1 = {
      version: 1,
      id: "unresolved",
      nodes: [
        node("s", "start"),
        node("a", "approval", { assignees: [{ type: "role", value: "manager" }] }),
        node("e", "end"),
      ],
      edges: [edge("e1", "s", "a"), edge("e2", "a", "e")],
    };
    const started = startFlowInstance(schema, { now: 1 });
    expect(started.issues.some((issue) => issue.code === "unresolved-assignee")).toBe(true);
  });
});

describe("任务协作", () => {
  function collaborationSchema(): FlowSchemaV1 {
    return {
      version: 1,
      id: "collab",
      nodes: [
        node("s", "start"),
        node("a", "approval", {
          assignees: [
            { type: "user", value: "alice" },
            { type: "user", value: "bob" },
          ],
          approvalMode: "any",
        }),
        node("e", "end"),
      ],
      edges: [edge("e1", "s", "a"), edge("e2", "a", "e")],
    };
  }

  it("认领、转办、加签、委派与跨实例待办查询", () => {
    const schema = collaborationSchema();
    const started = startFlowInstance(schema, { id: "c1", now: 10 });
    const taskKey = getPendingTasks(started)[0]!.key;
    const claimed = claimTask(started, taskKey, { operator: "alice", now: 20 });
    expect(claimed.tasks[0]).toMatchObject({ status: "claimed", owner: "alice" });
    expect(() => claimTask(claimed, taskKey, { operator: "bob", now: 21 })).toThrow(
      FlowRuntimeError,
    );

    const transferred = transferTask(claimed, taskKey, {
      operator: "alice",
      to: "carol",
      now: 30,
    });
    expect(transferred.tasks[0]).toMatchObject({
      status: "pending",
      assignee: "carol",
      originalAssignee: "alice",
    });

    const signed = addSignTask(transferred, schema, taskKey, {
      operator: "carol",
      to: "dave",
      now: 40,
    });
    expect(getPendingTasks(signed)).toHaveLength(2);
    expect(getPendingTasksFor(signed, "dave")).toHaveLength(1);
    expect(listPendingTasks([signed], "dave")).toMatchObject([
      { instanceId: "c1", schemaId: "collab" },
    ]);

    const delegated = delegateTask(claimed, taskKey, {
      operator: "alice",
      to: "dave",
      now: 50,
    });
    expect(delegated.tasks[0]).toMatchObject({
      owner: "dave",
      delegatedFrom: "alice",
      status: "claimed",
    });
    const returned = completeFlowTask(delegated, schema, taskKey, {
      operator: "dave",
      comment: "已核实",
      now: 60,
    });
    expect(returned.tasks[0]).toMatchObject({ status: "pending", owner: "alice" });
    expect(returned.status).toBe("running");
    const finished = completeFlowTask(returned, schema, taskKey, {
      operator: "alice",
      now: 70,
    });
    expect(finished.status).toBe("completed");
  });

  it("撤回、超时与抄送已读回执", () => {
    const schema: FlowSchemaV1 = {
      version: 1,
      id: "misc",
      nodes: [
        node("s", "start"),
        node("cc", "cc", { assignee: "watcher" }),
        node("a", "approval", { assignee: "alice", dueInMinutes: 5 }),
        node("e", "end"),
      ],
      edges: [edge("e1", "s", "cc"), edge("e2", "cc", "a"), edge("e3", "a", "e")],
    };
    const started = startFlowInstance(schema, { id: "m1", initiator: "u1", now: 0 });
    expect(started.ccs).toHaveLength(1);
    expect(started.ccs[0]?.recipients).toEqual(["watcher"]);
    expect(getPendingTasks(started)[0]?.dueAt).toBe(5 * 60_000);
    const read = markCcRead(started, started.ccs[0]!.key, { reader: "watcher", now: 10 });
    expect(read.ccs[0]?.readBy).toEqual(["watcher"]);

    expect(() => withdrawFlowInstance(started, { operator: "u2", now: 20 })).toThrow(
      FlowRuntimeError,
    );
    const withdrawn = withdrawFlowInstance(started, {
      operator: "u1",
      reason: "不需要了",
      now: 20,
    });
    expect(withdrawn.status).toBe("cancelled");
    expect(getPendingTasks(withdrawn)).toHaveLength(0);
    expect(withdrawn.events.some((event) => event.type === "instance-withdrawn")).toBe(true);

    const expired = expireTask(started, schema, getPendingTasks(started)[0]!.key, { now: 30 });
    expect(expired.status).toBe("cancelled");
    const autoApproved = expireTask(started, schema, getPendingTasks(started)[0]!.key, {
      action: "approve",
      operator: "alice",
      now: 30,
    });
    expect(autoApproved.status).toBe("completed");
  });
});

describe("实例快照 v2 与 v1 迁移", () => {
  it("v2 往返保留令牌、抄送、节点数据与事件", () => {
    const schema = parallelSchema();
    const started = startFlowInstance(schema, { id: "snap", initiator: "u1", now: 100 });
    const after = completeFlowTask(started, schema, "t1", {
      operator: "alice",
      formData: { note: "ok" },
      now: 200,
    });
    const snapshot = serializeFlowInstance(after);
    expect(snapshot.version).toBe(2);
    const restored = parseFlowInstance(JSON.stringify(snapshot));
    expect(restored).toEqual(after);
    expect(restored.tokens).toHaveLength(2);
    expect(restored.nodeData.a).toHaveLength(1);
    expect(restored.events.length).toBeGreaterThan(0);
  });

  it("v1 快照迁移为单个令牌", () => {
    const legacy = {
      version: 1,
      id: "old",
      schemaId: "s",
      status: "running",
      currentNodeKey: "a",
      completedNodeKeys: ["s"],
      variables: { x: 1 },
      tasks: [
        {
          key: "t1",
          nodeKey: "a",
          label: "审批",
          status: "pending",
          createdAt: 1,
          assignee: "alice",
        },
      ],
      history: [{ at: 1, type: "start", message: "启动" }],
      issues: [],
      startedAt: 1,
      updatedAt: 1,
    };
    const instance = parseFlowInstance(legacy);
    expect(instance.tokens).toEqual([{ id: "tk1", nodeKey: "a", attempt: 1, status: "waiting" }]);
    expect(instance.ccs).toEqual([]);
    expect(instance.revision).toBe(0);
  });
});
