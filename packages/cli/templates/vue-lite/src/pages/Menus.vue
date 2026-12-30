<script setup lang="ts">
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import { useTagTag } from "@tagjs/core";
import { ConfirmDialog, Dialog, PageShell } from "@tagjs/ui";
import { storeToRefs } from "pinia";
import type { MenuItem, MenuType } from "../data/admin";
import { useAdminDemoStore } from "../stores/admin";
import { menuDescendants, validateMenuDraft } from "../utils/menu";

const message = useTagTag().messages;
const router = useRouter();
const demoStore = useAdminDemoStore();
const { menus: rows } = storeToRefs(demoStore);

interface TreeNode extends MenuItem {
  children: string[];
}

interface MenuRow extends MenuItem {
  depth: number;
  childCount: number;
}

const treeRows = computed<MenuRow[]>(() => {
  const map = new Map<string, TreeNode>();
  for (const item of rows.value) map.set(item.id, { ...item, children: [] });

  const byOrder = (a: string, b: string): number =>
    (map.get(a)?.order ?? 0) - (map.get(b)?.order ?? 0) || a.localeCompare(b);

  const roots: string[] = [];
  for (const node of map.values()) {
    const parent = node.parentId ? map.get(node.parentId) : undefined;
    if (parent) parent.children.push(node.id);
    else roots.push(node.id);
  }
  roots.sort(byOrder);
  for (const node of map.values()) node.children.sort(byOrder);

  const output: MenuRow[] = [];
  const visiting = new Set<string>();
  const walk = (id: string, depth: number): void => {
    if (visiting.has(id)) return;
    visiting.add(id);
    const node = map.get(id);
    if (!node) return;
    output.push({ ...node, depth, childCount: node.children.length });
    for (const child of node.children) walk(child, depth + 1);
    visiting.delete(id);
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
  // 树行是 computed 里的副本，直接改不会回到 store，也会丢失响应式。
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
const pathDescription = computed(() =>
  draft.value.type === "menu"
    ? "需对应已在 src/router.ts 注册的页面路径，侧栏才能正常跳转。"
    : "目录作为侧栏分组、按钮作为权限点，路径留空即可。",
);

function parentMatchesType(item: MenuItem, type: MenuType): boolean {
  return type === "button" ? item.type === "menu" : item.type === "directory";
}

// Reka SelectItem 不允许空字符串 value：用哨兵值表示顶级，读写 draft.parentId 时转换。
const ROOT_PARENT_VALUE = "__root__";

const parentOptions = computed(() => {
  const blocked = editingId.value
    ? menuDescendants(rows.value, editingId.value)
    : new Set<string>();
  return [
    {
      label: draft.value.type === "button" ? "请选择所属菜单" : "顶级（无上级）",
      value: ROOT_PARENT_VALUE,
    },
    ...rows.value
      .filter((item) => parentMatchesType(item, draft.value.type) && !blocked.has(item.id))
      .map((item) => ({ label: item.name, value: item.id })),
  ];
});

const parentSelect = computed<string>({
  get: () => draft.value.parentId || ROOT_PARENT_VALUE,
  set: (value) => {
    draft.value.parentId = value === ROOT_PARENT_VALUE ? "" : value;
  },
});

function onTypeChange(value: unknown): void {
  const type = String(value) as MenuType;
  if (type !== "directory" && type !== "menu" && type !== "button") return;
  draft.value.type = type;
  const parent = rows.value.find((item) => item.id === draft.value.parentId);
  if (draft.value.parentId && (!parent || !parentMatchesType(parent, type))) {
    draft.value.parentId = "";
  }
}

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
  const result = validateMenuDraft({
    items: rows.value,
    editingId: editingId.value,
    draft: draft.value,
    registeredPaths,
  });
  if (!result.ok) {
    message.warning(result.message);
    return;
  }
  if (editingId.value) {
    rows.value = rows.value.map((item) =>
      item.id === editingId.value ? { ...item, ...result.value } : item,
    );
    message.success("菜单已更新，侧栏已同步", { description: result.value.name });
  } else {
    rows.value = [...rows.value, { id: `m-${Date.now()}`, ...result.value, enabled: true }];
    message.success("菜单已创建", { description: result.value.name });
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
  message.success("菜单已删除，侧栏已同步", { description: `「${removing.value.name}」已移除` });
  removing.value = null;
}

function resetMenus(): void {
  demoStore.resetMenus();
  dialogOpen.value = false;
  removeOpen.value = false;
  removing.value = null;
  message.success("菜单演示数据已恢复初始状态");
}

const registeredPaths = new Set(
  router
    .getRoutes()
    .filter(
      (record) =>
        !record.meta.public &&
        record.name !== "login" &&
        record.path !== "/login" &&
        !record.path.includes(":") &&
        !record.path.includes("*"),
    )
    .map((record) => record.path),
);
</script>

<template>
  <PageShell
    title="菜单管理"
    description="维护目录、页面与按钮权限；名称、排序与启用状态即时同步到侧边栏。"
  >
    <UCard>
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p class="font-medium text-highlighted">菜单树</p>
          <p class="text-xs text-muted">
            目录与菜单进入侧栏并按权限过滤；按钮类型维护页面内的权限点目录。
          </p>
        </div>
        <div class="flex items-center gap-2">
          <UButton
            color="neutral"
            variant="ghost"
            icon="i-lucide-rotate-ccw"
            label="重置演示数据"
            @click="resetMenus"
          />
          <UButton icon="i-lucide-plus" label="新增菜单" @click="openCreate()" />
        </div>
      </div>

      <div class="mt-4 overflow-x-auto rounded-lg border border-default">
        <table class="w-full min-w-208 text-left text-sm">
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
        <UFormField
          label="上级"
          name="parentId"
          description="目录 / 页面挂在目录下，按钮挂在页面菜单下。"
        >
          <USelect v-model="parentSelect" :items="parentOptions" class="w-full" />
        </UFormField>
        <UFormField label="类型" name="type">
          <USelect
            :model-value="draft.type"
            :items="typeOptions"
            class="w-full"
            @update:model-value="onTypeChange"
          />
        </UFormField>
        <UFormField label="排序" name="order">
          <UInput v-model.number="draft.order" type="number" min="1" class="w-full" />
        </UFormField>
        <UFormField label="路径" name="path" :description="pathDescription">
          <UInput
            v-model="draft.path"
            class="w-full"
            :disabled="draft.type === 'button'"
            placeholder="/users"
          />
        </UFormField>
        <UFormField
          label="权限标识"
          name="permission"
          description="对应账号权限列表，留空则登录即可见。"
        >
          <UInput v-model="draft.permission" class="w-full" placeholder="user:view" />
        </UFormField>
      </div>
    </Dialog>

    <ConfirmDialog
      v-model:open="removeOpen"
      danger
      title="删除菜单"
      :subtitle="removing?.name ?? ''"
      description="删除后对应页面入口或权限点将从侧栏与菜单树移除（页面路由本身仍保留在 router.ts 中）。"
      @confirm="confirmRemove"
      @cancel="removing = null"
    />
  </PageShell>
</template>
