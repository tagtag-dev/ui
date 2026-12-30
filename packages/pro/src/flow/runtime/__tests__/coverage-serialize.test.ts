import { describe, expect, it } from "vite-plus/test";
import type { FlowInstance } from "../types";
import {
  parseFlowInstance,
  serializeFlowInstance,
  serializeFlowInstanceToString,
} from "../serialize";

const fullTask = {
  key: "t1",
  nodeKey: "a",
  label: "审批",
  status: "claimed",
  createdAt: 5,
  assignee: "alice",
  formId: "form-1",
  completedAt: 8,
  outcome: "skip",
  operator: "bob",
  comment: "意见",
  opinion: "观点",
  candidates: ["alice", "bob", " "],
  owner: "bob",
  originalAssignee: "alice",
  delegatedFrom: "carol",
  dueAt: 99,
  mode: "all",
  attempt: 2,
  tokenId: "tk1",
  formData: { days: 2 },
  attachments: [
    { name: "a.pdf", id: "f1", url: "https://x" },
    { name: "b.pdf" },
    "bad",
    { name: " " },
  ],
};

const fullEvent = {
  seq: 2,
  type: "task-created",
  at: 5,
  instanceId: "f1",
  nodeKey: "a",
  taskKey: "t1",
  actor: "u1",
  message: "创建",
  data: { x: 1 },
};

function fullRaw() {
  return {
    version: 2,
    id: "f1",
    schemaId: "s1",
    definitionVersion: 3,
    status: "running",
    initiator: "u1",
    currentNodeKey: "a",
    tokens: [
      {
        id: "tk1",
        nodeKey: "a",
        attempt: 2,
        status: "active",
        viaEdgeKey: "e1",
        candidates: ["u1"],
      },
      { id: "tk2", nodeKey: "b", attempt: "bad", status: "waiting", candidates: "bad" },
      { id: "tk3", nodeKey: "c", status: "weird" },
      "bad",
      { id: "bad", nodeKey: "a" },
      { id: "bad2" },
    ],
    completedNodeKeys: ["s", " ", 1],
    variables: { a: 1 },
    tasks: [
      "bad",
      { key: "bad", nodeKey: "a" },
      fullTask,
      {
        key: "t2",
        nodeKey: "a",
        label: "最小",
        candidates: "bad",
        formData: "bad",
        attachments: {},
      },
      { key: "t3", nodeKey: "a", label: "空附件", attachments: [] },
    ],
    ccs: [
      "bad",
      { key: "bad", nodeKey: "a" },
      {
        key: "c1",
        nodeKey: "a",
        label: "抄送",
        recipients: ["u1", 1],
        readBy: ["u2"],
        createdAt: 5,
        formId: "form",
      },
      { key: "c2", nodeKey: "a", label: "抄送2" },
    ],
    nodeData: {
      a: [
        "bad",
        { attempt: 1, data: "bad" },
        {
          attempt: "bad",
          data: { x: 1 },
          taskKey: "t1",
          operator: "u1",
          outcome: "approve",
          comment: "c",
          submittedAt: 5,
          attachments: [{ name: "f", id: "i", url: "u" }, { name: " " }],
        },
        { data: { y: 2 }, outcome: "bad", attachments: "bad" },
      ],
      b: "not-array",
      c: [],
      d: [{ data: {} }],
    },
    history: [
      null,
      { at: 1, type: "start", message: "启动", nodeKey: "s" },
      { at: 2, type: "unknown", message: "忽略" },
    ],
    issues: [
      null,
      { code: "dead-end", message: "死路", nodeKey: "a" },
      { code: "other", message: "忽略" },
    ],
    events: [
      "bad",
      { seq: 1, type: "unknown", instanceId: "f1" },
      { seq: 0, type: "task-created", instanceId: "f1" },
      { seq: 1, type: "task-created" },
      fullEvent,
      { seq: 3, type: "cc-created", instanceId: "f1", message: " " },
    ],
    startedAt: 1,
    updatedAt: 2,
    revision: 4,
  };
}

describe("v2 快照完整字段解析", () => {
  it("保留所有白名单可选字段并过滤非法条目", () => {
    const instance = parseFlowInstance(fullRaw());
    expect(instance.definitionVersion).toBe(3);
    expect(instance.initiator).toBe("u1");
    expect(instance.revision).toBe(4);
    expect(instance.completedNodeKeys).toEqual(["s"]);
    expect(instance.tokens).toEqual([
      {
        id: "tk1",
        nodeKey: "a",
        attempt: 2,
        status: "active",
        viaEdgeKey: "e1",
        candidates: ["u1"],
      },
      { id: "tk2", nodeKey: "b", attempt: 1, status: "waiting" },
      { id: "tk3", nodeKey: "c", attempt: 1, status: "waiting" },
      { id: "bad", nodeKey: "a", attempt: 1, status: "waiting" },
    ]);
    expect(instance.tasks).toHaveLength(3);
    expect(instance.tasks[0]).toMatchObject({
      key: "t1",
      assignee: "alice",
      formId: "form-1",
      completedAt: 8,
      outcome: "skip",
      operator: "bob",
      comment: "意见",
      opinion: "观点",
      candidates: ["alice", "bob"],
      owner: "bob",
      originalAssignee: "alice",
      delegatedFrom: "carol",
      dueAt: 99,
      mode: "all",
      attempt: 2,
      tokenId: "tk1",
      formData: { days: 2 },
      attachments: [{ name: "a.pdf", id: "f1", url: "https://x" }, { name: "b.pdf" }],
    });
    expect(instance.tasks[1]).toEqual({
      key: "t2",
      nodeKey: "a",
      label: "最小",
      status: "pending",
      createdAt: 0,
    });
    expect(instance.tasks[2]).not.toHaveProperty("attachments");
    expect(instance.ccs).toEqual([
      {
        key: "c1",
        nodeKey: "a",
        label: "抄送",
        recipients: ["u1"],
        readBy: ["u2"],
        createdAt: 5,
        formId: "form",
      },
      { key: "c2", nodeKey: "a", label: "抄送2", recipients: [], readBy: [], createdAt: 0 },
    ]);
    expect(instance.nodeData.a).toHaveLength(2);
    expect(instance.nodeData.a?.[0]).toMatchObject({
      attempt: 1,
      taskKey: "t1",
      operator: "u1",
      outcome: "approve",
      comment: "c",
      submittedAt: 5,
      attachments: [{ name: "f", id: "i", url: "u" }],
    });
    expect(instance.nodeData.a?.[1]).toEqual({ attempt: 1, data: { y: 2 }, submittedAt: 0 });
    expect(instance.nodeData.b).toBeUndefined();
    expect(instance.nodeData.c).toBeUndefined();
    expect(instance.nodeData.d?.[0]).toEqual({ attempt: 1, data: {}, submittedAt: 0 });
    expect(instance.history).toEqual([{ at: 1, type: "start", message: "启动", nodeKey: "s" }]);
    expect(instance.issues).toEqual([{ code: "dead-end", message: "死路", nodeKey: "a" }]);
    expect(instance.events).toHaveLength(2);
    expect(instance.events[0]).toMatchObject({
      seq: 2,
      type: "task-created",
      instanceId: "f1",
      nodeKey: "a",
      taskKey: "t1",
      actor: "u1",
      message: "创建",
      data: { x: 1 },
    });
    expect(instance.events[1]).toMatchObject({ seq: 3, type: "cc-created", instanceId: "f1" });
    expect(instance.events[1]).not.toHaveProperty("message");

    const serialized = serializeFlowInstance(instance);
    expect(serialized.version).toBe(2);
    expect(serialized.tasks[0]?.attachments).toHaveLength(2);
    expect(serialized.tasks[0]?.formData).toEqual({ days: 2 });
    expect(serialized.tasks[0]?.candidates).toEqual(["alice", "bob"]);
    expect(serialized.nodeData.a?.[0]?.attachments).toHaveLength(1);
    expect(serialized.events[0]?.data).toEqual({ x: 1 });
    expect(serialized.tokens[0]?.candidates).toEqual(["u1"]);
    expect(parseFlowInstance(serialized)).toEqual(instance);
    expect(JSON.parse(serializeFlowInstanceToString(instance, 0))).toEqual(serialized);
  });

  it("v2 缺省可选字段、非法 nodeData 与空令牌自动补齐", () => {
    const minimal = parseFlowInstance({
      version: 2,
      id: "f2",
      schemaId: "s2",
      status: "running",
      currentNodeKey: "a",
      tokens: [],
      tasks: [{ key: "t1", nodeKey: "a", label: "待办", status: "claimed", createdAt: 1 }],
      variables: "bad",
      nodeData: "bad",
      revision: -3.6,
    });
    expect(minimal).not.toHaveProperty("definitionVersion");
    expect(minimal).not.toHaveProperty("initiator");
    expect(minimal.variables).toEqual({});
    expect(minimal.nodeData).toEqual({});
    expect(minimal.revision).toBe(0);
    expect(minimal.tokens).toEqual([{ id: "tk1", nodeKey: "a", attempt: 1, status: "waiting" }]);

    const active = parseFlowInstance({
      version: 2,
      id: "f3",
      schemaId: "s2",
      status: "running",
      currentNodeKey: "a",
      tokens: [],
      tasks: [],
    });
    expect(active.tokens).toEqual([{ id: "tk1", nodeKey: "a", attempt: 1, status: "active" }]);

    const finished = parseFlowInstance({
      version: 2,
      id: "f4",
      schemaId: "s2",
      status: "completed",
      currentNodeKey: "a",
      tokens: [],
      tasks: [],
      startedAt: "bad",
      updatedAt: Number.NaN,
      revision: Number.NaN,
      definitionVersion: "bad",
      initiator: " ",
    });
    expect(finished.tokens).toEqual([]);
    expect(finished.startedAt).toBe(0);
    expect(finished.updatedAt).toBe(0);
    expect(finished.revision).toBe(0);
  });

  it("v1 快照无当前节点时保留空令牌与默认变量", () => {
    const legacy = parseFlowInstance({
      version: 1,
      id: "old",
      schemaId: "s",
      status: "completed",
      currentNodeKey: " ",
      variables: "bad",
      tasks: [],
      history: "bad",
      issues: "bad",
    });
    expect(legacy.tokens).toEqual([]);
    expect(legacy.variables).toEqual({});
    expect(legacy.tasks).toEqual([]);
    expect(legacy.history).toEqual([]);
    expect(legacy.issues).toEqual([]);
    expect(legacy.ccs).toEqual([]);
    expect(legacy.events).toEqual([]);
    expect(legacy.completedNodeKeys).toEqual([]);
  });

  it("序列化缺省字段的实例输出稳定", () => {
    const instance: FlowInstance = {
      id: "f",
      schemaId: "s",
      status: "running",
      currentNodeKey: null,
      tokens: [],
      completedNodeKeys: [],
      variables: {},
      tasks: [],
      ccs: [],
      nodeData: {},
      history: [],
      issues: [],
      events: [],
      startedAt: 1,
      updatedAt: 2,
      revision: 0,
    };
    const serialized = serializeFlowInstance(instance);
    expect(serialized).not.toHaveProperty("definitionVersion");
    expect(serialized).not.toHaveProperty("initiator");
    expect(parseFlowInstance(serialized)).toEqual(instance);
  });

  it("序列化缺失集合与非法节点数据时使用空默认值", () => {
    const partial = {
      id: "f",
      schemaId: "s",
      status: "running",
      currentNodeKey: null,
      completedNodeKeys: [],
      variables: {},
      startedAt: 1,
      updatedAt: 2,
      nodeData: { a: [{ attempt: 1, data: "bad", submittedAt: 1 }] },
      revision: 2,
    } as unknown as FlowInstance;
    const serialized = serializeFlowInstance(partial);
    expect(serialized.nodeData.a?.[0]?.data).toEqual({});
    expect(serialized.tokens).toEqual([]);
    expect(serialized.tasks).toEqual([]);
    expect(serialized.ccs).toEqual([]);
    expect(serialized.history).toEqual([]);
    expect(serialized.issues).toEqual([]);
    expect(serialized.events).toEqual([]);
    expect(serialized.revision).toBe(2);

    const minimal = {
      id: "f",
      schemaId: "s",
      status: "running",
      currentNodeKey: null,
      completedNodeKeys: [],
      variables: "bad",
      startedAt: 1,
      updatedAt: 2,
    } as unknown as FlowInstance;
    const minimalSerialized = serializeFlowInstance(minimal);
    expect(minimalSerialized.variables).toEqual({});
    expect(minimalSerialized.nodeData).toEqual({});
    expect(minimalSerialized.revision).toBe(0);
  });

  it("v2 快照各集合不是数组时回退为空集合", () => {
    const parsed = parseFlowInstance({
      version: 2,
      id: "bad-arrays",
      schemaId: "s",
      status: "running",
      currentNodeKey: null,
      completedNodeKeys: "bad",
      variables: {},
      tokens: "bad",
      tasks: "bad",
      ccs: "bad",
      nodeData: {},
      history: "bad",
      issues: "bad",
      events: "bad",
      startedAt: 0,
      updatedAt: 0,
    });
    expect(parsed.completedNodeKeys).toEqual([]);
    expect(parsed.tokens).toEqual([]);
    expect(parsed.tasks).toEqual([]);
    expect(parsed.ccs).toEqual([]);
    expect(parsed.history).toEqual([]);
    expect(parsed.issues).toEqual([]);
    expect(parsed.events).toEqual([]);
  });
});
