import { describe, expect, it } from "vite-plus/test";
import { parseFlowSchema } from "../serialize";

describe("parseFlowSchema 额外分支", () => {
  it("保留白名单可选字段并归一化缺失值", () => {
    const parsed = parseFlowSchema({
      version: 1,
      id: " ",
      title: " 流程 ",
      nodes: [
        null,
        { type: "unknown" },
        {
          type: "task",
          key: "n1",
          label: " 任务 ",
          description: " 说明 ",
          x: 12.5,
          y: -2,
          assignees: [{ type: "user", value: " 张三 " }],
          formId: " form-1 ",
          expression: " days > 1 ",
          props: { a: 1 },
        },
        {
          type: "task",
          key: "n1_2",
          label: " ",
          description: "  ",
          x: "bad",
          y: Number.NaN,
          assignees: [],
          formId: " ",
          expression: " ",
          props: "bad",
        },
      ],
      edges: [
        null,
        { from: " ", to: "n1" },
        { from: "n1" },
        { from: "n1", to: "n1_2", key: " ", label: " 通过 ", condition: " days <= 3" },
        { from: "n1_2", to: "n1", key: "e9", label: "", condition: " " },
      ],
    });
    expect(parsed.id).toBe("flow");
    expect(parsed.title).toBe("流程");
    expect(parsed.nodes[0]).toMatchObject({
      key: "n1",
      label: "任务",
      description: "说明",
      x: 12.5,
      y: -2,
      assignees: [{ type: "user", value: "张三" }],
      formId: "form-1",
      expression: "days > 1",
      props: { a: 1 },
    });
    expect(parsed.nodes[1]).toMatchObject({ key: "n1_2", label: "任务", x: 280, y: 60 });
    expect(parsed.nodes[1]).not.toHaveProperty("props");
    expect(parsed.edges[0]).toMatchObject({
      from: "n1",
      to: "n1_2",
      label: "通过",
      condition: "days <= 3",
    });
    expect(parsed.edges[1]).toMatchObject({ key: "e9", from: "n1_2", to: "n1" });
    expect(parsed.edges[1]).not.toHaveProperty("label");
    expect(parsed.edges[1]).not.toHaveProperty("condition");
  });

  it("接受 JSON 字符串与缺省节点/连线数组", () => {
    expect(parseFlowSchema(JSON.stringify({ version: 1, id: "f" })).id).toBe("f");
    const parsed = parseFlowSchema({ version: 1, nodes: "bad", edges: "bad" });
    expect(parsed.nodes).toEqual([]);
    expect(parsed.edges).toEqual([]);
  });

  it("拒绝缺少版本号的输入", () => {
    expect(() => parseFlowSchema({})).toThrow("version 1");
  });
});
