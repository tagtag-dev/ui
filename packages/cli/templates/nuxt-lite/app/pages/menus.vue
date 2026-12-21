<script setup lang="ts">
import { computed, ref } from "vue";
import { useTagTag } from "@tagjs/core";
import { ConfirmDialog, Dialog, PageShell } from "@tagjs/ui";
import { menus as seed, type MenuItem, type MenuType } from "~/data/admin";

const message = useTagTag().messages;

definePageMeta({ layout: "admin", title: "菜单管理" });

interface TreeNode extends MenuItem {
  children: string[];
}

interface MenuRow extends MenuItem {
  depth: number;
  childCount: number;
}

const rows = ref<MenuItem[]>(seed.map((item) => ({ ...item })));

const treeRows = computed<MenuRow[]>(() => {
  const map = new Map<string, TreeNode>();
  for (const item of rows.value) map.set(item.id, { ...item, children: [] });

  const byOrder = (a: string, b: string): number =>
    (map.get(a)?.order ?? 0) - (map.get(b)?.order ?? 0);

  const roots: string[] = [];
  for (const node of map.values()) {
    const parent = node.parentId ? map.get(node.parentId) : undefined;
    if (parent) parent.children.push(node.id);
    else roots.push(node.id);
  }
  roots.sort(byOrder);
  for (const node of map.values()) node.children.sort(byOrder);

  const output: MenuRow[] = [];
  const walk = (id: string, depth: number): void => {
    const node = map.get(id);
    if (!node) return;
    output.push({ ...node, depth, childCount: node.children.length });
    for (const child of node.children) walk(child, depth + 1);
  };
  for (const id of roots) walk(id, 0);
  return output;
});

const typeLabels: Record<MenuType, string> = {
  directory: "目录",
  menu: "菜单",
  button: "按钮",
};

const typeColors: Record<MenuType, "primary" | "success" | "neutral"> = {
  directory: "primary",
  menu: "success",
  button: "neutral",
};

const typeOptions = [
  { label: "目录", value: "directory" },
  { label: "菜单", value: "menu" },
  { label: "按钮", value: "button" },
];

function parentName(item: MenuItem): string {
  return rows.value.find((node) => node.id === item.parentId)?.name ?? "—";
}

function toggle(row: MenuItem): void {
  // 树行是 computed 里的副本，直接改不会回到 rows，也会丢失响应式。
  const target = rows.value.find((item) => item.id === row.id);
  if (!target) return;
  target.enabled = !target.enabled;
  message.info(`已${target.enabled ? "启用" : "停用"}「${target.name}」`);
}

const dialogOpen = ref(false);
const editingId = ref<string | null>(null);
const draft = ref({
  name: "",
  path: "",
  type: "menu" as MenuType,
  permission: "",
  parentId: "",
  order: 1,
});

const formTitle = computed(() => (editingId.value ? "编辑菜单" : "新增菜单"));

function descendants(id: string): Set<string> {
  const result = new Set<string>([id]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const item of rows.value) {
      if (item.parentId && result.has(item.parentId) && !result.has(item.id)) {
        result.add(item.id);
        changed = true;
      }
    }
  }
  return result;
}

const parentOptions = computed(() => {
  const blocked = editingId.value ? descendants(editingId.value) : new Set<string>();
  return [
    { label: "顶级菜单", value: "" },
    ...rows.value
      .filter((item) => !blocked.has(item.id))
      .map((item) => ({ label: item.name, value: item.id })),
  ];
});

function openCreate(parentId = ""): void {
  editingId.value = null;
  draft.value = {
    name: "",
    path: "",
    type: "menu",
    permission: "",
    parentId,
    order: rows.value.length + 1,
  };
  dialogOpen.value = true;
}

function openEdit(item: MenuItem): void {
  editingId.value = item.id;
  draft.value = {
    name: item.name,
    path: item.path,
    type: item.type,
    permission: item.permission,
    parentId: item.parentId,
    order: item.order,
  };
  dialogOpen.value = true;
}

function save(): void {
  const name = draft.value.name.trim();
  const path = draft.value.path.trim();
  if (!name) {
    message.warning("请填写菜单名称");
    return;
  }
  // 目录可以没有独立路径，只有具体页面（menu）需要 / 开头的路由地址。
  if (draft.value.type === "menu" && !path.startsWith("/")) {
    message.warning("菜单路径需以 / 开头");
    return;
  }
  // 下拉已过滤自身与下级，这里再兜底一次，避免数据异常时菜单树成环。
  if (
    editingId.value &&
    draft.value.parentId &&
    descendants(editingId.value).has(draft.value.parentId)
  ) {
    message.warning("不能把菜单挂到自己的下级");
    return;
  }
  const payload = {
    name,
    path,
    type: draft.value.type,
    permission: draft.value.permission.trim(),
    parentId: draft.value.parentId,
    order: Number(draft.value.order) || 1,
  };
  if (editingId.value) {
    rows.value = rows.value.map((item) =>
      item.id === editingId.value ? { ...item, ...payload } : item,
    );
    message.success("菜单已更新", { description: name });
  } else {
    rows.value = [...rows.value, { id: `m-${Date.now()}`, ...payload, enabled: true }];
    message.success("菜单已创建", { description: name });
  }
  dialogOpen.value = false;
}

const removeOpen = ref(false);
const removing = ref<MenuItem | null>(null);

function askRemove(item: MenuItem): void {
  if (rows.value.some((node) => node.parentId === item.id)) {
    message.warning("该菜单仍有下级，请先删除或移动下级");
    return;
  }
  removing.value = item;
  removeOpen.value = true;
}

function confirmRemove(): void {
  if (!removing.value) return;
  rows.value = rows.value.filter((item) => item.id !== removing.value?.id);
  message.success("菜单已删除", { description: `「${removing.value.name}」已移除` });
  removing.value = null;
}
</script>

<template>
  <PageShell title="菜单管理" description="维护目录、页面与按钮权限，顺序与可见性即时生效。">
    <UCard>
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p class="font-medium text-highlighted">菜单树</p>
          <p class="text-xs text-muted">按钮类型用于页面内的权限点，不需要独立路径。</p>
        </div>
        <UButton icon="i-lucide-plus" label="新增菜单" @click="openCreate()" />
      </div>

      <div class="mt-4 overflow-x-auto rounded-lg border border-default">
        <table class="w-full min-w-[52rem] text-left text-sm">
          <thead class="bg-elevated/60 text-xs text-muted">
            <tr>
              <th class="px-3 py-2 font-medium">名称</th>
              <th class="px-3 py-2 font-medium">路径</th>
              <th class="px-3 py-2 font-medium">类型</th>
              <th class="px-3 py-2 font-medium">权限标识</th>
              <th class="px-3 py-2 font-medium">上级</th>
              <th class="px-3 py-2 font-medium">排序</th>
              <th class="px-3 py-2 font-medium">启用</th>
              <th class="px-3 py-2 text-right font-medium">操作</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-default">
            <tr
              v-for="row in treeRows"
              :key="row.id"
              class="transition-colors hover:bg-elevated/40"
            >
              <td class="px-3 py-2.5">
                <div
                  class="flex items-center gap-2"
                  :style="{ paddingLeft: `${row.depth * 18}px` }"
                >
                  <UIcon
                    :name="row.type === 'directory' ? 'i-lucide-folder' : 'i-lucide-file'"
                    class="size-4 shrink-0 text-muted"
                  />
                  <span class="font-medium text-highlighted">{{ row.name }}</span>
                </div>
              </td>
              <td class="px-3 py-2.5 font-mono text-xs text-muted">{{ row.path || "—" }}</td>
              <td class="px-3 py-2.5">
                <UBadge
                  :color="typeColors[row.type]"
                  variant="subtle"
                  :label="typeLabels[row.type]"
                />
              </td>
              <td class="px-3 py-2.5 font-mono text-xs text-muted">
                {{ row.permission || "—" }}
              </td>
              <td class="px-3 py-2.5 text-muted">{{ parentName(row) }}</td>
              <td class="px-3 py-2.5 text-muted">{{ row.order }}</td>
              <td class="px-3 py-2.5">
                <USwitch :model-value="row.enabled" size="sm" @update:model-value="toggle(row)" />
              </td>
              <td class="px-3 py-2.5">
                <div class="flex justify-end gap-1">
                  <UButton
                    size="xs"
                    color="neutral"
                    variant="ghost"
                    icon="i-lucide-pencil"
                    label="编辑"
                    @click="openEdit(row)"
                  />
                  <UButton
                    size="xs"
                    color="error"
                    variant="ghost"
                    icon="i-lucide-trash-2"
                    label="删除"
                    @click="askRemove(row)"
                  />
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </UCard>

    <Dialog
      v-model:open="dialogOpen"
      :title="formTitle"
      icon="i-lucide-menu"
      :close-on-confirm="false"
      confirm-label="保存"
      @confirm="save"
    >
      <div class="grid gap-4 sm:grid-cols-2">
        <UFormField label="名称" name="name" required>
          <UInput v-model="draft.name" class="w-full" placeholder="用户管理" />
        </UFormField>
        <UFormField label="上级菜单" name="parentId">
          <USelect v-model="draft.parentId" :items="parentOptions" class="w-full" />
        </UFormField>
        <UFormField label="类型" name="type">
          <USelect v-model="draft.type" :items="typeOptions" class="w-full" />
        </UFormField>
        <UFormField label="排序" name="order">
          <UInput v-model="draft.order" type="number" min="1" class="w-full" />
        </UFormField>
        <UFormField label="路径" name="path" description="目录与按钮可留空，菜单需以 / 开头。">
          <UInput v-model="draft.path" class="w-full" placeholder="/users" />
        </UFormField>
        <UFormField label="权限标识" name="permission">
          <UInput v-model="draft.permission" class="w-full" placeholder="user:view" />
        </UFormField>
      </div>
    </Dialog>

    <ConfirmDialog
      v-model:open="removeOpen"
      danger
      title="删除菜单"
      :subtitle="removing?.name ?? ''"
      description="删除后对应页面或权限点将不再出现在导航中，操作不可撤销。"
      @confirm="confirmRemove"
      @cancel="removing = null"
    />
  </PageShell>
</template>
