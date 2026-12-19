import { describe, expect, it } from "vite-plus/test";
import { parseFlowInstance } from "../serialize";

describe("parseFlowInstance 额外分支", () => {
  it("保留完整任务字段并过滤非法条目", () => {
    const raw = {
      version: 1,
      id: " f1 ",
      schemaId: " s1 ",
      status: "running",
      currentNodeKey: " m1 ",
      completedNodeKeys: "bad",
      variables: { a: 1 },
      tasks: [
        "bad",
        {
          key: "t1",
          nodeKey: "m1",
          label: "审批",
          status: "completed",
          createdAt: "bad",
          assignee: " alice ",
          formId: " form-1 ",
          completedAt: 5,
          outcome: "approve",
          operator: " bob ",
          comment: " ok ",
        },
        {
          key: "t2",
          nodeKey: "m2",
          label: "缺字段",
          status: "finished",
          createdAt: 7,
          outcome: "weird",
          completedAt: Infinity,
        },
        { key: "t3", nodeKey: "m3" },
      ],
      history: [
        null,
        { at: 1, type: "start", message: "启动", nodeKey: " n1 " },
        { at: 2, type: "start", message: "" },
      ],
      issues: [
        null,
        { code: "dead-end", message: "死胡同", nodeKey: " n2 " },
        { code: "dead-end", message: " " },
      ],
      startedAt: "bad",
      updatedAt: Number.NaN,
    };
    const instance = parseFlowInstance(raw);
    expect(instance.id).toBe("f1");
    expect(instance.schemaId).toBe("s1");
    expect(instance.currentNodeKey).toBe("m1");
    expect(instance.completedNodeKeys).toEqual([]);
    expect(instance.variables).toEqual({ a: 1 });
    expect(instance.tasks).toHaveLength(2);
    expect(instance.tasks[0]).toMatchObject({
      key: "t1",
      status: "completed",
      createdAt: 0,
      assignee: "alice",
      formId: "form-1",
      completedAt: 5,
      outcome: "approve",
      operator: "bob",
      comment: "ok",
    });
    expect(instance.tasks[1]).toMatchObject({ key: "t2", status: "pending", createdAt: 7 });
    expect(instance.tasks[1]).not.toHaveProperty("completedAt");
    expect(instance.tasks[1]).not.toHaveProperty("outcome");
    expect(instance.history).toHaveLength(1);
    expect(instance.history[0]).toMatchObject({ type: "start", nodeKey: "n1" });
    expect(instance.issues).toHaveLength(1);
    expect(instance.issues[0]).toMatchObject({ code: "dead-end", nodeKey: "n2" });
    expect(instance.startedAt).toBe(0);
    expect(instance.updatedAt).toBe(0);
  });

  it("缺少 schemaId 或 id 为空白时拒绝", () => {
    expect(() => parseFlowInstance({ version: 1, id: "f", status: "running" })).toThrow(
      "缺少 id 或 schemaId",
    );
    expect(() =>
      parseFlowInstance({ version: 1, id: " ", schemaId: "s", status: "running" }),
    ).toThrow("缺少 id 或 schemaId");
  });
});
