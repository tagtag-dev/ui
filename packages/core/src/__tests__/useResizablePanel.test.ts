import { afterEach, beforeEach, describe, expect, it } from "vite-plus/test";
import { nextTick, ref } from "vue";
import { useResizablePanel } from "../composables/useResizablePanel";

const originalWindow = globalThis.window;

beforeEach(() => {
  (globalThis as { window?: unknown }).window = {
    innerWidth: 1440,
    addEventListener: () => {},
    removeEventListener: () => {},
  };
});

afterEach(() => {
  (globalThis as { window?: unknown }).window = originalWindow;
});

describe("useResizablePanel", () => {
  it("storageKey 变化时切换到对应 key 的共享宽度", async () => {
    const key = ref("tagtag-test-width-a");
    const panel = useResizablePanel({
      storageKey: key,
      defaultWidth: () => 240,
      minWidth: () => 200,
      maxWidth: () => 400,
    });

    panel.setWidth(320);
    expect(panel.width.value).toBe(320);

    key.value = "tagtag-test-width-b";
    await nextTick();
    expect(panel.width.value).toBe(240);

    panel.setWidth(280);
    expect(panel.width.value).toBe(280);

    key.value = "tagtag-test-width-a";
    await nextTick();
    expect(panel.width.value).toBe(320);
  });

  it("setWidth 按 min / max 收口", () => {
    const panel = useResizablePanel({
      storageKey: "tagtag-test-width-clamp",
      defaultWidth: 240,
      minWidth: 200,
      maxWidth: 400,
    });

    panel.setWidth(100);
    expect(panel.width.value).toBe(200);

    panel.setWidth(9999);
    expect(panel.width.value).toBe(400);
  });
});
