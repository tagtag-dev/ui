import { describe, expect, it } from "vite-plus/test";
import type { FlowNode, FlowSchemaV1 } from "../../types";
import {
  addSignTask,
  claimTask,
  completeFlowTask,
  delegateTask,
  expireTask,
  getPendingTasks,
  startFlowInstance,
  transferTask,
  withdrawFlowInstance,
  cancelFlowInstance,
} from "../engine";
import type { FlowInstance } from "../types";
import { FlowRuntimeError } from "../types";
import { parseFlowInstance } from "../serialize";

function node(key: string, type: FlowNode["type"], extra: Partial<FlowNode> = {}): FlowNode {
  return { key, type, label: key, x: 0, y: 0, ...extra };
}

function edge(key: string, from: string, to: string) {
  return { key, from, to };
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

describe("引擎补充边界一：顺序、分支与克隆", () => {
  it("顺序审批无处理人时仍创建一个无主待办", () => {
    const schema: FlowSchemaV1 = {
      version: 1,
      id: "seq-empty",
      nodes: [
        node("s", "start"),
        node("a", "approval", { approvalMode: "sequential" }),
        node("e", "end"),
      ],
      edges: [edge("e1", "s", "a"), edge("e2", "a", "e")],
    };
    const started = startFlowInstance(schema);
    const task = getPendingTasks(started)[0];
    expect(task).toBeDefined();
    expect(task?.candidates).toBeUndefined();
    const finished = completeFlowTask(started, schema, task!.key, { operator: "anyone" });
    expect(finished.status).toBe("completed");
  });

  it("顺序令牌补建待办在节点缺少审批模式时回退 sequential", () => {
    const schema: FlowSchemaV1 = {
      version: 1,
      id: "mode-fallback",
      nodes: [
        node("a", "approval", { assignees: [{ type: "user", value: "alice" }] }),
        node("e", "end"),
      ],
      edges: [edge("e1", "a", "e")],
    };
    const instance = rawInstance({
      tokens: [{ id: "tk1", nodeKey: "a", attempt: 1, status: "waiting", candidates: ["bob"] }],
      tasks: [
        {
          key: "t1",
          nodeKey: "a",
          label: "审批",
          status: "pending",
          createdAt: 1,
          assignee: "alice",
          tokenId: "tk1",
          attempt: 1,
        },
      ],
    });
    const next = completeFlowTask(instance, schema, "t1", { operator: "alice", now: 2 });
    expect(next.status).toBe("running");
    expect(getPendingTasks(next)[0]).toMatchObject({ assignee: "bob", mode: "sequential" });
  });

  it("fork 连线指向缺失节点时记录 unknown-node 并保留其他分支", () => {
    const schema: FlowSchemaV1 = {
      version: 1,
      id: "fork-ghost",
      nodes: [
        node("s", "start"),
        node("f", "fork"),
        node("a", "approval", { assignees: [{ type: "user", value: "alice" }] }),
        node("e", "end"),
      ],
      edges: [
        edge("e1", "s", "f"),
        edge("e2", "f", "a"),
        edge("e3", "f", "ghost"),
        edge("e4", "a", "e"),
      ],
    };
    const started = startFlowInstance(schema);
    expect(started.issues.some((issue) => issue.code === "unknown-node")).toBe(true);
    expect(getPendingTasks(started).map((task) => task.assignee)).toEqual(["alice"]);
  });

  it("已存在的汇聚死路问题不会重复追加", () => {
    const schema: FlowSchemaV1 = {
      version: 1,
      id: "dup-dead",
      nodes: [node("j", "join"), node("x", "task"), node("e", "end")],
      edges: [edge("e1", "x", "e")],
    };
    const instance = rawInstance({
      tokens: [{ id: "tk1", nodeKey: "j", attempt: 1, status: "waiting" }],
      tasks: [{ key: "t1", nodeKey: "x", label: "X", status: "pending", createdAt: 1 }],
      issues: [{ code: "join-dead-path", nodeKey: "j", message: "占位" }],
    });
    const after = completeFlowTask(instance, schema, "t1", { now: 2 });
    const deadIssues = after.issues.filter((issue) => issue.code === "join-dead-path");
    expect(deadIssues.length).toBeLessThanOrEqual(1);
  });

  it("多步流程克隆节点数据附件并保留定义版本与发起人", () => {
    const schema: FlowSchemaV1 = {
      version: 1,
      id: "multi",
      nodes: [
        node("s", "start"),
        node("a", "approval", { assignees: [{ type: "user", value: "alice" }] }),
        node("b", "approval", { assignees: [{ type: "user", value: "bob" }] }),
        node("e", "end"),
      ],
      edges: [edge("e1", "s", "a"), edge("e2", "a", "b"), edge("e3", "b", "e")],
    };
    const started = startFlowInstance(schema, {
      definitionVersion: 2,
      initiator: "u1",
      now: 0,
    });
    const afterA = completeFlowTask(started, schema, "t1", {
      operator: "alice",
      formData: { reason: "年假" },
      attachments: [{ name: "proof.pdf" }],
      now: 1,
    });
    expect(afterA.definitionVersion).toBe(2);
    expect(afterA.initiator).toBe("u1");
    const afterB = completeFlowTask(afterA, schema, "t2", {
      operator: "bob",
      now: 2,
    });
    expect(afterB.status).toBe("completed");
    expect(afterB.nodeData.a?.[0]?.attachments).toEqual([{ name: "proof.pdf" }]);
    expect(afterB.tasks[0]?.attachments).toEqual([{ name: "proof.pdf" }]);
  });

  it("克隆缺失集合字段的最小实例时使用空默认值", () => {
    const partial = {
      id: "partial",
      schemaId: "s",
      status: "running",
      currentNodeKey: "a",
      completedNodeKeys: [],
      variables: {},
      startedAt: 1,
      updatedAt: 1,
    } as unknown as FlowInstance;
    const cancelled = cancelFlowInstance(partial, "取消", 5);
    expect(cancelled.status).toBe("cancelled");
    expect(cancelled.tokens).toEqual([]);
    expect(cancelled.tasks).toEqual([]);
    expect(cancelled.ccs).toEqual([]);
    expect(cancelled.nodeData).toEqual({});
    expect(cancelled.history).toHaveLength(1);
    expect(cancelled.issues).toEqual([]);
    expect(cancelled.events).toHaveLength(1);
  });
});

describe("引擎补充边界二：权限与协作", () => {
  it("无处理人待办在显式操作人下允许通过，并覆盖仅 assignee 的权限池", () => {
    const schema: FlowSchemaV1 = {
      version: 1,
      id: "none",
      nodes: [node("s", "start"), node("a", "approval"), node("e", "end")],
      edges: [edge("e1", "s", "a"), edge("e2", "a", "e")],
    };
    const started = startFlowInstance(schema, { now: 1 });
    const task = getPendingTasks(started)[0]!;
    const finished = completeFlowTask(started, schema, task.key, {
      operator: "anyone",
      now: 2,
    });
    expect(finished.status).toBe("completed");

    const assignedOnly = rawInstance({
      tasks: [
        {
          key: "t1",
          nodeKey: "a",
          label: "指派",
          status: "pending",
          createdAt: 1,
          assignee: "u1",
        },
        {
          key: "t2",
          nodeKey: "a",
          label: "指派2",
          status: "pending",
          createdAt: 1,
          assignee: "u1",
        },
      ],
    });
    expect(() => claimTask(assignedOnly, "t1", { operator: "u2" })).toThrow(FlowRuntimeError);
    const claimed = claimTask(assignedOnly, "t1", { operator: "u1", now: 2 });
    expect(claimed.tasks.find((item) => item.key === "t1")?.owner).toBe("u1");
  });

  it("转办与委派覆盖空参数、无原处理人及已有原处理人分支", () => {
    const schema = simpleApproval();
    const started = startFlowInstance(schema, { now: 1 });
    expect(() =>
      transferTask(started, "t1", { operator: "alice" } as unknown as { to: string }),
    ).toThrow("不能为空");
    expect(() =>
      delegateTask(started, "t1", { operator: "alice" } as unknown as { to: string }),
    ).toThrow("不能为空");
    expect(() =>
      addSignTask(started, schema, "t1", { operator: "alice" } as unknown as { to: string }),
    ).toThrow("不能为空");

    const anonymousSchema: FlowSchemaV1 = {
      version: 1,
      id: "anon",
      nodes: [node("s", "start"), node("a", "approval"), node("e", "end")],
      edges: [edge("e1", "s", "a"), edge("e2", "a", "e")],
    };
    const anonymous = startFlowInstance(anonymousSchema, { now: 1 });
    const anonymousKey = getPendingTasks(anonymous)[0]!.key;
    const transferred = transferTask(anonymous, anonymousKey, {
      operator: "anyone",
      to: "bob",
      now: 2,
    });
    expect(transferred.tasks[0]).toMatchObject({ assignee: "bob", status: "pending" });
    expect(transferred.tasks[0]?.originalAssignee).toBeUndefined();

    const owned = rawInstance({
      tokens: [{ id: "tk1", nodeKey: "a", attempt: 1, status: "waiting" }],
      tasks: [
        {
          key: "t1",
          nodeKey: "a",
          label: "A",
          status: "claimed",
          createdAt: 1,
          owner: "u1",
          tokenId: "tk1",
          attempt: 1,
        },
      ],
    });
    const delegated = delegateTask(owned, "t1", { to: "bob", now: 2 });
    expect(delegated.tasks[0]).toMatchObject({
      owner: "bob",
      delegatedFrom: "u1",
      originalAssignee: "u1",
    });

    const transferredClaimed = claimTask(started, "t1", { operator: "alice", now: 2 });
    const moved = transferTask(transferredClaimed, "t1", {
      operator: "alice",
      to: "carol",
      now: 3,
    });
    const delegatedAgain = delegateTask(moved, "t1", {
      operator: "carol",
      to: "dave",
      now: 4,
    });
    expect(delegatedAgain.tasks[0]).toMatchObject({
      originalAssignee: "alice",
      delegatedFrom: "carol",
      owner: "dave",
    });

    const candidateOwned = rawInstance({
      tokens: [{ id: "tk1", nodeKey: "a", attempt: 1, status: "waiting" }],
      tasks: [
        {
          key: "t1",
          nodeKey: "a",
          label: "A",
          status: "pending",
          createdAt: 1,
          candidates: ["alice", "bob"],
          tokenId: "tk1",
        },
      ],
    });
    const fromCandidate = delegateTask(candidateOwned, "t1", {
      operator: "alice",
      to: "carol",
      now: 2,
    });
    expect(fromCandidate.tasks[0]).toMatchObject({ delegatedFrom: "alice", owner: "carol" });
  });

  it("加签覆盖缺省尝试次数与 unknown 节点/令牌校验", () => {
    const schema: FlowSchemaV1 = {
      version: 1,
      id: "sign",
      nodes: [
        node("a", "approval", { assignees: [{ type: "user", value: "alice" }] }),
        node("e", "end"),
      ],
      edges: [edge("e1", "a", "e")],
    };
    const instance = rawInstance({
      tokens: [{ id: "tk1", nodeKey: "a", attempt: 1, status: "waiting" }],
      tasks: [
        {
          key: "t1",
          nodeKey: "a",
          label: "A",
          status: "pending",
          createdAt: 1,
          assignee: "alice",
          tokenId: "tk1",
        },
      ],
    });
    const signed = addSignTask(instance, schema, "t1", {
      operator: "alice",
      to: "bob",
      position: "before",
      now: 2,
    });
    expect(signed.tasks[1]).toMatchObject({ assignee: "bob", attempt: 1 });
    expect(signed.tasks[1]?.label).toContain("前加签");

    const noNode = rawInstance({
      tasks: [{ key: "t1", nodeKey: "ghost", label: "A", status: "pending", createdAt: 1 }],
    });
    expect(() => addSignTask(noNode, schema, "t1", { to: "bob" })).toThrow("只有任务或审批节点");
  });

  it("待办剩余同令牌任务即使缺少 attempt 也会阻塞推进", () => {
    const schema: FlowSchemaV1 = {
      version: 1,
      id: "remaining",
      nodes: [
        node("a", "approval", { assignees: [{ type: "user", value: "alice" }] }),
        node("e", "end"),
      ],
      edges: [edge("e1", "a", "e")],
    };
    const instance = rawInstance({
      tokens: [{ id: "tk1", nodeKey: "a", attempt: 1, status: "waiting" }],
      tasks: [
        {
          key: "t1",
          nodeKey: "a",
          label: "A1",
          status: "pending",
          createdAt: 1,
          assignee: "alice",
          tokenId: "tk1",
          attempt: 1,
        },
        {
          key: "t2",
          nodeKey: "a",
          label: "A2",
          status: "pending",
          createdAt: 1,
          assignee: "bob",
          tokenId: "tk1",
        },
      ],
    });
    const next = completeFlowTask(instance, schema, "t1", { operator: "alice", now: 2 });
    expect(next.status).toBe("running");
    expect(getPendingTasks(next).map((task) => task.key)).toEqual(["t2"]);
  });

  it("超时自动通过保留自定义意见，撤回支持默认与空白原因", () => {
    const schema = simpleApproval();
    const started = startFlowInstance(schema, { now: 1 });
    const expired = expireTask(started, schema, "t1", {
      action: "approve",
      operator: "alice",
      comment: "超时同意",
      now: 2,
    });
    expect(expired.status).toBe("completed");
    expect(expired.tasks[0]?.comment).toBe("超时同意");

    const defaultWithdraw = withdrawFlowInstance(started, { now: 3 });
    expect(defaultWithdraw.history.at(-1)?.message).toBe("撤回：发起人撤回");
    const blankWithdraw = withdrawFlowInstance(started, { reason: "   ", now: 4 });
    expect(blankWithdraw.status).toBe("cancelled");
  });
});
