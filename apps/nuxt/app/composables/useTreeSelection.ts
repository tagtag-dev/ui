import { ref } from "vue";
import type { TreeNode } from "@tagtag/ui";

/**
 * `UTree` 单选桥接：统一把「整条节点 / 原始键 / 取消选中」还原为字符串键。
 *
 * <p>原语的 `v-model` 选中时回传节点副本、再次点击已选项回传 `undefined`，
 * 直接绑定会让页面拿到对象而不是 id。这里收口成稳定的 `selectedKey`。
 */
export function useTreeSelection(initial: string) {
  const selectedKey = ref<unknown>(initial);

  function treeKey(item: unknown): string {
    if (item && typeof item === "object") {
      return "value" in item ? String((item as TreeNode).value) : "";
    }
    if (typeof item === "string" || typeof item === "number" || typeof item === "boolean") {
      return String(item);
    }
    return "";
  }

  function onTreeSelect(value: unknown): void {
    if (value == null) return;
    selectedKey.value =
      typeof value === "object" && "value" in value ? (value as TreeNode).value : value;
  }

  return { selectedKey, treeKey, onTreeSelect };
}
