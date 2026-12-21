<script setup lang="ts">
/** 组织架构 —— 部门树 + 详情面板；新增与编辑走独立路由页面。 */
import { computed, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { hueFromString, useTagTag } from "@tagjs/core";
import {
  ConfirmDialog,
  DataPanel,
  DataTable,
  Descriptions,
  EmptyState,
  PageShell,
  StatusDot,
  Tree,
  useSearchState,
} from "@tagjs/ui";
import type { DataTableColumn, DescriptionsItem, TreeNode } from "@tagjs/ui";
import type { Department } from "../../data/admin";
import { useAdminStore } from "../../stores/admin";
import { useTreeSelection } from "../../composables/useTreeSelection";

const message = useTagTag().messages;

interface DepartmentNode extends Department {
  children: DepartmentNode[];
}

const admin = useAdminStore();
const route = useRoute();
const router = useRouter();

const { draft: deptFilters } = useSearchState<{ keyword: string }>({
  initialFilters: { keyword: "" },
  live: true,
  query: {
    read: () => route.query,
    write: (query) => void router.replace({ query }),
    parse: (raw) => ({ keyword: typeof raw.q === "string" ? raw.q : "" }),
    serialize: (filters) => {
      const keyword = filters.keyword.trim();
      return (keyword ? { q: keyword } : {}) as Record<string, string>;
    },
  },
});

const query = computed({
  get: () => deptFilters.value.keyword,
  set: (value: string) => {
    deptFilters.value = { keyword: value };
  },
});

const initialSelected = typeof route.query.selected === "string" ? route.query.selected : "";
const { selectedKey, treeKey, onTreeSelect } = useTreeSelection(
  initialSelected && admin.findDepartment(initialSelected) ? initialSelected : "root",
);

function buildTree(list: Department[]): DepartmentNode[] {
  const map = new Map<string, DepartmentNode>();
  for (const item of list) map.set(item.id, { ...item, children: [] });
  const roots: DepartmentNode[] = [];
  for (const node of map.values()) {
    const parent = node.parentId ? map.get(node.parentId) : undefined;
    if (parent) parent.children.push(node);
    else roots.push(node);
  }
  return roots;
}

function matches(node: Department, kw: string): boolean {
  return [node.name, node.code, node.leader, node.description].some((field) =>
    field.toLowerCase().includes(kw),
  );
}

function filterTree(nodes: DepartmentNode[], kw: string): DepartmentNode[] {
  if (!kw) return nodes;
  return nodes.flatMap((node) => {
    const children = filterTree(node.children, kw);
    if (matches(node, kw)) return [{ ...node, children: node.children }];
    return children.length ? [{ ...node, children }] : [];
  });
}

function toTreeNodes(nodes: DepartmentNode[]): TreeNode[] {
  return nodes.map((node) => ({
    value: node.id,
    label: node.name,
    icon: node.children.length ? "i-lucide-building-2" : "i-lucide-users",
    children: node.children.length ? toTreeNodes(node.children) : undefined,
  }));
}

const treeItems = computed<TreeNode[]>(() =>
  toTreeNodes(filterTree(buildTree(admin.departments), query.value.trim().toLowerCase())),
);
const DEFAULT_EXPANDED = ["root", "rd", "product"];
const expanded = ref<unknown[]>([...DEFAULT_EXPANDED]);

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
    expanded.value = [...DEFAULT_EXPANDED];
    return;
  }
  expanded.value = collectBranchKeys(treeItems.value);
});

const currentId = computed(() => String(selectedKey.value ?? ""));
const current = computed(() => admin.findDepartment(currentId.value) ?? admin.departments[0]);

const parentName = computed(() => admin.departmentParentLabel(current.value));

const detailItems = computed<DescriptionsItem[]>(() => {
  const node = current.value;
  if (!node) return [];
  return [
    { key: "leader", label: "部门负责人", value: node.leader },
    { key: "parent", label: "上级部门", value: parentName.value },
    { key: "members", label: "成员人数", value: `${node.members} 人` },
    { key: "since", label: "成立时间", value: node.since },
    { key: "code", label: "部门编号", value: node.code, mono: true },
    { key: "desc", label: "职责描述", value: node.description, span: 2 },
  ];
});

const childDepartments = computed(() =>
  admin.departments.filter((item) => item.parentId === currentId.value),
);

const canDelete = computed(
  () => Boolean(current.value?.parentId) && !admin.hasChildDepartment(currentId.value),
);

const memberColumns: DataTableColumn[] = [
  { key: "name", label: "成员" },
  { key: "role", label: "岗位" },
  { key: "status", label: "状态", align: "center" },
  { key: "joinedAt", label: "加入时间", align: "right" },
];

const currentMembers = computed(() =>
  admin.deptMembers.filter((member) => member.deptId === currentId.value),
);

function memberStatusTone(status: "active" | "away" | "disabled"): "run" | "warn" | "ended" {
  if (status === "active") return "run";
  if (status === "away") return "warn";
  return "ended";
}

function memberStatusLabel(status: "active" | "away" | "disabled"): string {
  if (status === "active") return "在岗";
  if (status === "away") return "暂离";
  return "停用";
}

function openCreate(parentId = ""): void {
  void router.push({
    path: "/admin/departments/new",
    query: parentId ? { parent: parentId } : {},
  });
}

function openEdit(node: Department): void {
  void router.push(`/admin/departments/${node.id}/edit`);
}

function exportDepartments(): void {
  const header = ["部门编号", "部门名称", "上级部门", "负责人", "成员人数", "成立时间", "职责描述"];
  const escape = (value: string | number): string => `"${String(value).replace(/"/g, '""')}"`;
  const rows = admin.departments.map((item) =>
    [
      item.code,
      item.name,
      admin.departmentParentLabel(item),
      item.leader,
      item.members,
      item.since,
      item.description,
    ]
      .map(escape)
      .join(","),
  );
  const csv = `\uFEFF${[header.map(escape).join(","), ...rows].join("\r\n")}`;
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `departments-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
  message.success("已导出部门数据", { description: `${admin.departments.length} 条记录` });
}

const deleteOpen = ref(false);
const pendingDelete = ref<Department | null>(null);

function askDelete(node: Department): void {
  pendingDelete.value = node;
  deleteOpen.value = true;
}

function confirmDelete(): void {
  const node = pendingDelete.value;
  if (!node) return;
  if (!node.parentId || admin.hasChildDepartment(node.id)) {
    message.warning("该部门仍有下级，暂不可删除");
    pendingDelete.value = null;
    return;
  }
  admin.deleteDepartment(node.id);
  selectedKey.value = node.parentId || "root";
  pendingDelete.value = null;
  message.success("部门已删除", { description: `「${node.name}」已移除` });
}
</script>

<template>
  <PageShell
    title="组织架构"
    description="维护部门层级、负责人与成员归属，左侧选择、右侧查看。"
    size="sm"
  >
    <template #actions>
      <UButton
        icon="i-lucide-download"
        label="导出"
        color="neutral"
        variant="outline"
        size="sm"
        @click="exportDepartments"
      />
      <UButton
        v-permission="'dept:create'"
        icon="i-lucide-plus"
        label="新增部门"
        size="sm"
        @click="openCreate()"
      />
    </template>

    <div class="grid items-start gap-4 lg:grid-cols-[20rem_minmax(0,1fr)]">
      <DataPanel title="组织树" description="按层级浏览，点击切换部门" padding="none">
        <template #actions>
          <UButton
            icon="i-lucide-plus"
            size="xs"
            color="neutral"
            variant="ghost"
            aria-label="新增顶级部门"
            title="新增顶级部门"
            @click="openCreate()"
          />
        </template>

        <div class="border-b border-default p-3">
          <UInput
            v-model="query"
            icon="i-lucide-search"
            placeholder="搜索部门、编号或负责人"
            size="sm"
            class="w-full"
            aria-label="搜索部门"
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
            title="没有匹配的部门"
            description="换个关键词再试"
          />
        </div>

        <template #footer>
          <UButton
            icon="i-lucide-plus"
            label="新增顶级部门"
            size="sm"
            color="neutral"
            variant="soft"
            block
            @click="openCreate()"
          />
        </template>
      </DataPanel>

      <div v-if="current" class="space-y-4">
        <DataPanel :title="current.name" :description="current.description" padding="md">
          <template #actions>
            <UButton
              icon="i-lucide-corner-down-right"
              label="新增下级"
              size="xs"
              color="neutral"
              variant="soft"
              @click="openCreate(current.id)"
            />
            <UButton
              icon="i-lucide-pencil"
              size="xs"
              color="neutral"
              variant="ghost"
              aria-label="编辑部门"
              title="编辑部门"
              @click="openEdit(current)"
            />
            <UButton
              v-permission="'dept:delete'"
              icon="i-lucide-trash-2"
              size="xs"
              color="error"
              variant="ghost"
              aria-label="删除部门"
              :title="canDelete ? '删除部门' : '存在下级部门或为顶级部门，不可删除'"
              :disabled="!canDelete"
              @click="askDelete(current)"
            />
          </template>

          <Descriptions :items="detailItems" :columns="2" />
        </DataPanel>

        <DataPanel
          title="直属成员"
          :description="`${currentMembers.length} 人 · 仅统计当前部门`"
          padding="none"
        >
          <DataTable
            :columns="memberColumns"
            :data="currentMembers"
            row-id="id"
            :bordered="false"
            empty-icon="i-lucide-users"
            empty-title="该部门暂无直属成员"
            empty-description="成员会随组织调整自动同步"
          >
            <template #name-cell="{ row }">
              <div class="flex items-center gap-2.5">
                <span
                  class="accent-tile grid size-7 shrink-0 place-items-center rounded-full text-11 font-semibold"
                  :style="{ '--accent-h': hueFromString(row.original.id) }"
                >
                  {{ row.original.name.charAt(0) }}
                </span>
                <span class="truncate text-sm font-medium text-highlighted">
                  {{ row.original.name }}
                </span>
              </div>
            </template>
            <template #role-cell="{ row }">
              <span class="text-xs text-muted">{{ row.original.role }}</span>
            </template>
            <template #status-cell="{ row }">
              <StatusDot
                :label="memberStatusLabel(row.original.status)"
                :tone="memberStatusTone(row.original.status)"
              />
            </template>
            <template #joinedAt-cell="{ row }">
              <span class="text-xs tabular-nums text-muted">{{ row.original.joinedAt }}</span>
            </template>
          </DataTable>
        </DataPanel>

        <DataPanel
          v-if="childDepartments.length"
          title="下级部门"
          :description="`${childDepartments.length} 个直接下级`"
          padding="md"
        >
          <div class="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            <button
              v-for="child in childDepartments"
              :key="child.id"
              type="button"
              class="flex items-center gap-3 rounded-lg border border-default/70 px-3 py-2.5 text-left transition hover:border-primary/40 hover:bg-primary/5"
              @click="selectedKey = child.id"
            >
              <span
                class="accent-tile grid size-8 shrink-0 place-items-center rounded-lg"
                :style="{ '--accent-h': hueFromString(child.id) }"
              >
                <UIcon name="i-lucide-building-2" class="size-4" />
              </span>
              <span class="min-w-0 flex-1">
                <span class="block truncate text-sm font-medium text-highlighted">
                  {{ child.name }}
                </span>
                <span class="block truncate text-11 text-muted">
                  {{ child.leader }} · {{ child.members }} 人
                </span>
              </span>
              <UIcon name="i-lucide-chevron-right" class="size-4 shrink-0 text-dimmed" />
            </button>
          </div>
        </DataPanel>
      </div>
    </div>

    <ConfirmDialog
      v-model:open="deleteOpen"
      danger
      title="删除部门"
      :subtitle="pendingDelete ? admin.departmentParentLabel(pendingDelete) : undefined"
      :description="`确定删除「${pendingDelete?.name ?? ''}」吗？该操作不可撤销。`"
      confirm-label="删除"
      @confirm="confirmDelete"
    />
  </PageShell>
</template>
