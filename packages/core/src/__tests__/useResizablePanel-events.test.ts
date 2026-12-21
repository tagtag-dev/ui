import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { useResizablePanel } from "../composables/useResizablePanel";

let storage: Map<string, string>;
let handlers: Map<string, (event: unknown) => void>;
let bodyStyle: { cursor: string; userSelect: string };

beforeEach(() => {
  storage = new Map();
  handlers = new Map();
  bodyStyle = { cursor: "default", userSelect: "text" };
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, String(value)),
    removeItem: (key: string) => storage.delete(key),
  });
  vi.stubGlobal("window", {
    innerWidth: 1440,
    addEventListener: (type: string, handler: (event: unknown) => void) => {
      handlers.set(type, handler);
    },
    removeEventListener: (type: string) => {
      handlers.delete(type);
    },
  });
  vi.stubGlobal("document", { body: { style: bodyStyle } });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("useResizablePanel · 指针拖拽", () => {
  it("左键拖拽调整宽度并在松开时持久化", () => {
    const panel = useResizablePanel({
      storageKey: "panel-drag-a",
      defaultWidth: 240,
      minWidth: 200,
      maxWidth: 400,
      edge: "right",
    });

    const preventDefault = vi.fn();
    const stopPropagation = vi.fn();
    panel.onPointerDown({
      button: 2,
      clientX: 100,
      preventDefault,
      stopPropagation,
    } as never);
    expect(panel.dragging.value).toBe(false);
    expect(preventDefault).not.toHaveBeenCalled();

    panel.onPointerDown({
      button: 0,
      clientX: 100,
      preventDefault,
      stopPropagation,
    } as never);
    expect(panel.dragging.value).toBe(true);
    expect(preventDefault).toHaveBeenCalled();
    expect(stopPropagation).toHaveBeenCalled();
    expect(bodyStyle.cursor).toBe("col-resize");
    expect(bodyStyle.userSelect).toBe("none");
    expect(handlers.has("pointermove")).toBe(true);
    expect(handlers.has("pointerup")).toBe(true);

    handlers.get("pointermove")?.({ clientX: 150, preventDefault: () => {} });
    expect(panel.width.value).toBe(290);

    handlers.get("pointerup")?.({});
    expect(panel.dragging.value).toBe(false);
    expect(storage.get("panel-drag-a")).toBe("290");
    expect(bodyStyle.cursor).toBe("default");
    expect(bodyStyle.userSelect).toBe("text");
    expect(handlers.has("pointermove")).toBe(false);
  });

  it("拖拽过程中超过上限会被钳制", () => {
    const panel = useResizablePanel({
      storageKey: "panel-drag-b",
      defaultWidth: 240,
      minWidth: 200,
      maxWidth: 300,
      edge: "right",
    });
    panel.onPointerDown({
      button: 0,
      clientX: 100,
      preventDefault: () => {},
      stopPropagation: () => {},
    } as never);
    handlers.get("pointermove")?.({ clientX: 900, preventDefault: () => {} });
    expect(panel.width.value).toBe(300);
    handlers.get("pointercancel")?.({});
    expect(panel.dragging.value).toBe(false);
  });

  it("无拖拽状态时 pointermove 与 stop 均安全忽略", () => {
    const panel = useResizablePanel({
      storageKey: "panel-drag-c",
      defaultWidth: 240,
      minWidth: 200,
      maxWidth: 400,
    });
    expect(() =>
      panel.onKeyDown({ key: "Escape", preventDefault: () => {} } as never),
    ).not.toThrow();
    expect(panel.width.value).toBe(240);
  });

  it("拖拽中重复按下不会覆盖待恢复的原始光标", () => {
    const panel = useResizablePanel({
      storageKey: "panel-drag-d",
      defaultWidth: 240,
      minWidth: 200,
      maxWidth: 400,
    });
    const event = {
      button: 0,
      clientX: 100,
      preventDefault: () => {},
      stopPropagation: () => {},
    };

    panel.onPointerDown(event as never);
    panel.onPointerDown(event as never);
    handlers.get("pointerup")?.({});

    expect(panel.dragging.value).toBe(false);
    expect(bodyStyle.cursor).toBe("default");
    expect(bodyStyle.userSelect).toBe("text");
  });
});
