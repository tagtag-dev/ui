<script setup lang="ts">
/** 组织架构 —— 部门树 + 详情面板，层级选择与成员列表同屏呈现。 */
import { computed, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { hueFromString, message } from "@tagjs/core";
import {
  ConfirmDialog,
  DataPanel,
  DataTable,
  Descriptions,
  EmptyState,
  FormDialog,
  FormItem,
  PageShell,
  StatusDot,
  Tree,
  useSearchState,
} from "@tagjs/ui";
import type { DataTableColumn, DescriptionsItem, TreeNode } from "@tagjs/ui";
import { useDetail } from "../composables/useDetail";
import { useTreeSelection } from "../composables/useTreeSelection";

interface Department {
  id: string;
  name: string;
  code: string;
  parentId: string;
  leader: string;
  members: number;
  since: string;
  description: string;
}

interface DepartmentNode extends Department {
  children: DepartmentNode[];
}

interface DeptMember {
  id: string;
  name: string;
  role: string;
  deptId: string;
  status: "active" | "away" | "disabled";
  joinedAt: string;
}

const departments = ref<Department[]>([
  {
    id: "root",
    name: "TAGTAG 集团",
    code: "D-000",
    parentId: "",
    leader: "系统管理员",
    members: 128,
    since: "2022-01-01",
    description: "集团总部，统筹各业务线与管理职能。",
  },
  {
    id: "rd",
    name: "平台研发中心",
    code: "D-100",
    parentId: "root",
    leader: "王强",
    members: 46,
    since: "2022-03-08",
    description: "负责核心平台、基础设施与研发效能。",
  },
  {
    id: "fe",
    name: "前端组",
    code: "D-110",
    parentId: "rd",
    leader: "李雷",
    members: 12,
    since: "2022-06-15",
    description: "承担 Web 与移动端界面开发，维护组件库与设计系统。",
  },
  {
    id: "be",
    name: "后端组",
    code: "D-120",
    parentId: "rd",
    leader: "王强",
    members: 18,
    since: "2022-06-15",
    description: "负责服务端架构、接口与数据存储。",
  },
  {
    id: "qa",
    name: "质量保障",
    code: "D-130",
    parentId: "rd",
    leader: "赵敏",
    members: 8,
    since: "2023-02-20",
    description: "自动化测试、发布验收与线上质量监控。",
  },
  {
    id: "product",
    name: "产品设计中心",
    code: "D-200",
    parentId: "root",
    leader: "韩梅梅",
    members: 24,
    since: "2022-04-11",
    description: "产品规划、交互设计与品牌视觉。",
  },
  {
    id: "design",
    name: "视觉设计",
    code: "D-210",
    parentId: "product",
    leader: "陈晨",
    members: 9,
    since: "2023-01-09",
    description: "品牌视觉、界面规范与插画体系。",
  },
  {
    id: "ops",
    name: "运营中心",
    code: "D-300",
    parentId: "root",
    leader: "周杰",
    members: 32,
    since: "2022-09-01",
    description: "用户增长、内容运营与客户成功。",
  },
  {
    id: "finance",
    name: "财务与法务",
    code: "D-400",
    parentId: "root",
    leader: "吴敏",
    members: 12,
    since: "2022-09-01",
    description: "预算、结算、合同与合规。",
  },
]);

const deptMembers = ref<DeptMember[]>([
  {
    id: "m-1",
    name: "王强",
    role: "研发负责人",
    deptId: "rd",
    status: "active",
    joinedAt: "2022-03-08",
  },
  {
    id: "m-2",
    name: "李雷",
    role: "前端负责人",
    deptId: "fe",
    status: "active",
    joinedAt: "2022-06-15",
  },
  {
    id: "m-3",
    name: "周杰",
    role: "前端工程师",
    deptId: "fe",
    status: "active",
    joinedAt: "2024-02-18",
  },
  {
    id: "m-4",
    name: "孙悦",
    role: "前端工程师",
    deptId: "fe",
    status: "away",
    joinedAt: "2024-10-21",
  },
  {
    id: "m-5",
    name: "林可",
    role: "后端工程师",
    deptId: "be",
    status: "active",
    joinedAt: "2023-04-03",
  },
  {
    id: "m-6",
    name: "赵敏",
    role: "测试负责人",
    deptId: "qa",
    status: "active",
    joinedAt: "2023-02-20",
  },
  {
    id: "m-7",
    name: "韩梅梅",
    role: "产品负责人",
    deptId: "product",
    status: "active",
    joinedAt: "2022-04-11",
  },
  {
    id: "m-8",
    name: "陈晨",
    role: "视觉设计",
    deptId: "design",
    status: "active",
    joinedAt: "2023-01-09",
  },
  {
    id: "m-9",
    name: "周然",
    role: "交互设计",
    deptId: "design",
    status: "away",
    joinedAt: "2024-05-16",
  },
  {
    id: "m-10",
    name: "吴敏",
    role: "财务负责人",
    deptId: "finance",
    status: "active",
    joinedAt: "2022-09-01",
  },
  {
    id: "m-11",
    name: "陈默",
    role: "运营专员",
    deptId: "ops",
    status: "active",
    joinedAt: "2023-11-27",
  },
  {
    id: "m-12",
    name: "刘洋",
    role: "运营专员",
    deptId: "ops",
    status: "disabled",
    joinedAt: "2024-08-08",
  },
]);

const ROOT_PARENT = "__root__";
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
const { selectedKey, treeKey, onTreeSelect } = useTreeSelection("root");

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
  toTreeNodes(filterTree(buildTree(departments.value), query.value.trim().toLowerCase())),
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
const current = computed(
  () => departments.value.find((item) => item.id === currentId.value) ?? departments.value[0],
);

function parentLabel(node: Department | null | undefined): string {
  if (!node || !node.parentId) return "顶级部门";
  return departments.value.find((item) => item.id === node.parentId)?.name ?? "顶级部门";
}

const parentName = computed(() => parentLabel(current.value));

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

function hasChildren(id: string): boolean {
  return departments.value.some((item) => item.parentId === id);
}

const childDepartments = computed(() =>
  departments.value.filter((item) => item.parentId === currentId.value),
);

const canDelete = computed(() => Boolean(current.value?.parentId) && !hasChildren(currentId.value));

function depthOf(id: string): number {
  let depth = 0;
  let node = departments.value.find((item) => item.id === id);
  while (node?.parentId) {
    depth += 1;
    node = departments.value.find((item) => item.id === node?.parentId);
  }
  return depth;
}

const memberColumns: DataTableColumn[] = [
  { key: "name", label: "成员" },
  { key: "role", label: "岗位" },
  { key: "status", label: "状态", align: "center" },
  { key: "joinedAt", label: "加入时间", align: "right" },
];

const currentMembers = computed(() =>
  deptMembers.value.filter((member) => member.deptId === currentId.value),
);

function memberStatusTone(status: DeptMember["status"]): "run" | "warn" | "ended" {
  if (status === "active") return "run";
  if (status === "away") return "warn";
  return "ended";
}

function memberStatusLabel(status: DeptMember["status"]): string {
  if (status === "active") return "在岗";
  if (status === "away") return "暂离";
  return "停用";
}

const formOpen = ref(false);
const editingId = ref<string | null>(null);
interface DepartmentDraft {
  name: string;
  code: string;
  leader: string;
  members: number | null;
  description: string;
  parentId: string;
}
const draft = ref<DepartmentDraft>({
  name: "",
  code: "",
  leader: "",
  members: 0,
  description: "",
  parentId: "",
});

function openCreate(parentId = ROOT_PARENT): void {
  editingId.value = null;
  draft.value = {
    name: "",
    code: "",
    leader: "",
    members: 0,
    description: "",
    parentId,
  };
  formOpen.value = true;
}

function openEdit(node: Department): void {
  editingId.value = node.id;
  draft.value = {
    name: node.name,
    code: node.code,
    leader: node.leader,
    members: node.members,
    description: node.description,
    parentId: node.parentId || ROOT_PARENT,
  };
  formOpen.value = true;
}

function descendantIds(id: string): Set<string> {
  const result = new Set<string>([id]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const item of departments.value) {
      if (item.parentId && result.has(item.parentId) && !result.has(item.id)) {
        result.add(item.id);
        changed = true;
      }
    }
  }
  return result;
}

const parentOptions = computed(() => {
  const excluded = editingId.value ? descendantIds(editingId.value) : new Set<string>();
  return [
    { label: "顶级部门", value: ROOT_PARENT },
    ...departments.value
      .filter((item) => !excluded.has(item.id))
      .map((item) => ({
        label: `${"　".repeat(depthOf(item.id))}${item.name}`,
        value: item.id,
      })),
  ];
});

function validateDraft(state: Record<string, unknown>): { name: string; message: string }[] {
  const errors: { name: string; message: string }[] = [];
  if (!String(state.name ?? "").trim()) errors.push({ name: "name", message: "请填写部门名称" });
  if (!String(state.leader ?? "").trim())
    errors.push({ name: "leader", message: "请填写部门负责人" });
  const members = Number(state.members ?? 0);
  if (!Number.isFinite(members) || members < 0)
    errors.push({ name: "members", message: "人数需为不小于 0 的数字" });
  return errors;
}

function expandAncestors(id: string): void {
  const keys = new Set(expanded.value);
  let node = departments.value.find((item) => item.id === id);
  while (node?.parentId) {
    keys.add(node.parentId);
    node = departments.value.find((item) => item.id === node?.parentId);
  }
  expanded.value = [...keys];
}

function exportDepartments(): void {
  const header = ["部门编号", "部门名称", "上级部门", "负责人", "成员人数", "成立时间", "职责描述"];
  const escape = (value: string | number): string => `"${String(value).replace(/"/g, '""')}"`;
  const rows = departments.value.map((item) =>
    [
      item.code,
      item.name,
      parentLabel(item),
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
  URL.revokeObjectURL(url);
  message.success("已导出部门数据", { description: `${departments.value.length} 条记录` });
}

function handleSubmit(): void {
  const d = draft.value;
  const code = d.code.trim() || `D-${Date.now().toString().slice(-4)}`;
  if (editingId.value) {
    const target = departments.value.find((item) => item.id === editingId.value);
    if (target) {
      Object.assign(target, {
        name: d.name.trim(),
        code,
        leader: d.leader.trim(),
        members: Number(d.members),
        description: d.description.trim() || "暂无描述",
        parentId:
          d.parentId === editingId.value
            ? target.parentId
            : d.parentId === ROOT_PARENT
              ? ""
              : d.parentId,
      });
      expandAncestors(target.id);
    }
    message.success("部门已更新", { description: d.name.trim() });
    return;
  }
  const id = `dept-${Date.now().toString(36)}`;
  departments.value.push({
    id,
    name: d.name.trim(),
    code,
    parentId: d.parentId === ROOT_PARENT ? "" : d.parentId,
    leader: d.leader.trim(),
    members: Number(d.members),
    since: new Date().toISOString().slice(0, 10),
    description: d.description.trim() || "暂无描述",
  });
  selectedKey.value = id;
  expandAncestors(id);
  message.success("部门已创建", { description: d.name.trim() });
}

const { selected: pendingDelete, open: deleteOpen, show: askDelete } = useDetail<Department>();

function confirmDelete(): void {
  const node = pendingDelete.value;
  if (!node) return;
  if (!node.parentId || hasChildren(node.id)) {
    message.warning("该部门仍有下级，暂不可删除");
    pendingDelete.value = null;
    return;
  }
  departments.value = departments.value.filter((item) => item.id !== node.id);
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

    <FormDialog
      v-model:open="formOpen"
      :title="editingId ? '编辑部门' : '新增部门'"
      subtitle="填写部门基础信息与归属关系"
      :submit-label="editingId ? '保存' : '创建'"
      :state="draft"
      :validate="validateDraft"
      :validate-on="['blur']"
      :columns="2"
      :on-submit="handleSubmit"
    >
      <FormItem name="name" label="部门名称" required>
        <UInput v-model="draft.name" placeholder="如：平台研发中心" size="sm" class="w-full" />
      </FormItem>
      <FormItem name="code" label="部门编号">
        <UInput v-model="draft.code" placeholder="留空自动生成" size="sm" class="w-full" />
      </FormItem>
      <FormItem name="leader" label="负责人" required>
        <UInput v-model="draft.leader" placeholder="如：王强" size="sm" class="w-full" />
      </FormItem>
      <FormItem name="members" label="人数">
        <UInputNumber
          v-model="draft.members"
          :min="0"
          :increment="false"
          :decrement="false"
          size="sm"
          class="w-full"
        />
      </FormItem>
      <FormItem name="parentId" label="上级部门">
        <USelect v-model="draft.parentId" :items="parentOptions" size="sm" class="w-full" />
      </FormItem>
      <FormItem name="description" label="职责描述" span="full">
        <UInput
          v-model="draft.description"
          placeholder="简要说明该部门的职责"
          size="sm"
          class="w-full"
        />
      </FormItem>
    </FormDialog>

    <ConfirmDialog
      v-model:open="deleteOpen"
      danger
      title="删除部门"
      :subtitle="pendingDelete ? parentLabel(pendingDelete) : undefined"
      :description="`确定删除「${pendingDelete?.name ?? ''}」吗？该操作不可撤销。`"
      confirm-label="删除"
      @confirm="confirmDelete"
    />
  </PageShell>
</template>
