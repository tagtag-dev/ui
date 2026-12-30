import { describe, expect, it } from "vite-plus/test";
import type { FlowNode, FlowSchemaV1 } from "../../types";
import { completeFlowTask, getPendingTasks, startFlowInstance } from "../engine";
import type { FlowInstance, FlowTask } from "../types";
import { parseFlowInstance, serializeFlowInstance } from "../serialize";
import {
  batchCompleteFlowTasks,
  buildFlowRuntimeOverlay,
  filterFlowTasks,
  findFlowRejectTargets,
  getNodeLatestData,
  resolveFlowNodeFormId,
  summarizeFlowInstance,
  toFlowFormBinding,
} from "../view";

function node(key: string, type: FlowNode["type"], extra: Partial<FlowNode> = {}): FlowNode {
  return { key, type, label: key, x: 0, y: 0, ...extra };
}

function edge(key: string, from: string, to: string) {
  return { key, from, to };
}

function task(partial: Partial<FlowTask> & { key: string }): FlowTask {
  return {
    nodeKey: "a",
    label: "审批",
    status: "pending",
    createdAt: 100,
    ...partial,
  };
}

function parallelSchema(): FlowSchemaV1 {
  return {
    version: 1,
    id: "parallel",
    nodes: [
      node("s", "start"),
      node("f", "fork"),
      node("a", "approval", { assignees: [{ type: "user", value: "alice" }] }),
      node("b", "approval", { assignees: [{ type: "user", value: "bob" }] }),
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

describe("运行态视图辅助", () => {
  it("从实例派生画布叠加并处理空令牌", () => {
    const schema = parallelSchema();
    const started = startFlowInstance(schema, { id: "p1", now: 100 });
    const overlay = buildFlowRuntimeOverlay(started);
    expect(overlay.activeKeys).toEqual(["a", "b"]);
    expect(overlay.completedKeys).toEqual(["s", "f"]);
    expect(overlay.activeKey).toBe("a");

    const issueInstance: FlowInstance = {
      ...started,
      currentNodeKey: null,
      tokens: [{ id: "tk9", nodeKey: "a", attempt: 1, status: "waiting" }],
      issues: [
        { code: "dead-end", message: "no node" },
        { code: "dead-end", nodeKey: "a", message: "with node" },
        { code: "dead-end", nodeKey: "a", message: "duplicate" },
      ],
    };
    const withIssue = buildFlowRuntimeOverlay(issueInstance);
    expect(withIssue.activeKey).toBe("a");
    expect(withIssue.issueKeys).toEqual(["a"]);

    const empty = buildFlowRuntimeOverlay({
      ...issueInstance,
      tokens: [],
      issues: [],
    });
    expect(empty.activeKey).toBeNull();
    expect(empty.activeKeys).toEqual([]);
    expect(empty.issueKeys).toEqual([]);
  });

  it("按状态、处理人、节点与关键词筛选任务", () => {
    const tasks: FlowTask[] = [
      task({
        key: "t1",
        nodeKey: "a",
        label: "主管审批",
        status: "pending",
        assignee: "alice",
        candidates: ["alice", "amy"],
        comment: "请尽快",
      }),
      task({
        key: "t2",
        nodeKey: "b",
        label: "财务审批",
        status: "claimed",
        owner: "bob",
        opinion: "已核对金额",
      }),
      task({
        key: "t3",
        nodeKey: "c",
        label: "人事审批",
        status: "completed",
        operator: "carol",
        assignee: "carol",
      }),
      task({ key: "t4", nodeKey: "d", label: "归档", status: "cancelled" }),
    ];
    expect(filterFlowTasks(tasks)).toHaveLength(4);
    expect(filterFlowTasks(tasks, { status: "open" }).map((item) => item.key)).toEqual([
      "t1",
      "t2",
    ]);
    expect(filterFlowTasks(tasks, { status: "pending" }).map((item) => item.key)).toEqual(["t1"]);
    expect(filterFlowTasks(tasks, { status: "claimed" }).map((item) => item.key)).toEqual(["t2"]);
    expect(filterFlowTasks(tasks, { status: "completed" }).map((item) => item.key)).toEqual(["t3"]);
    expect(filterFlowTasks(tasks, { status: "cancelled" }).map((item) => item.key)).toEqual(["t4"]);
    expect(filterFlowTasks(tasks, { assignee: "amy" }).map((item) => item.key)).toEqual(["t1"]);
    expect(filterFlowTasks(tasks, { assignee: "bob" }).map((item) => item.key)).toEqual(["t2"]);
    expect(filterFlowTasks(tasks, { assignee: "carol" }).map((item) => item.key)).toEqual(["t3"]);
    expect(filterFlowTasks(tasks, { assignee: "nobody" })).toEqual([]);
    expect(filterFlowTasks(tasks, { nodeKey: "b" }).map((item) => item.key)).toEqual(["t2"]);
    expect(filterFlowTasks(tasks, { keyword: "财务" }).map((item) => item.key)).toEqual(["t2"]);
    expect(filterFlowTasks(tasks, { keyword: "尽快" }).map((item) => item.key)).toEqual(["t1"]);
    expect(filterFlowTasks(tasks, { keyword: "金额" }).map((item) => item.key)).toEqual(["t2"]);
    expect(filterFlowTasks(tasks, { keyword: "amy" }).map((item) => item.key)).toEqual(["t1"]);
    expect(filterFlowTasks(tasks, { keyword: "  BOB " }).map((item) => item.key)).toEqual(["t2"]);
    expect(filterFlowTasks(tasks, { keyword: "missing" })).toEqual([]);
  });

  it("查找可驳回的上游人工节点并跳过缺失节点", () => {
    const schema: FlowSchemaV1 = {
      version: 1,
      id: "reject",
      nodes: [
        node("s", "start"),
        node("a", "approval"),
        node("b", "task"),
        node("c", "approval"),
        node("e", "end"),
      ],
      edges: [
        edge("e1", "s", "a"),
        edge("e2", "s", "b"),
        edge("e3", "a", "c"),
        edge("e4", "b", "c"),
        edge("e5", "c", "e"),
        edge("e6", "ghost", "c"),
        edge("e7", "a", "a"),
      ],
    };
    expect(findFlowRejectTargets(schema, "c").map((item) => item.key)).toEqual(["a", "b"]);
    expect(findFlowRejectTargets(schema, "s")).toEqual([]);
    expect(findFlowRejectTargets(schema, "missing")).toEqual([]);
  });

  it("解析节点表单绑定与最近提交数据", () => {
    expect(resolveFlowNodeFormId(null)).toBeUndefined();
    expect(resolveFlowNodeFormId({ formId: " f1 " })).toBe("f1");
    expect(resolveFlowNodeFormId({ formId: "f1", formBinding: { formId: "f2" } })).toBe("f2");
    expect(resolveFlowNodeFormId({ formId: "   " })).toBeUndefined();

    expect(toFlowFormBinding(null)).toBeUndefined();
    expect(toFlowFormBinding({})).toBeUndefined();
    expect(toFlowFormBinding({ formId: " f1 " })).toEqual({ formId: "f1" });
    expect(
      toFlowFormBinding({
        formId: "f1",
        formBinding: {
          formId: "f2",
          mode: "edit",
          fieldPermissions: { title: "readonly", secret: "hidden" },
        },
      }),
    ).toEqual({
      formId: "f2",
      mode: "edit",
      permissions: { title: "readonly", secret: "hidden" },
    });
    expect(toFlowFormBinding({ formBinding: { fieldPermissions: {} } })).toBeUndefined();
    expect(toFlowFormBinding({ formBinding: { mode: "readonly" } })).toEqual({
      mode: "readonly",
    });
    expect(toFlowFormBinding({ formBinding: { fieldPermissions: { a: "required" } } })).toEqual({
      permissions: { a: "required" },
    });

    const base = startFlowInstance(parallelSchema(), { id: "data", now: 100 });
    expect(getNodeLatestData(base, "a")).toBeUndefined();
    const withData: FlowInstance = {
      ...base,
      nodeData: {
        a: [
          {
            attempt: 1,
            data: { title: "first" },
            submittedAt: 200,
          },
          {
            attempt: 2,
            data: { title: "second" },
            submittedAt: 300,
          },
        ],
      },
    };
    expect(getNodeLatestData(withData, "a")?.data).toEqual({ title: "second" });
    expect(getNodeLatestData(withData, "missing")).toBeUndefined();
  });

  it("汇总实例进度", () => {
    const schema = parallelSchema();
    const started = startFlowInstance(schema, { id: "sum", now: 100 });
    expect(summarizeFlowInstance(started)).toEqual({
      pendingCount: 2,
      pendingKeys: ["t1", "t2"],
      completedTaskCount: 0,
      activeNodeKeys: ["a", "b"],
      issueCount: 0,
    });
    const partial = completeFlowTask(started, schema, "t1", { operator: "alice", now: 200 });
    expect(summarizeFlowInstance(partial)).toMatchObject({
      pendingCount: 1,
      completedTaskCount: 1,
    });
  });

  it("批量处理待办并汇总成功与失败", () => {
    const schema = parallelSchema();
    const started = startFlowInstance(schema, { id: "batch", now: 100 });
    const ok = batchCompleteFlowTasks(started, schema, ["t1", "t2", "t1"], { now: 200 });
    expect(ok.results).toEqual([
      { taskKey: "t1", ok: true },
      { taskKey: "t2", ok: true },
    ]);
    expect(ok.instance.status).toBe("completed");

    const failed = batchCompleteFlowTasks(started, schema, ["t1", "t2"], {
      operator: "alice",
      now: 300,
    });
    expect(failed.results[0]).toEqual({ taskKey: "t1", ok: true });
    expect(failed.results[1]).toMatchObject({ taskKey: "t2", ok: false });
    expect(failed.results[1]?.error).toContain("无权");

    const missing = batchCompleteFlowTasks(started, schema, ["missing"], { now: 400 });
    expect(missing.results[0]).toMatchObject({ taskKey: "missing", ok: false });
    expect(getPendingTasks(missing.instance)).toHaveLength(2);
  });

  it("服务节点事件与问题可序列化往返", () => {
    const schema: FlowSchemaV1 = {
      version: 1,
      id: "service-roundtrip",
      nodes: [node("s", "start"), node("svc", "service"), node("e", "end")],
      edges: [edge("e1", "s", "svc"), edge("e2", "svc", "e")],
    };
    const started = startFlowInstance(schema, {
      id: "svc",
      now: 100,
      services: {
        svc: () => ({ message: "done", output: { ok: true } }),
      },
    });
    const restored = parseFlowInstance(serializeFlowInstance(started));
    expect(restored.events.some((event) => event.type === "service-executed")).toBe(true);
    expect(serializeFlowInstance(restored)).toEqual(serializeFlowInstance(started));
  });
});

describe("运行态视图边界分支", () => {
  it("tokens 或 issues 缺失时按空集合处理", () => {
    const schema = parallelSchema();
    const started = startFlowInstance(schema, { id: "p2", now: 100 });
    const overlay = buildFlowRuntimeOverlay({
      ...started,
      tokens: undefined,
      issues: undefined,
    } as unknown as FlowInstance);
    expect(overlay.activeKeys).toEqual([]);
    expect(overlay.issueKeys).toEqual([]);
  });

  it("批量完成时失败的任务收集错误信息而不中断", () => {
    const schema = parallelSchema();
    const started = startFlowInstance(schema, { id: "p3", now: 100 });
    const { results } = batchCompleteFlowTasks(started, schema, ["t-missing", "t1"]);
    expect(results[0]?.ok).toBe(false);
    expect(typeof results[0]?.error).toBe("string");
    // 失败不阻塞后续任务
    expect(results[1]?.ok).toBe(true);
  });
});
