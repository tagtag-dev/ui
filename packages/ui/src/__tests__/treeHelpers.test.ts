import { describe, expect, it } from "vite-plus/test";
import { containsTreeNode, findTreeNode, moveTreeNode } from "../components/data/tree";
import type { TreeNode } from "../ui";

const keyOf = (item: TreeNode) => String(item.label);

function makeTree(): TreeNode[] {
  return [
    {
      label: "研发",
      children: [
        { label: "前端" },
        {
          label: "后端",
          children: [{ label: "引擎" }],
        },
      ],
    },
    { label: "运营" },
  ];
}

describe("tree helpers", () => {
  it("findTreeNode 深度优先查找节点", () => {
    const tree = makeTree();
    expect(findTreeNode(tree, "引擎", keyOf)?.label).toBe("引擎");
    expect(findTreeNode(tree, "运营", keyOf)?.label).toBe("运营");
    expect(findTreeNode(tree, "缺失", keyOf)).toBeUndefined();
  });

  it("containsTreeNode 判断节点自身与后代", () => {
    const tree = makeTree();
    const rd = tree[0];
    expect(containsTreeNode(rd, "研发", keyOf)).toBe(true);
    expect(containsTreeNode(rd, "引擎", keyOf)).toBe(true);
    expect(containsTreeNode(rd, "运营", keyOf)).toBe(false);
  });

  it("moveTreeNode 支持 before / inside / after 且不修改原树", () => {
    const tree = makeTree();

    const before = moveTreeNode(tree, "运营", "前端", "before", keyOf);
    expect((before[0].children ?? []).map((item) => item.label)).toEqual(["运营", "前端", "后端"]);
    expect(tree[0].children?.length).toBe(2);

    const inside = moveTreeNode(tree, "运营", "研发", "inside", keyOf);
    expect((inside[0].children ?? []).map((item) => item.label)).toEqual(["前端", "后端", "运营"]);

    const after = moveTreeNode(tree, "前端", "后端", "after", keyOf);
    expect((after[0].children ?? []).map((item) => item.label)).toEqual(["后端", "前端"]);

    const nested = moveTreeNode(tree, "运营", "引擎", "after", keyOf);
    const backend = nested[0].children?.[1];
    expect((backend?.children ?? []).map((item) => item.label)).toEqual(["引擎", "运营"]);
  });

  it("moveTreeNode 忽略自身、后代与不存在的目标", () => {
    const tree = makeTree();
    expect(moveTreeNode(tree, "研发", "研发", "inside", keyOf)).toBe(tree);
    expect(moveTreeNode(tree, "研发", "引擎", "inside", keyOf)).toBe(tree);
    expect(moveTreeNode(tree, "缺失", "运营", "before", keyOf)).toBe(tree);
    expect(moveTreeNode(tree, "运营", "缺失", "before", keyOf)).toBe(tree);
  });
});
