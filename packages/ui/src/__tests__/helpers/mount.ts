import { mount } from "@vue/test-utils";
import type { Component } from "vue";

type MountOptions = Parameters<typeof mount>[1];

/**
 * 统一的 DOM 挂载入口。
 *
 * <p>默认挂到 `document.body`：弹层（reka-ui Dialog）会 Teleport 到 body，
 * 真实的 Teleport 行为比 stub 更接近宿主运行时，断言时配合 `bodyText()` /
 * `findBodyButton()` 查询即可。调用方可覆盖任意挂载选项。
 */
export function mountComponent(component: Component, options: MountOptions = {}) {
  return mount(component, {
    attachTo: document.body,
    ...options,
  });
}

/** 等待一帧渲染（Teleport 的 `useMounted`、过渡都依赖下一次 tick）。 */
export async function settle(times = 2): Promise<void> {
  for (let index = 0; index < times; index += 1) {
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
}

/** 读取 `document.body` 的整体文本，覆盖 Teleport 出去的内容。 */
export function bodyText(): string {
  return document.body.textContent ?? "";
}

/** 按可见文案查找按钮（含 Teleport 内容）。 */
export function findBodyButton(label: string): HTMLButtonElement | undefined {
  return Array.from(document.body.querySelectorAll("button")).find(
    (button) => button.textContent?.trim() === label,
  );
}

/** 点击按钮并等待一轮渲染。 */
export async function clickBodyButton(label: string): Promise<void> {
  const button = findBodyButton(label);
  if (!button) throw new Error(`未找到按钮：${label}`);
  button.click();
  await settle(1);
}
