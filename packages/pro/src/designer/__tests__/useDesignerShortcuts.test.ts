import { createRenderer, defineComponent, ref, type Ref } from "vue";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import type { useFormDesigner } from "../composables/useFormDesigner";
import { isEditableTarget, useDesignerShortcuts } from "../composables/useDesignerShortcuts";

type DesignerInstance = ReturnType<typeof useFormDesigner>;

function makeDesigner(extra: Partial<Record<string, unknown>> = {}) {
  return {
    select: vi.fn(),
    undo: vi.fn(),
    redo: vi.fn(),
    duplicate: vi.fn(),
    remove: vi.fn(),
    shift: vi.fn(),
    ...extra,
  } as unknown as DesignerInstance;
}

function keydown(init: Partial<KeyboardEvent> = {}): KeyboardEvent {
  return {
    defaultPrevented: false,
    target: null,
    metaKey: false,
    ctrlKey: false,
    shiftKey: false,
    altKey: false,
    key: "",
    preventDefault: vi.fn(),
    ...init,
  } as unknown as KeyboardEvent;
}

const renderer = createRenderer<object, object>({
  patchProp() {},
  insert() {},
  remove() {},
  createElement: () => ({}),
  createText: () => ({}),
  createComment: () => ({}),
  setText() {},
  setElementText() {},
  parentNode: () => null,
  nextSibling: () => null,
});

function mountShortcuts(
  designer: DesignerInstance,
  blocked = () => false,
  selectedKeys?: Ref<string[]>,
) {
  const listeners = new Map<string, (event: KeyboardEvent) => void>();
  const win = {
    addEventListener: vi.fn((type: string, handler: (event: KeyboardEvent) => void) =>
      listeners.set(type, handler),
    ),
    removeEventListener: vi.fn((type: string) => listeners.delete(type)),
  };
  vi.stubGlobal("window", win);
  const selectedKey = ref<string | null>("field-1");
  const app = renderer.createApp(
    defineComponent({
      setup() {
        useDesignerShortcuts({ designer, selectedKey, blocked, selectedKeys });
        return () => null;
      },
    }),
  );
  app.mount({});
  return {
    listeners,
    win,
    selectedKey,
    press: (event: KeyboardEvent) => listeners.get("keydown")?.(event),
    unmount: () => app.unmount(),
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("isEditableTarget", () => {
  it("识别输入控件与可编辑区域", () => {
    expect(isEditableTarget(null)).toBe(false);
    expect(isEditableTarget({ tagName: "DIV" } as unknown as EventTarget)).toBe(false);
    expect(isEditableTarget({ tagName: "INPUT" } as unknown as EventTarget)).toBe(true);
    expect(isEditableTarget({ tagName: "TEXTAREA" } as unknown as EventTarget)).toBe(true);
    expect(isEditableTarget({ tagName: "SELECT" } as unknown as EventTarget)).toBe(true);
    expect(
      isEditableTarget({ tagName: "DIV", isContentEditable: true } as unknown as EventTarget),
    ).toBe(true);
  });
});

describe("useDesignerShortcuts", () => {
  it("挂载时注册键盘监听，卸载时移除", () => {
    const designer = makeDesigner();
    const mounted = mountShortcuts(designer);
    expect(mounted.win.addEventListener).toHaveBeenCalledWith("keydown", expect.any(Function));
    mounted.unmount();
    expect(mounted.win.removeEventListener).toHaveBeenCalledWith("keydown", expect.any(Function));
  });

  it("撤销、重做与取消选择", () => {
    const designer = makeDesigner();
    const mounted = mountShortcuts(designer);
    const preventDefault = vi.fn();
    const undo = keydown({ ctrlKey: true, key: "z", preventDefault });
    mounted.press(undo);
    expect(preventDefault).toHaveBeenCalled();
    expect(designer.undo).toHaveBeenCalledTimes(1);

    mounted.press(keydown({ metaKey: true, shiftKey: true, key: "Z" }));
    expect(designer.redo).toHaveBeenCalledTimes(1);

    mounted.press(keydown({ ctrlKey: true, key: "y" }));
    expect(designer.redo).toHaveBeenCalledTimes(2);

    mounted.press(keydown({ key: "Escape" }));
    expect(designer.select).toHaveBeenCalledWith(null);
  });

  it("复制、删除与上下移动选中字段", () => {
    const designer = makeDesigner();
    const mounted = mountShortcuts(designer);

    mounted.press(keydown({ ctrlKey: true, key: "d" }));
    expect(designer.duplicate).toHaveBeenCalledWith("field-1");

    mounted.press(keydown({ key: "Delete" }));
    expect(designer.remove).toHaveBeenCalledWith("field-1");

    mounted.press(keydown({ key: "Backspace" }));
    expect(designer.remove).toHaveBeenCalledTimes(2);

    mounted.press(keydown({ altKey: true, key: "ArrowUp" }));
    expect(designer.shift).toHaveBeenCalledWith("field-1", -1);

    mounted.press(keydown({ altKey: true, key: "ArrowDown" }));
    expect(designer.shift).toHaveBeenCalledWith("field-1", 1);
  });

  it("弹窗打开、已阻止或输入框聚焦时不响应", () => {
    const designer = makeDesigner();
    const blocked = ref(false);
    const mounted = mountShortcuts(designer, () => blocked.value);

    blocked.value = true;
    mounted.press(keydown({ ctrlKey: true, key: "z" }));
    blocked.value = false;

    mounted.press(keydown({ ctrlKey: true, key: "z", defaultPrevented: true }));
    mounted.press(
      keydown({
        ctrlKey: true,
        key: "z",
        target: { tagName: "INPUT" } as unknown as EventTarget,
      }),
    );
    expect(designer.undo).not.toHaveBeenCalled();
  });

  it("未选中字段时忽略字段级快捷键", () => {
    const designer = makeDesigner();
    const mounted = mountShortcuts(designer);
    mounted.selectedKey.value = null;

    mounted.press(keydown({ ctrlKey: true, key: "d" }));
    mounted.press(keydown({ key: "Delete" }));
    mounted.press(keydown({ altKey: true, key: "ArrowUp" }));

    expect(designer.duplicate).not.toHaveBeenCalled();
    expect(designer.remove).not.toHaveBeenCalled();
    expect(designer.shift).not.toHaveBeenCalled();
  });

  it("多选模式下整体复制、删除与上下移动", () => {
    const designer = makeDesigner({
      duplicateSelection: vi.fn(),
      removeSelection: vi.fn(),
      shiftSelection: vi.fn(),
    });
    const selectedKeys = ref(["field-1", "field-2"]);
    const mounted = mountShortcuts(designer, () => false, selectedKeys);

    mounted.press(keydown({ ctrlKey: true, key: "d" }));
    expect(designer.duplicateSelection).toHaveBeenCalledTimes(1);

    mounted.press(keydown({ key: "Delete" }));
    expect(designer.removeSelection).toHaveBeenCalledTimes(1);

    mounted.press(keydown({ key: "Backspace" }));
    expect(designer.removeSelection).toHaveBeenCalledTimes(2);

    mounted.press(keydown({ altKey: true, key: "ArrowUp" }));
    expect(designer.shiftSelection).toHaveBeenCalledWith(-1);

    mounted.press(keydown({ altKey: true, key: "ArrowDown" }));
    expect(designer.shiftSelection).toHaveBeenCalledWith(1);

    // 多选时不触发单选字段级快捷键
    expect(designer.duplicate).not.toHaveBeenCalled();
    expect(designer.remove).not.toHaveBeenCalled();
    expect(designer.shift).not.toHaveBeenCalled();
  });

  it("多选模式下设计器缺少对应方法时安全跳过", () => {
    const designer = makeDesigner();
    const selectedKeys = ref(["field-1", "field-2"]);
    const mounted = mountShortcuts(designer, () => false, selectedKeys);
    const preventDefault = vi.fn();

    mounted.press(keydown({ ctrlKey: true, key: "d", preventDefault }));
    mounted.press(keydown({ key: "Delete" }));
    mounted.press(keydown({ altKey: true, key: "ArrowUp" }));

    expect(preventDefault).toHaveBeenCalledTimes(1);
    expect(designer.duplicateSelection).toBeUndefined();
    expect(designer.removeSelection).toBeUndefined();
    expect(designer.shiftSelection).toBeUndefined();
  });
});
