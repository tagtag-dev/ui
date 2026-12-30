import { afterEach, describe, expect, it } from "vite-plus/test";
import { useFlowDesigner } from "../composables/useFlowDesigner";
import { createFlowNode, createFlowSchema, validateFlowSchema } from "../operations";
import {
  FLOW_NODE_DEFINITIONS,
  flowNodeToneClasses,
  getFlowNodeDefinition,
  getFlowNodeDefinitions,
  hasFlowInput,
  hasFlowOutput,
  isFlowNodeType,
  registerFlowNodeDefinition,
  resetFlowNodeRegistry,
  unregisterFlowNodeDefinition,
} from "../registry";
import { parseFlowSchema } from "../serialize";

afterEach(() => resetFlowNodeRegistry());

describe("流程节点注册表扩展", () => {
  it("注册自定义节点并驱动查询、端口、物料过滤与默认值", () => {
    const dispose = registerFlowNodeDefinition({
      type: "custom-approval",
      label: "自定义审批",
      description: "自定义",
      icon: "i-lucide-star",
      tone: "error",
      inputs: false,
      outputs: false,
      palette: false,
      defaults: { props: { handler: "custom" } },
    });
    registerFlowNodeDefinition({
      type: "custom-pass",
      label: "透传",
      description: "",
      icon: "i-lucide-arrow-right",
    });

    expect(getFlowNodeDefinition("custom-approval")).toMatchObject({
      label: "自定义审批",
      tone: "error",
      inputs: false,
      outputs: false,
    });
    expect(getFlowNodeDefinitions()).toHaveLength(FLOW_NODE_DEFINITIONS.length + 2);
    expect(getFlowNodeDefinitions({ paletteOnly: true }).map((item) => item.type)).not.toContain(
      "custom-approval",
    );
    expect(getFlowNodeDefinitions({ paletteOnly: true }).map((item) => item.type)).toContain(
      "custom-pass",
    );
    expect(isFlowNodeType("custom-approval")).toBe(true);
    expect(isFlowNodeType("missing")).toBe(false);
    expect(isFlowNodeType(null)).toBe(false);

    expect(hasFlowInput("custom-approval")).toBe(false);
    expect(hasFlowOutput("custom-approval")).toBe(false);
    expect(hasFlowInput("custom-pass")).toBe(true);
    expect(hasFlowOutput("custom-pass")).toBe(true);
    expect(hasFlowInput("start")).toBe(false);
    expect(hasFlowOutput("end")).toBe(false);

    expect(flowNodeToneClasses("custom-approval").badge).toContain("error");
    expect(flowNodeToneClasses("unknown-type")).toEqual(flowNodeToneClasses("task"));
    expect(flowNodeToneClasses("start").badge).toContain("success");

    const node = createFlowNode("custom-approval", { nodes: [] }, { x: 10, y: 20 });
    expect(node).toMatchObject({
      type: "custom-approval",
      label: "自定义审批",
      props: { handler: "custom" },
      x: 10,
      y: 20,
    });
    const schema = createFlowSchema({
      nodes: [{ key: "x", type: "custom-pass", label: " ", x: 0, y: 0 }],
    });
    expect(schema.nodes[0]).toMatchObject({ type: "custom-pass", label: "透传" });

    const designer = useFlowDesigner();
    const added = designer.addNode("custom-pass", { x: 30, y: 40 });
    expect(added?.type).toBe("custom-pass");

    dispose();
    expect(getFlowNodeDefinition("custom-approval")).toBeUndefined();
    dispose();
    expect(getFlowNodeDefinition("custom-pass")).toBeDefined();
  });

  it("拒绝空类型与覆盖内置节点，支持替换、注销与重置", () => {
    expect(() =>
      registerFlowNodeDefinition({ type: " ", label: "空", description: "", icon: "i" }),
    ).toThrow("自定义节点类型不能为空");
    expect(() =>
      registerFlowNodeDefinition({ type: "task", label: "覆盖", description: "", icon: "i" }),
    ).toThrow("不能覆盖内置节点类型");

    registerFlowNodeDefinition({ type: "custom-x", label: "旧", description: "", icon: "i" });
    registerFlowNodeDefinition({ type: "custom-x", label: "新", description: "", icon: "i" });
    expect(getFlowNodeDefinition("custom-x")?.label).toBe("新");
    expect(getFlowNodeDefinitions().filter((item) => item.type === "custom-x")).toHaveLength(1);

    expect(unregisterFlowNodeDefinition("custom-x")).toBe(true);
    expect(unregisterFlowNodeDefinition("custom-x")).toBe(false);
    expect(getFlowNodeDefinition("custom-x")).toBeUndefined();

    registerFlowNodeDefinition({ type: "custom-y", label: "Y", description: "", icon: "i" });
    resetFlowNodeRegistry();
    expect(getFlowNodeDefinitions()).toHaveLength(FLOW_NODE_DEFINITIONS.length);
  });

  it("自定义校验接入 validateFlowSchema，并处理校验器异常", () => {
    registerFlowNodeDefinition({
      type: "custom-check",
      label: "校验节点",
      description: "",
      icon: "i",
      validate: (node) => (node.props?.bad ? ["配置不完整"] : ["总是提示"]),
    });
    registerFlowNodeDefinition({
      type: "custom-throw",
      label: "异常节点",
      description: "",
      icon: "i",
      validate: () => {
        throw new Error("boom");
      },
    });
    registerFlowNodeDefinition({
      type: "custom-throw-string",
      label: "异常字符串节点",
      description: "",
      icon: "i",
      validate: () => {
        throw "bad";
      },
    });

    const schema = createFlowSchema({
      id: "custom-check",
      nodes: [
        { key: "s", type: "start", label: "开始", x: 0, y: 0 },
        {
          key: "c1",
          type: "custom-check",
          label: "校验",
          x: 100,
          y: 0,
          props: { bad: true },
        },
        { key: "c2", type: "custom-throw", label: "异常", x: 200, y: 0 },
        { key: "c3", type: "custom-throw-string", label: "异常2", x: 300, y: 0 },
        { key: "e", type: "end", label: "结束", x: 400, y: 0 },
      ],
      edges: [
        { key: "e1", from: "s", to: "c1" },
        { key: "e2", from: "c1", to: "c2" },
        { key: "e3", from: "c2", to: "c3" },
        { key: "e4", from: "c3", to: "e" },
      ],
    });
    const issues = validateFlowSchema(schema).filter((issue) => issue.code === "custom-node");
    expect(issues.map((issue) => issue.message)).toEqual([
      "配置不完整",
      expect.stringContaining("自定义校验失败：boom"),
      expect.stringContaining("自定义校验失败：bad"),
    ]);
  });

  it("导入导出保留已注册的自定义节点与 props", () => {
    registerFlowNodeDefinition({
      type: "custom-io",
      label: "自定义 IO",
      description: "",
      icon: "i",
    });
    const parsed = parseFlowSchema({
      version: 1,
      id: "custom",
      nodes: [
        { key: "s", type: "start", label: "开始" },
        { key: "x", type: "custom-io", label: "自定义", props: { mode: "fast" } },
        { key: "e", type: "end", label: "结束" },
      ],
      edges: [
        { key: "e1", from: "s", to: "x" },
        { key: "e2", from: "x", to: "e" },
      ],
    });
    expect(parsed.nodes.find((node) => node.key === "x")).toMatchObject({
      type: "custom-io",
      props: { mode: "fast" },
    });

    resetFlowNodeRegistry();
    const dropped = parseFlowSchema({
      version: 1,
      id: "custom",
      nodes: [{ key: "x", type: "custom-io", label: "自定义" }],
      edges: [],
    });
    expect(dropped.nodes).toHaveLength(0);
  });
});
