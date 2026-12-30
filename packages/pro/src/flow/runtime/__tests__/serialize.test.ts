import { describe, expect, it } from "vite-plus/test";
import type { FlowSchemaV1 } from "../../types";
import { completeFlowTask, getPendingTask, startFlowInstance } from "../engine";
import {
  parseFlowInstance,
  serializeFlowInstance,
  serializeFlowInstanceToString,
} from "../serialize";

function schema(): FlowSchemaV1 {
  return {
    version: 1,
    id: "leave-flow",
    nodes: [
      { key: "s", type: "start", label: "开始", x: 0, y: 0 },
      {
        key: "m1",
        type: "approval",
        label: "主管审批",
        x: 200,
        y: 0,
        assignees: [{ type: "user", value: "manager" }],
      },
      {
        key: "m2",
        type: "approval",
        label: "人事审批",
        x: 400,
        y: 0,
        assignees: [{ type: "user", value: "hr" }],
      },
      { key: "e", type: "end", label: "结束", x: 600, y: 0 },
    ],
    edges: [
      { key: "e1", from: "s", to: "m1" },
      { key: "e2", from: "m1", to: "m2" },
      { key: "e3", from: "m2", to: "e" },
    ],
  };
}

function midFlowInstance() {
  const started = startFlowInstance(schema(), { id: "f1", now: 1000, variables: { days: 5 } });
  return completeFlowTask(started, schema(), "t1", {
    now: 2000,
    outcome: "approve",
    operator: "manager",
  });
}

describe("serializeFlowInstance", () => {
  it("导出快照不修改原实例", () => {
    const instance = midFlowInstance();
    const snapshot = serializeFlowInstance(instance);
    snapshot.completedNodeKeys.push("x");
    snapshot.tasks[0]!.label = "changed";
    expect(instance.completedNodeKeys).not.toContain("x");
    expect(instance.tasks[0]?.label).toBe("主管审批");
  });

  it("JSON 往返后可以继续推进", () => {
    const instance = midFlowInstance();
    const json = serializeFlowInstanceToString(instance);
    const restored = parseFlowInstance(json);
    expect(restored).toEqual(instance);
    expect(restored.status).toBe("running");
    const finished = completeFlowTask(restored, schema(), "t2", { now: 3000 });
    expect(finished.status).toBe("completed");
  });

  it("保留历史、问题与变量", () => {
    const instance = midFlowInstance();
    instance.issues.push({ code: "no-branch", nodeKey: "m1", message: "没有命中分支" });
    const restored = parseFlowInstance(serializeFlowInstanceToString(instance));
    expect(restored.history).toHaveLength(instance.history.length);
    expect(restored.issues[0]?.code).toBe("no-branch");
    expect(restored.variables).toEqual({ days: 5 });
  });

  it("恢复 null 当前节点", () => {
    const instance = midFlowInstance();
    const restored = parseFlowInstance(
      JSON.stringify(
        serializeFlowInstance({ ...instance, status: "cancelled", currentNodeKey: null }),
      ),
    );
    expect(restored.currentNodeKey).toBeNull();
    expect(restored.status).toBe("cancelled");
  });
});

describe("parseFlowInstance", () => {
  it("丢弃非法任务、轨迹与问题", () => {
    const instance = midFlowInstance();
    const raw = serializeFlowInstance(instance) as unknown as Record<string, unknown>;
    raw.tasks = [
      { key: "t9", nodeKey: "m1", label: "合法", status: "pending", createdAt: 1 },
      { key: "t10", label: "缺 nodeKey", status: "pending", createdAt: 1 },
      "bad",
    ];
    raw.history = [
      { at: 1, type: "start", message: "启动" },
      { at: 1, type: "unknown", message: "非法类型" },
      { at: 1, type: "start", message: "" },
    ];
    raw.issues = [
      { code: "dead-end", message: "死胡同" },
      { code: "weird", message: "非法 code" },
    ];
    raw.completedNodeKeys = ["s", 3, ""];
    const restored = parseFlowInstance(raw);
    expect(restored.tasks).toHaveLength(1);
    expect(restored.history).toHaveLength(1);
    expect(restored.issues).toHaveLength(1);
    expect(restored.completedNodeKeys).toEqual(["s"]);
    expect(getPendingTask(restored)?.key).toBe("t9");
  });

  it("拒绝非法输入", () => {
    expect(() => parseFlowInstance("{")).toThrow("JSON 格式无效");
    expect(() => parseFlowInstance(null)).toThrow("必须是对象");
    expect(() => parseFlowInstance({ version: 3 })).toThrow("仅支持 version 2");
    expect(() => parseFlowInstance({ version: 1 })).toThrow("仅支持 version 2");
    expect(() => parseFlowInstance({ version: 2, status: "running" })).toThrow("缺少 id");
    expect(() => parseFlowInstance({ version: 2, id: "f", schemaId: "s", status: "bad" })).toThrow(
      "状态无效",
    );
  });

  it("变量非对象时回退为空对象", () => {
    const instance = midFlowInstance();
    const raw = serializeFlowInstance(instance) as unknown as Record<string, unknown>;
    raw.variables = ["bad"];
    expect(parseFlowInstance(raw).variables).toEqual({});
  });
});
