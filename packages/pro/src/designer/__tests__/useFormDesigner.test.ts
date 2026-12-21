import { describe, expect, it, vi } from "vite-plus/test";
import { useFormDesigner } from "../composables/useFormDesigner";
import { createFormSchema } from "../operations";

describe("useFormDesigner", () => {
  it("添加字段后选中，删除后回退选择", () => {
    const designer = useFormDesigner();
    const first = designer.add("input")!;
    const second = designer.add("textarea")!;
    expect(designer.fields.value).toHaveLength(2);
    expect(designer.selectedKey.value).toBe(second.key);

    designer.remove(second.key);
    expect(designer.fields.value).toHaveLength(1);
    expect(designer.selectedKey.value).toBe(first.key);

    designer.remove(first.key);
    expect(designer.selectedKey.value).toBeNull();
  });

  it("未知物料不添加", () => {
    const designer = useFormDesigner();
    expect(designer.add("nope")).toBeUndefined();
    expect(designer.fields.value).toHaveLength(0);
  });

  it("局部更新字段，并回调变更", () => {
    const onChange = vi.fn();
    const designer = useFormDesigner({ onChange });
    const field = designer.add("input")!;
    onChange.mockClear();

    designer.update(field.key, { label: "用户名", required: true });
    expect(designer.fields.value[0]).toMatchObject({ label: "用户名", required: true });
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("同一字段时间窗口内的连续输入合并为一步撤销", () => {
    let clock = 0;
    const designer = useFormDesigner({ now: () => clock, editWindowMs: 500 });
    const field = designer.add("input")!;

    designer.update(field.key, { label: "用" });
    clock = 100;
    designer.update(field.key, { label: "用户" });
    clock = 200;
    designer.update(field.key, { label: "用户名" });
    expect(designer.fields.value[0]!.label).toBe("用户名");

    designer.undo();
    expect(designer.fields.value[0]!.label).toBe("单行文本");
    expect(designer.canUndo.value).toBe(true);
  });

  it("不同 tag 的修改各记一步撤销", () => {
    let clock = 0;
    const designer = useFormDesigner({ now: () => clock });
    const field = designer.add("input")!;

    designer.update(field.key, { label: "姓名" }, "base:label");
    clock = 10;
    designer.update(field.key, { required: true }, "base:required");
    designer.undo();
    expect(designer.fields.value[0]!.required).not.toBe(true);
    designer.undo();
    expect(designer.fields.value[0]!.label).toBe("单行文本");
  });

  it("撤销与重做", () => {
    const designer = useFormDesigner();
    designer.add("input");
    designer.add("select");
    expect(designer.canUndo.value).toBe(true);

    designer.undo();
    expect(designer.fields.value).toHaveLength(1);
    expect(designer.canRedo.value).toBe(true);

    designer.redo();
    expect(designer.fields.value).toHaveLength(2);

    designer.undo();
    designer.add("switch");
    expect(designer.canRedo.value).toBe(false);
  });

  it("历史栈遵守上限", () => {
    const designer = useFormDesigner({ historyLimit: 2 });
    designer.add("input");
    designer.add("input");
    designer.add("input");
    designer.undo();
    designer.undo();
    designer.undo();
    expect(designer.fields.value).toHaveLength(1);
  });

  it("调整字段宽度与标题", () => {
    const designer = useFormDesigner();
    designer.add("input");
    const key = designer.selectedKey.value!;
    designer.update(key, { span: 12 }, null);
    expect(designer.selectedField.value?.span).toBe(12);
    designer.update(key, { span: 24 }, null);
    expect(designer.selectedField.value?.span).toBe(24);

    designer.setTitle("注册");
    expect(designer.schema.value.title).toBe("注册");
    designer.setTitle("");
    expect(designer.schema.value.title).toBeUndefined();
  });

  it("预览使用真实字段编译与初始状态", () => {
    const designer = useFormDesigner();
    designer.add("input");
    designer.add("switch");
    expect(designer.previewFields.value[1]!.name).toBe("switch");
    expect(designer.previewState.value).toEqual({ input: "", switch: false });

    designer.setMode("preview");
    expect(designer.mode.value).toBe("preview");
    designer.resetPreviewState();
    expect(designer.previewState.value).toEqual({ input: "", switch: false });
    designer.togglePreview();
    expect(designer.mode.value).toBe("design");
  });

  it("导入导出往返", () => {
    const designer = useFormDesigner();
    designer.add("input");
    designer.update(designer.fields.value[0]!.key, { label: "姓名", required: true });
    const json = designer.exportJSON();

    const other = useFormDesigner();
    other.importSchema(json);
    expect(other.fields.value).toHaveLength(1);
    expect(other.fields.value[0]).toMatchObject({ label: "姓名", required: true, key: "f1" });
    expect(other.exportSchema().fields[0]).not.toHaveProperty("key");
  });

  it("替换 Schema 可清空历史", () => {
    const designer = useFormDesigner();
    designer.add("input");
    designer.replaceSchema(createFormSchema({ title: "新表单" }), false);
    expect(designer.canUndo.value).toBe(false);
    expect(designer.schema.value.title).toBe("新表单");
    expect(designer.selectedKey.value).toBeNull();
  });

  it("拖拽状态开始与结束", () => {
    const designer = useFormDesigner();
    designer.startDrag({ type: "widget", widget: "input" });
    expect(designer.dragPayload.value).toEqual({ type: "widget", widget: "input" });
    designer.setDropIndex(3);
    expect(designer.dropIndex.value).toBe(3);
    designer.endDrag();
    expect(designer.dragPayload.value).toBeNull();
    expect(designer.dropIndex.value).toBeNull();
  });

  it("校验问题实时反映", () => {
    const designer = useFormDesigner();
    const field = designer.add("input")!;
    designer.update(field.key, { name: "" });
    expect(designer.issues.value[0]!.code).toBe("empty-name");
  });

  it("导入后重置编辑合并批次，后续修改可单独撤销", () => {
    const source = useFormDesigner();
    const sourceField = source.add("input")!;
    source.update(sourceField.key, { label: "导入" });
    const json = source.exportJSON();

    let clock = 0;
    const designer = useFormDesigner({ now: () => clock, editWindowMs: 500 });
    const field = designer.add("input")!;
    designer.update(field.key, { label: "旧" });

    designer.importSchema(json);
    expect(designer.fields.value[0]!.label).toBe("导入");

    clock = 100;
    designer.update(designer.fields.value[0]!.key, { label: "新" });
    designer.undo();
    expect(designer.fields.value[0]!.label).toBe("导入");
  });
});
