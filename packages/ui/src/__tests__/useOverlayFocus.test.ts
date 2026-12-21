import { effectScope, nextTick, ref } from "vue";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { useOverlayFocus } from "../components/feedback/useOverlayFocus";

function makeButton(text: string): HTMLButtonElement {
  const button = document.createElement("button");
  button.textContent = text;
  Object.defineProperty(button, "offsetWidth", { value: 20 });
  Object.defineProperty(button, "offsetHeight", { value: 20 });
  return button;
}

describe("useOverlayFocus · 抽屉焦点陷阱", () => {
  afterEach(() => {
    document.body.innerHTML = "";
  });

  it("打开时补 aria-modal、聚焦面板并在首尾循环，关闭后恢复焦点", async () => {
    const trigger = makeButton("打开");
    document.body.append(trigger);
    trigger.focus();

    const panel = document.createElement("div");
    panel.className = "tagtag-drawer-test";
    const first = makeButton("first");
    const last = makeButton("last");
    panel.append(first, last);
    document.body.append(panel);

    const open = ref(false);
    const scope = effectScope();
    scope.run(() => useOverlayFocus(open, ".tagtag-drawer-test"));

    open.value = true;
    await nextTick();
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(panel.getAttribute("aria-modal")).toBe("true");
    expect(panel.tabIndex).toBe(-1);
    expect(document.activeElement).toBe(panel);

    last.focus();
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", bubbles: true }));
    expect(document.activeElement).toBe(first);

    first.focus();
    document.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Tab", shiftKey: true, bubbles: true }),
    );
    expect(document.activeElement).toBe(last);

    open.value = false;
    await nextTick();

    expect(panel.hasAttribute("aria-modal")).toBe(false);
    expect(document.activeElement).toBe(trigger);

    scope.stop();
  });

  it("打开后很快关闭时不再残留 aria-modal 与焦点接管", async () => {
    const trigger = makeButton("打开");
    document.body.append(trigger);
    trigger.focus();

    const panel = document.createElement("div");
    panel.className = "tagtag-drawer-race";
    document.body.append(panel);

    const open = ref(false);
    const scope = effectScope();
    scope.run(() => useOverlayFocus(open, ".tagtag-drawer-race"));

    open.value = true;
    await nextTick();
    open.value = false;
    await nextTick();
    await new Promise((resolve) => setTimeout(resolve, 10));
    await nextTick();

    expect(panel.hasAttribute("aria-modal")).toBe(false);
    expect(document.activeElement).toBe(trigger);
    scope.stop();
  });
});
