<script setup lang="ts">
/** 菜单管理 —— 导航目录与菜单的树形编辑器，改动即时反映到后台侧栏。 */
import { computed, ref, watch } from "vue";
import {
  cloneMenuTree,
  hueFromString,
  message,
  useMenuStore,
  type MenuNode,
  type MenuNodeType,
} from "@tagjs/core";
import { DEMO_ADMIN_MENU } from "@tagjs/core/demo";
import {
  ConfirmDialog,
  DataPanel,
  Descriptions,
  EmptyState,
  FormDialog,
  FormItem,
  PageShell,
  Tree,
} from "@tagjs/ui";
import type { DescriptionsItem, TreeNode } from "@tagjs/ui";
import { useDetail } from "../composables/useDetail";
import { useTreeSelection } from "../composables/useTreeSelection";

const menu = useMenuStore();
const query = ref("");
const { selectedKey, treeKey, onTreeSelect } = useTreeSelection(menu.adminTree[0]?.id ?? "");

function iconName(icon?: string | null, fallback = "i-lucide-circle"): string {
  if (!icon) return fallback;
  return icon.startsWith("i-") ? icon : `i-lucide-${icon}`;
}

function nodeIcon(node: MenuNode): string {
  return iconName(node.icon, node.type === "DIRECTORY" ? "i-lucide-folder" : "i-lucide-circle");
}

function collectDirectoryIds(nodes: MenuNode[], out: string[] = []): string[] {
  for (const node of nodes) {
    if (node.type === "DIRECTORY") out.push(node.id);
    if (node.children?.length) collectDirectoryIds(node.children, out);
  }
  return out;
}

const expanded = ref<unknown[]>(collectDirectoryIds(menu.adminTree));

interface MenuLocation {
  node: MenuNode;
  siblings: MenuNode[];
  index: number;
  parent?: MenuNode;
}

function locate(nodes: MenuNode[], id: string, parent?: MenuNode): MenuLocation | undefined {
  for (let index = 0; index < nodes.length; index += 1) {
    const node = nodes[index];
    if (node.id === id) return { node, siblings: nodes, index, parent };
    if (node.children?.length) {
      const hit = locate(node.children, id, node);
      if (hit) return hit;
    }
  }
  return undefined;
}

const currentId = computed(() => String(selectedKey.value ?? ""));
const currentHit = computed(() => locate(menu.adminTree, currentId.value));
const current = computed(() => currentHit.value?.node ?? null);

function matches(node: MenuNode, kw: string): boolean {
  return [node.title, node.path ?? "", node.permission ?? "", node.description ?? ""].some(
    (field) => field.toLowerCase().includes(kw),
  );
}

function filterTree(nodes: MenuNode[], kw: string): MenuNode[] {
  if (!kw) return nodes;
  return nodes.flatMap((node) => {
    const children = filterTree(node.children ?? [], kw);
    if (matches(node, kw)) return [{ ...node, children: node.children }];
    return children.length ? [{ ...node, children }] : [];
  });
}

function toTreeNodes(nodes: MenuNode[]): TreeNode[] {
  return nodes.map((node) => ({
    value: node.id,
    label: node.title,
    icon: nodeIcon(node),
    children: node.children?.length ? toTreeNodes(node.children) : undefined,
  }));
}

const treeItems = computed<TreeNode[]>(() =>
  toTreeNodes(filterTree(menu.adminTree, query.value.trim().toLowerCase())),
);

function collectBranchKeys(nodes: TreeNode[], out: unknown[] = []): unknown[] {
  for (const node of nodes) {
    if (node.children?.length) {
      out.push(node.value);
      collectBranchKeys(node.children, out);
    }
  }
  return out;
}

watch(query, (value) => {
  if (!value.trim()) {
    expanded.value = collectDirectoryIds(menu.adminTree);
    return;
  }
  expanded.value = collectBranchKeys(treeItems.value);
});

function countNodes(node: MenuNode): number {
  const children = node.children ?? [];
  return 1 + children.reduce((sum, child) => sum + countNodes(child), 0);
}

const detailItems = computed<DescriptionsItem[]>(() => {
  const node = current.value;
  if (!node) return [];
  return [
    { key: "type", label: "节点类型", value: node.type === "DIRECTORY" ? "目录" : "菜单" },
    { key: "order", label: "同级排序", value: `第 ${(currentHit.value?.index ?? 0) + 1} 位` },
    {
      key: "parent",
      label: "上级",
      value: currentHit.value?.parent?.title ?? "顶级",
    },
    { key: "children", label: "直接子级", value: `${node.children?.length ?? 0} 个` },
    { key: "path", label: "路由地址", value: node.path || "—", mono: true },
    {
      key: "permission",
      label: "权限标识",
      value: node.permission || "未设置",
      mono: Boolean(node.permission),
    },
    { key: "icon", label: "图标", value: node.icon || "默认", mono: true },
    { key: "desc", label: "说明", value: node.description || "—", span: 2 },
  ];
});

const childNodes = computed(() => current.value?.children ?? []);
const canMoveUp = computed(() => (currentHit.value?.index ?? 0) > 0);
const canMoveDown = computed(() => {
  const hit = currentHit.value;
  return hit ? hit.index < hit.siblings.length - 1 : false;
});

function move(offset: -1 | 1): void {
  const hit = currentHit.value;
  if (!hit) return;
  const target = hit.index + offset;
  if (target < 0 || target >= hit.siblings.length) return;
  const [node] = hit.siblings.splice(hit.index, 1);
  hit.siblings.splice(target, 0, node);
}

const ROOT_PARENT = "";
const formOpen = ref(false);
const editingId = ref<string | null>(null);

interface MenuDraft {
  type: MenuNodeType;
  title: string;
  icon: string;
  path: string;
  permission: string;
  description: string;
  parentId: string;
}

const draft = ref<MenuDraft>({
  type: "MENU",
  title: "",
  icon: "",
  path: "",
  permission: "",
  description: "",
  parentId: ROOT_PARENT,
});

const draftIcon = computed(() => iconName(draft.value.icon));

function defaultParent(type: MenuNodeType): string {
  if (type !== "MENU") return ROOT_PARENT;
  const node = current.value;
  if (!node) return ROOT_PARENT;
  if (node.type === "DIRECTORY") return node.id;
  return currentHit.value?.parent?.id ?? ROOT_PARENT;
}

function openCreate(type: MenuNodeType, parentId = defaultParent(type)): void {
  editingId.value = null;
  draft.value = {
    type,
    title: "",
    icon: "",
    path: "",
    permission: "",
    description: "",
    parentId,
  };
  formOpen.value = true;
}

function openEdit(node: MenuNode): void {
  editingId.value = node.id;
  draft.value = {
    type: node.type,
    title: node.title,
    icon: node.icon ?? "",
    path: node.path ?? "",
    permission: node.permission ?? "",
    description: node.description ?? "",
    parentId: currentHit.value?.parent?.id ?? ROOT_PARENT,
  };
  formOpen.value = true;
}

interface ParentOption {
  label: string;
  value: string;
}

const parentOptions = computed<ParentOption[]>(() => {
  const options: ParentOption[] = [{ label: "顶级（与目录平级）", value: ROOT_PARENT }];
  const walk = (nodes: MenuNode[], depth: number): void => {
    for (const node of nodes) {
      if (node.type !== "DIRECTORY") continue;
      options.push({ label: `${"　".repeat(depth)}${node.title}`, value: node.id });
      if (node.children?.length) walk(node.children, depth + 1);
    }
  };
  walk(menu.adminTree, 0);
  return options;
});

function listMenuPaths(nodes: MenuNode[], out: { id: string; path: string }[] = []) {
  for (const node of nodes) {
    if (node.type === "MENU" && node.path) out.push({ id: node.id, path: node.path });
    if (node.children?.length) listMenuPaths(node.children, out);
  }
  return out;
}

function validateDraft(state: Record<string, unknown>): { name: string; message: string }[] {
  const errors: { name: string; message: string }[] = [];
  const title = String(state.title ?? "").trim();
  if (!title) errors.push({ name: "title", message: "请填写菜单名称" });

  if (state.type === "MENU") {
    const path = String(state.path ?? "").trim();
    if (!path) errors.push({ name: "path", message: "请填写路由地址" });
    else if (!path.startsWith("/")) errors.push({ name: "path", message: "路由需以 / 开头" });
    else {
      const duplicated = listMenuPaths(menu.adminTree).some(
        (item) => item.id !== editingId.value && item.path === path,
      );
      if (duplicated) errors.push({ name: "path", message: "该路由已被其他菜单占用" });
    }
  }
  return errors;
}

function handleSubmit(): void {
  const d = draft.value;
  const title = d.title.trim();
  const icon = d.icon.trim() || null;
  const permission = d.permission.trim() || null;
  const description = d.description.trim() || null;
  const path = d.type === "MENU" ? d.path.trim() || null : null;

  if (editingId.value) {
    const hit = currentHit.value;
    if (!hit) return;
    Object.assign(hit.node, { title, icon, path, permission, description });
    message.success("菜单已更新", { description: title });
    return;
  }

  const node: MenuNode = {
    id: `menu-${Date.now().toString(36)}`,
    type: d.type,
    title,
    icon,
    path,
    permission,
    description,
    children: d.type === "DIRECTORY" ? [] : undefined,
  };

  if (d.parentId === ROOT_PARENT) {
    menu.adminTree.push(node);
  } else {
    const parent = locate(menu.adminTree, d.parentId)?.node;
    if (!parent || parent.type !== "DIRECTORY") {
      menu.adminTree.push(node);
    } else {
      parent.children ??= [];
      parent.children.push(node);
      expanded.value = Array.from(new Set([...expanded.value, parent.id]));
    }
  }

  selectedKey.value = node.id;
  message.success(d.type === "DIRECTORY" ? "目录已创建" : "菜单已创建", { description: title });
}

const { selected: pendingDelete, open: deleteOpen, show: askDelete } = useDetail<MenuNode>();

const deleteScope = computed(() => (pendingDelete.value ? countNodes(pendingDelete.value) : 0));

function confirmDelete(): void {
  const node = pendingDelete.value;
  if (!node) return;
  const hit = locate(menu.adminTree, node.id);
  if (!hit) return;
  hit.siblings.splice(hit.index, 1);
  selectedKey.value = hit.parent?.id ?? menu.adminTree[0]?.id ?? "";
  pendingDelete.value = null;
  message.success("菜单已删除", { description: `「${node.title}」已移除` });
}

const resetOpen = ref(false);

function resetMenus(): void {
  menu.setTrees(cloneMenuTree(DEMO_ADMIN_MENU), menu.portalTree);
  expanded.value = collectDirectoryIds(menu.adminTree);
  selectedKey.value = menu.adminTree[0]?.id ?? "";
  message.success("已恢复默认导航", { description: "侧栏将按默认菜单重新渲染" });
}
</script>

<template>
  <PageShell
    title="菜单管理"
    description="维护后台导航的目录、菜单与权限标识，保存后侧栏即时更新。"
    size="sm"
  >
    <template #actions>
      <UButton
        icon="i-lucide-rotate-ccw"
        label="恢复默认"
        color="neutral"
        variant="outline"
        size="sm"
        @click="resetOpen = true"
      />
      <UButton
        icon="i-lucide-folder-plus"
        label="新增目录"
        color="neutral"
        variant="soft"
        size="sm"
        @click="openCreate('DIRECTORY', ROOT_PARENT)"
      />
      <UButton icon="i-lucide-plus" label="新增菜单" size="sm" @click="openCreate('MENU')" />
    </template>

    <div class="grid items-start gap-4 lg:grid-cols-[20rem_minmax(0,1fr)]">
      <DataPanel title="导航树" description="选择目录或菜单进行编辑" padding="none">
        <div class="border-b border-default p-3">
          <UInput
            v-model="query"
            icon="i-lucide-search"
            placeholder="搜索名称、路由或权限"
            size="sm"
            class="w-full"
            aria-label="搜索菜单"
          />
        </div>

        <div class="max-h-[32rem] overflow-auto p-2">
          <Tree
            v-if="treeItems.length"
            :model-value="selectedKey"
            v-model:expanded="expanded"
            :items="treeItems"
            :get-key="treeKey"
            size="sm"
            @update:model-value="onTreeSelect"
          />
          <EmptyState
            v-else
            inline
            icon="i-lucide-search-x"
            title="没有匹配的菜单"
            description="换个关键词再试"
          />
        </div>

        <template #footer>
          <UButton
            icon="i-lucide-folder-plus"
            label="新增顶级目录"
            size="sm"
            color="neutral"
            variant="soft"
            block
            @click="openCreate('DIRECTORY', ROOT_PARENT)"
          />
        </template>
      </DataPanel>

      <div v-if="current" class="space-y-4">
        <DataPanel
          :title="current.title"
          :description="current.description || '暂无说明'"
          padding="md"
        >
          <template #actions>
            <UButton
              v-if="current.type === 'DIRECTORY'"
              icon="i-lucide-corner-down-right"
              label="新增下级"
              size="xs"
              color="neutral"
              variant="soft"
              @click="openCreate('MENU', current.id)"
            />
            <UButton
              icon="i-lucide-arrow-up"
              size="xs"
              color="neutral"
              variant="ghost"
              aria-label="上移"
              title="上移"
              :disabled="!canMoveUp"
              @click="move(-1)"
            />
            <UButton
              icon="i-lucide-arrow-down"
              size="xs"
              color="neutral"
              variant="ghost"
              aria-label="下移"
              title="下移"
              :disabled="!canMoveDown"
              @click="move(1)"
            />
            <UButton
              icon="i-lucide-pencil"
              size="xs"
              color="neutral"
              variant="ghost"
              aria-label="编辑"
              title="编辑"
              @click="openEdit(current)"
            />
            <UButton
              icon="i-lucide-trash-2"
              size="xs"
              color="error"
              variant="ghost"
              aria-label="删除"
              title="删除"
              @click="askDelete(current)"
            />
          </template>

          <div class="mb-4 flex items-center gap-3">
            <span
              class="accent-tile grid size-10 shrink-0 place-items-center rounded-lg"
              :style="{ '--accent-h': hueFromString(current.id) }"
            >
              <UIcon :name="nodeIcon(current)" class="size-5" />
            </span>
            <div class="min-w-0">
              <p class="truncate text-sm font-medium text-highlighted">{{ current.title }}</p>
              <p class="truncate text-11 text-dimmed">
                {{ current.type === "DIRECTORY" ? "导航目录" : "菜单项" }} ·
                {{ current.path || "无独立路由" }}
              </p>
            </div>
          </div>

          <Descriptions :items="detailItems" :columns="2" />
        </DataPanel>

        <DataPanel
          v-if="current.type === 'DIRECTORY'"
          title="下级节点"
          :description="`${childNodes.length} 个直接下级`"
          padding="md"
        >
          <div v-if="childNodes.length" class="grid gap-2 sm:grid-cols-2">
            <button
              v-for="child in childNodes"
              :key="child.id"
              type="button"
              class="flex items-center gap-3 rounded-lg border border-default/70 px-3 py-2.5 text-left transition hover:border-primary/40 hover:bg-primary/5"
              @click="selectedKey = child.id"
            >
              <span
                class="accent-tile grid size-8 shrink-0 place-items-center rounded-lg"
                :style="{ '--accent-h': hueFromString(child.id) }"
              >
                <UIcon :name="nodeIcon(child)" class="size-4" />
              </span>
              <span class="min-w-0 flex-1">
                <span class="block truncate text-sm font-medium text-highlighted">
                  {{ child.title }}
                </span>
                <span class="block truncate text-11 text-muted">
                  {{ child.type === "DIRECTORY" ? "目录" : child.path || "菜单" }}
                </span>
              </span>
              <UIcon name="i-lucide-chevron-right" class="size-4 shrink-0 text-dimmed" />
            </button>
          </div>
          <EmptyState
            v-else
            inline
            icon="i-lucide-list-tree"
            title="该目录还没有下级"
            description="点击右上角「新增下级」补充菜单"
          />
        </DataPanel>
      </div>
    </div>

    <FormDialog
      v-model:open="formOpen"
      :title="editingId ? '编辑菜单' : draft.type === 'DIRECTORY' ? '新增目录' : '新增菜单'"
      subtitle="目录用于分组，菜单对应具体页面"
      :submit-label="editingId ? '保存' : '创建'"
      :state="draft"
      :validate="validateDraft"
      :validate-on="['blur']"
      :columns="2"
      :on-submit="handleSubmit"
    >
      <FormItem name="type" label="节点类型">
        <USelect
          v-model="draft.type"
          :items="[
            { label: '目录', value: 'DIRECTORY' },
            { label: '菜单', value: 'MENU' },
          ]"
          :disabled="Boolean(editingId)"
          size="sm"
          class="w-full"
        />
      </FormItem>
      <FormItem name="title" label="名称" required>
        <UInput v-model="draft.title" placeholder="如：数据看板" size="sm" class="w-full" />
      </FormItem>
      <FormItem name="icon" label="图标">
        <div class="flex items-center gap-2">
          <span class="grid size-8 shrink-0 place-items-center rounded-lg bg-elevated">
            <UIcon :name="draftIcon" class="size-4 text-muted" />
          </span>
          <UInput
            v-model="draft.icon"
            placeholder="i-lucide-layout-dashboard"
            size="sm"
            class="w-full"
          />
        </div>
      </FormItem>
      <FormItem v-if="draft.type === 'MENU'" name="path" label="路由地址" required>
        <UInput v-model="draft.path" placeholder="/admin/xxx" size="sm" class="w-full" />
      </FormItem>
      <FormItem name="permission" label="权限标识">
        <UInput v-model="draft.permission" placeholder="如：user:view" size="sm" class="w-full" />
      </FormItem>
      <FormItem v-if="!editingId" name="parentId" label="所属目录">
        <USelect v-model="draft.parentId" :items="parentOptions" size="sm" class="w-full" />
      </FormItem>
      <FormItem name="description" label="说明" span="full">
        <UInput
          v-model="draft.description"
          placeholder="一句话描述该节点"
          size="sm"
          class="w-full"
        />
      </FormItem>
    </FormDialog>

    <ConfirmDialog
      v-model:open="deleteOpen"
      danger
      title="删除菜单"
      :subtitle="pendingDelete ? `将移除 ${deleteScope} 个节点` : undefined"
      :description="`确定删除「${pendingDelete?.title ?? ''}」吗？下级与权限连带移除，且不可撤销。`"
      confirm-label="删除"
      @confirm="confirmDelete"
    />

    <ConfirmDialog
      v-model:open="resetOpen"
      title="恢复默认导航"
      subtitle="演示环境"
      description="将丢弃当前对导航的调整，恢复为内置默认菜单，确定继续吗？"
      confirm-label="恢复默认"
      @confirm="resetMenus"
    />
  </PageShell>
</template>
