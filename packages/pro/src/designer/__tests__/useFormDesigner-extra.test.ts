import { describe, expect, it, vi } from "vite-plus/test";
import { useFormDesigner } from "../composables/useFormDesigner";
import { createFormSchema } from "../operations";

describe("useFormDesigner · 派生状态", () => {
  it("统计字段与容器，并提供选中上下文与物料分组", () => {
    const designer = useFormDesigner();
    expect(designer.fields.value).toEqual([]);
    expect(designer.allFields.value).toEqual([]);
    expect(designer.fieldCount.value).toBe(0);
    expect(designer.containerCount.value).toBe(0);
    expect(designer.widgets.value.length).toBeGreaterThan(0);
    expect(designer.widgetGroups.value.length).toBeGreaterThan(0);
    expect(designer.selectedField.value).toBeNull();
    expect(designer.selectedParent.value).toBeNull();
    expect(designer.selectedSiblings.value).toEqual([]);
    expect(designer.selectedDefinition.value).toBeUndefined();
    expect(designer.inspectorFields.value.length).toBeGreaterThan(0);

    const group = designer.add("group")!;
    expect(designer.selectedField.value?.key).toBe(group.key);
    expect(designer.inspectorFields.value).toEqual([]);

    const input = designer.add("input", undefined, group.key)!;
    expect(designer.selectedParent.value?.key).toBe(group.key);
    expect(designer.selectedSiblings.value.map((field) => field.key)).toEqual([input.key]);
    expect(designer.selectedDefinition.value?.widget).toBe("input");
    expect(designer.fieldCount.value).toBe(1);
    expect(designer.containerCount.value).toBe(1);
    expect(designer.siblingsOf(input.key).map((field) => field.key)).toEqual([input.key]);
    expect(designer.childrenOf(group.key).map((field) => field.key)).toEqual([input.key]);

    designer.select(null);
    expect(designer.selectedField.value).toBeNull();
    expect(designer.selectedSiblings.value.map((field) => field.key)).toEqual([group.key]);
  });
});

describe("useFormDesigner · 选择与历史", () => {
  it("删除未知字段无副作用，选中节点消失时清空选择", () => {
    const onChange = vi.fn();
    const designer = useFormDesigner({ onChange });
    const field = designer.add("input")!;
    onChange.mockClear();

    designer.remove("missing");
    designer.update("missing", { label: "x" });
    expect(onChange).not.toHaveBeenCalled();

    designer.select("ghost");
    designer.update(field.key, { label: "新标题" });
    expect(designer.selectedKey.value).toBeNull();
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("删除当前字段时依次回退到兄弟、父容器或空", () => {
    const designer = useFormDesigner();
    const group = designer.add("group")!;
    const first = designer.add("input", undefined, group.key)!;
    const second = designer.add("textarea", undefined, group.key)!;

    designer.select(first.key);
    designer.remove(first.key);
    expect(designer.selectedKey.value).toBe(second.key);

    designer.select(second.key);
    designer.remove(second.key);
    expect(designer.selectedKey.value).toBe(group.key);

    designer.select(group.key);
    designer.remove(group.key);
    expect(designer.selectedKey.value).toBeNull();
  });

  it("移动、上下移动、跨容器移动与排序", () => {
    const designer = useFormDesigner();
    const first = designer.add("input")!;
    const second = designer.add("textarea")!;
    const group = designer.add("group")!;

    designer.move(second.key, 0);
    expect(designer.fields.value.map((field) => field.key)).toEqual([
      second.key,
      first.key,
      group.key,
    ]);

    designer.shift(first.key, -1);
    expect(designer.fields.value.map((field) => field.key)).toEqual([
      first.key,
      second.key,
      group.key,
    ]);

    designer.moveTo(second.key, group.key, 0);
    expect(designer.childrenOf(group.key).map((field) => field.key)).toEqual([second.key]);
    expect(designer.selectedKey.value).toBe(second.key);
  });

  it("复制字段时选中副本，未知字段不处理", () => {
    const designer = useFormDesigner();
    const top = designer.add("input")!;
    designer.add("textarea");
    designer.select(top.key);
    designer.duplicate("missing");
    expect(designer.fields.value).toHaveLength(2);

    designer.duplicate(top.key);
    expect(designer.fields.value).toHaveLength(3);
    expect(designer.selectedKey.value).toBe(designer.fields.value[1]!.key);

    const group = designer.add("group")!;
    const child = designer.add("input", undefined, group.key)!;
    designer.select(child.key);
    designer.duplicate(child.key);
    expect(designer.childrenOf(group.key)).toHaveLength(2);
    expect(designer.selectedKey.value).toBe(designer.childrenOf(group.key)[1]!.key);
  });

  it("撤销时清理失效选择，重做与撤销无历史时安全", () => {
    const designer = useFormDesigner();
    designer.undo();
    designer.redo();

    const first = designer.add("input")!;
    const second = designer.add("textarea")!;
    expect(designer.selectedKey.value).toBe(second.key);

    designer.undo();
    expect(designer.selectedKey.value).toBeNull();
    expect(designer.fields.value.map((field) => field.key)).toEqual([first.key]);

    designer.redo();
    expect(designer.fields.value).toHaveLength(2);
    designer.redo();
    expect(designer.fields.value).toHaveLength(2);
  });

  it("标题去重、替换 Schema 与预览模式幂等", () => {
    const designer = useFormDesigner();
    designer.setTitle("注册");
    designer.setTitle("注册");
    expect(designer.canUndo.value).toBe(true);

    designer.replaceSchema(
      createFormSchema({ title: "新表单", fields: [{ key: "x", name: "x", widget: "input" }] }),
      true,
    );
    expect(designer.schema.value.title).toBe("新表单");
    expect(designer.selectedKey.value).toBe("x");
    expect(designer.canUndo.value).toBe(true);

    designer.setMode("preview");
    designer.setMode("preview");
    expect(designer.mode.value).toBe("preview");
    designer.togglePreview();
    expect(designer.mode.value).toBe("design");

    const imported = designer.importSchema({
      version: 1,
      fields: [{ name: "a", widget: "input" }],
    });
    expect(imported.fields[0]?.key).toBe("f1");
    expect(designer.selectedKey.value).toBe("f1");
    expect(designer.exportSchema().fields[0]).not.toHaveProperty("key");
  });

  it("拖拽落点状态与清理", () => {
    const designer = useFormDesigner();
    designer.startDrag({ type: "move", key: "f1" });
    expect(designer.dropTarget.value).toBeNull();
    designer.setDropIndex(1);
    expect(designer.dropTarget.value).toEqual({ parentKey: null, index: 1 });
    designer.setDropIndex(2, "g1");
    expect(designer.dropTarget.value).toEqual({ parentKey: "g1", index: 2 });
    designer.endDrag();
    expect(designer.dropTarget.value).toBeNull();
  });

  it("历史上限与合并窗口非法值归一化", () => {
    const designer = useFormDesigner({ historyLimit: -1, editWindowMs: Number.NaN });
    designer.add("input");
    designer.add("input");
    designer.add("input");

    expect(designer.canUndo.value).toBe(true);
    designer.undo();
    expect(designer.canUndo.value).toBe(false);

    const invalid = useFormDesigner({ historyLimit: Number.NaN });
    invalid.add("input");
    invalid.add("input");
    expect(() => invalid.undo()).not.toThrow();
    expect(invalid.canUndo.value).toBe(true);
    invalid.undo();
    expect(invalid.canUndo.value).toBe(false);
  });
});

describe("useFormDesigner · 多选整体移动", () => {
  function designerWithTop3() {
    const designer = useFormDesigner();
    const a = designer.add("input")!;
    const b = designer.add("input")!;
    const c = designer.add("input")!;
    return { designer, keys: [a.key, b.key, c.key] };
  }

  it("moveMany：空数组无副作用，单键回退单字段移动", () => {
    const { designer, keys } = designerWithTop3();
    const before = designer.schema.value;

    designer.moveMany([], 0);
    expect(designer.schema.value).toBe(before);

    designer.moveMany([keys[1]!], 0);
    expect(designer.schema.value.fields.map((field) => field.key)).toEqual([
      keys[1],
      keys[0],
      keys[2],
    ]);
  });

  it("moveMany：多键保持相对顺序整体移动并更新多选", () => {
    const { designer, keys } = designerWithTop3();
    designer.selectMany([keys[0]!, keys[2]!]);
    designer.moveMany([keys[0]!, keys[2]!], 0);

    expect(designer.schema.value.fields.map((field) => field.key)).toEqual([
      keys[0],
      keys[2],
      keys[1],
    ]);
    expect(designer.selectedKeys.value).toEqual([keys[0], keys[2]]);
  });

  it("moveMany：目标位置与原顺序一致时不产生新历史", () => {
    const { designer, keys } = designerWithTop3();
    designer.moveMany([keys[0]!, keys[1]!], 0);

    expect(designer.schema.value.fields.map((field) => field.key)).toEqual(keys);
  });

  it("moveMany：跨父级字段被拒绝", () => {
    const designer = useFormDesigner();
    const top = designer.add("input")!;
    const group = designer.add("group")!;
    const child = designer.add("input", undefined, group.key)!;
    designer.moveMany([top.key, child.key], 0);

    expect(designer.schema.value.fields.map((field) => field.key)).toEqual([top.key, group.key]);
    expect(designer.selectedKeys.value).toEqual([top.key, child.key]);
  });

  it("shiftSelection：单选或空选不动作，越界时保持原序", () => {
    const { designer, keys } = designerWithTop3();

    designer.selectMany([keys[0]!]);
    const before = designer.schema.value;
    designer.shiftSelection(-1);
    designer.shiftSelection(1);
    expect(designer.schema.value).toBe(before);

    designer.selectMany([]);
    designer.shiftSelection(1);
    expect(designer.schema.value).toBe(before);
  });

  it("shiftSelection：整体上移与下移，边界越界安全返回", () => {
    const { designer, keys } = designerWithTop3();

    // [b, c] 上移一位 → [b, c] 插入到最前
    designer.selectMany([keys[1]!, keys[2]!]);
    designer.shiftSelection(-1);
    expect(designer.schema.value.fields.map((field) => field.key)).toEqual([
      keys[1],
      keys[2],
      keys[0],
    ]);
    expect(designer.selectedKeys.value).toEqual([keys[1], keys[2]]);

    // 已在最顶部再上移 → 不动
    designer.shiftSelection(-1);
    expect(designer.schema.value.fields.map((field) => field.key)).toEqual([
      keys[1],
      keys[2],
      keys[0],
    ]);

    // [b, c] 在顶部，下移一位 → [a, b, c] 尾部插入
    designer.shiftSelection(1);
    expect(designer.schema.value.fields.map((field) => field.key)).toEqual([
      keys[0],
      keys[1],
      keys[2],
    ]);

    // 已在最底部再下移 → 不动
    designer.shiftSelection(1);
    expect(designer.schema.value.fields.map((field) => field.key)).toEqual(keys);
  });
});
