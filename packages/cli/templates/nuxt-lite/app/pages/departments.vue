<script setup lang="ts">
import { computed, ref } from "vue";
import { useTagTag } from "@tagjs/core";
import { ConfirmDialog, Dialog, PageShell } from "@tagjs/ui";
import { storeToRefs } from "pinia";
import type { Department } from "~/data/admin";
import { useAdminDemoStore } from "~/stores/admin";

const message = useTagTag().messages;
const { departments: rows, users } = storeToRefs(useAdminDemoStore());

definePageMeta({ layout: "admin", title: "部门管理", permission: "dept:view" });

interface TreeNode extends Department {
  children: string[];
}

interface DepartmentRow extends Department {
  depth: number;
  childCount: number;
}

const selectedId = ref("root");

const treeRows = computed<DepartmentRow[]>(() => {
  const map = new Map<string, TreeNode>();
  for (const item of rows.value) map.set(item.id, { ...item, children: [] });

  const roots: string[] = [];
  for (const node of map.values()) {
    const parent = node.parentId ? map.get(node.parentId) : undefined;
    if (parent) parent.children.push(node.id);
    else roots.push(node.id);
  }

  const output: DepartmentRow[] = [];
  const walk = (id: string, depth: number): void => {
    const node = map.get(id);
    if (!node) return;
    output.push({
      ...node,
      members: subtreeMemberCount(node.id),
      depth,
      childCount: node.children.length,
    });
    for (const child of node.children) walk(child, depth + 1);
  };
  for (const id of roots) walk(id, 0);
  return output;
});

const selected = computed(
  () => rows.value.find((item) => item.id === selectedId.value) ?? rows.value[0],
);

const parentName = computed(() => {
  if (!selected.value?.parentId) return "—";
  return rows.value.find((item) => item.id === selected.value?.parentId)?.name ?? "—";
});

const members = computed(() =>
  users.value.filter((user) => user.department === selected.value?.name),
);

/** 含所有下级部门成员的总人数；下级名称跟随 store 实时计算。 */
function subtreeMemberCount(id: string): number {
  const ids = descendants(id);
  const names = new Set(rows.value.filter((item) => ids.has(item.id)).map((item) => item.name));
  return users.value.filter((user) => names.has(user.department)).length;
}

const totalMembers = computed(() =>
  selected.value ? subtreeMemberCount(selected.value.id) : 0,
);

const dialogOpen = ref(false);
const editingId = ref<string | null>(null);
const draft = ref({
  name: "",
  code: "",
  leader: "",
  parentId: "",
  description: "",
});

const formTitle = computed(() => (editingId.value ? "编辑部门" : "新增部门"));

/** 自身与所有下级都不能作为上级，否则组织树会出现环、节点从列表消失。 */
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

// Reka SelectItem 不允许空字符串 value：用哨兵值表示顶级，读写 draft.parentId 时转换。
const ROOT_PARENT_VALUE = "__root__";

const parentOptions = computed(() => {
  const blocked = editingId.value ? descendants(editingId.value) : new Set<string>();
  return [
    { label: "顶级部门", value: ROOT_PARENT_VALUE },
    ...rows.value
      .filter((item) => !blocked.has(item.id))
      .map((item) => ({ label: item.name, value: item.id })),
  ];
});

const parentSelect = computed<string>({
  get: () => draft.value.parentId || ROOT_PARENT_VALUE,
  set: (value) => {
    draft.value.parentId = value === ROOT_PARENT_VALUE ? "" : value;
  },
});

function openCreate(parentId = selectedId.value): void {
  editingId.value = null;
  draft.value = {
    name: "",
    code: `D-${rows.value.length + 1}00`,
    leader: "",
    parentId,
    description: "",
  };
  dialogOpen.value = true;
}

function openEdit(): void {
  if (!selected.value) return;
  editingId.value = selected.value.id;
  draft.value = {
    name: selected.value.name,
    code: selected.value.code,
    leader: selected.value.leader,
    parentId: selected.value.parentId,
    description: selected.value.description,
  };
  dialogOpen.value = true;
}

function save(): void {
  const name = draft.value.name.trim();
  const code = draft.value.code.trim();
  if (!name || !code) {
    message.warning("请填写部门名称与编码");
    return;
  }
  if (draft.value.parentId && !rows.value.some((item) => item.id === draft.value.parentId)) {
    message.warning("上级部门不存在，请重新选择");
    return;
  }
  if (
    editingId.value &&
    draft.value.parentId &&
    descendants(editingId.value).has(draft.value.parentId)
  ) {
    message.warning("不能把部门挂到自己的下级");
    return;
  }
  if (
    rows.value.some((item) => item.id !== editingId.value && item.name.toLowerCase() === name.toLowerCase())
  ) {
    message.warning("部门名称已存在，请换一个名称");
    return;
  }
  if (
    rows.value.some((item) => item.id !== editingId.value && item.code.toLowerCase() === code.toLowerCase())
  ) {
    message.warning("部门编码已存在，请换一个编码");
    return;
  }
  if (editingId.value) {
    const previous = rows.value.find((item) => item.id === editingId.value);
    rows.value = rows.value.map((item) =>
      item.id === editingId.value
        ? {
            ...item,
            name,
            code,
            leader: draft.value.leader.trim(),
            parentId: draft.value.parentId,
            description: draft.value.description.trim(),
          }
        : item,
    );
    // 用户通过部门名称关联部门：部门改名时同步迁移成员，避免成员从详情里凭空消失。
    if (previous && previous.name !== name) {
      users.value = users.value.map((user) =>
        user.department === previous.name ? { ...user, department: name } : user,
      );
    }
    message.success("部门已更新", { description: name });
  } else {
    const id = `d-${Date.now()}`;
    rows.value = [
      ...rows.value,
      {
        id,
        name,
        code,
        leader: draft.value.leader.trim(),
        parentId: draft.value.parentId,
        members: 0,
        description: draft.value.description.trim(),
      },
    ];
    selectedId.value = id;
    message.success("部门已创建", { description: name });
  }
  dialogOpen.value = false;
}

const removeOpen = ref(false);

function askRemove(): void {
  if (!selected.value) return;
  if (!selected.value.parentId) {
    message.warning("顶级部门不可删除");
    return;
  }
  if (rows.value.some((item) => item.parentId === selected.value?.id)) {
    message.warning("该部门仍有下级，暂不可删除");
    return;
  }
  if (users.value.some((user) => user.department === selected.value?.name)) {
    message.warning("该部门仍有成员，请先转移成员");
    return;
  }
  removeOpen.value = true;
}

function confirmRemove(): void {
  if (!selected.value) return;
  const name = selected.value.name;
  rows.value = rows.value.filter((item) => item.id !== selectedId.value);
  selectedId.value = "root";
  message.success("部门已删除", { description: `「${name}」已移除` });
}
</script>

<template>
  <PageShell title="部门管理" description="左侧组织树定位部门，右侧查看详情并维护负责人与描述。">
    <div class="grid gap-4 lg:grid-cols-[20rem_1fr]">
      <UCard>
        <template #header>
          <div class="flex items-center justify-between gap-2">
            <p class="font-medium text-highlighted">组织架构</p>
            <UButton size="xs" icon="i-lucide-plus" label="新增" @click="openCreate()" />
          </div>
        </template>
        <ul class="space-y-1">
          <li v-for="row in treeRows" :key="row.id">
            <button
              type="button"
              class="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors hover:bg-elevated"
              :class="
                row.id === selectedId ? 'bg-elevated font-medium text-highlighted' : 'text-muted'
              "
              :style="{ paddingLeft: `${8 + row.depth * 16}px` }"
              @click="selectedId = row.id"
            >
              <UIcon
                :name="row.childCount ? 'i-lucide-folder-tree' : 'i-lucide-folder'"
                class="size-4 shrink-0"
              />
              <span class="min-w-0 flex-1 truncate">{{ row.name }}</span>
              <span class="text-xs text-dimmed">{{ row.members }}</span>
            </button>
          </li>
        </ul>
      </UCard>

      <UCard v-if="selected">
        <template #header>
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="min-w-0">
              <p class="truncate font-medium text-highlighted">{{ selected.name }}</p>
              <p class="truncate text-xs text-muted">{{ selected.code }}</p>
            </div>
            <div class="flex flex-wrap gap-1.5">
              <UButton
                size="xs"
                color="neutral"
                variant="subtle"
                icon="i-lucide-folder-plus"
                label="新增下级"
                @click="openCreate(selected.id)"
              />
              <UButton size="xs" color="neutral" variant="subtle" label="编辑" @click="openEdit" />
              <UButton
                size="xs"
                color="error"
                variant="subtle"
                icon="i-lucide-trash-2"
                label="删除"
                @click="askRemove"
              />
            </div>
          </div>
        </template>

        <dl class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <dt class="text-xs text-muted">负责人</dt>
            <dd class="mt-1 text-sm text-highlighted">{{ selected.leader || "—" }}</dd>
          </div>
          <div>
            <dt class="text-xs text-muted">上级部门</dt>
            <dd class="mt-1 text-sm text-highlighted">{{ parentName }}</dd>
          </div>
          <div>
            <dt class="text-xs text-muted">成员总数</dt>
            <dd class="mt-1 text-sm text-highlighted">{{ totalMembers }} 人</dd>
          </div>
          <div>
            <dt class="text-xs text-muted">直属成员</dt>
            <dd class="mt-1 text-sm text-highlighted">{{ members.length }} 人</dd>
          </div>
        </dl>

        <p class="mt-4 rounded-lg border border-default bg-elevated/40 p-3 text-sm text-muted">
          {{ selected.description || "暂无部门说明。" }}
        </p>

        <div class="mt-5">
          <p class="mb-2 text-sm font-medium text-highlighted">直属成员</p>
          <ul v-if="members.length" class="divide-y divide-default">
            <li
              v-for="member in members"
              :key="member.id"
              class="flex items-center justify-between gap-3 py-2.5"
            >
              <div class="flex min-w-0 items-center gap-2.5">
                <span
                  class="grid size-8 shrink-0 place-items-center rounded-full bg-elevated text-xs font-semibold text-highlighted"
                >
                  {{ member.name.slice(0, 1) }}
                </span>
                <div class="min-w-0">
                  <p class="truncate text-sm text-highlighted">{{ member.name }}</p>
                  <p class="truncate text-xs text-muted">
                    {{ member.username }} · {{ member.role }}
                  </p>
                </div>
              </div>
              <UBadge
                :color="member.status === 'active' ? 'success' : 'neutral'"
                variant="subtle"
                :label="member.status === 'active' ? '正常' : '停用'"
              />
            </li>
          </ul>
          <p v-else class="text-sm text-muted">该部门暂无直属成员。</p>
        </div>
      </UCard>
    </div>

    <Dialog
      v-model:open="dialogOpen"
      :title="formTitle"
      icon="i-lucide-network"
      :close-on-confirm="false"
      confirm-label="保存"
      @confirm="save"
    >
      <div class="grid gap-4 sm:grid-cols-2">
        <UFormField label="部门名称" name="name" required>
          <UInput v-model="draft.name" class="w-full" placeholder="前端组" />
        </UFormField>
        <UFormField label="部门编码" name="code" required>
          <UInput v-model="draft.code" class="w-full" placeholder="D-110" />
        </UFormField>
        <UFormField label="负责人" name="leader">
          <UInput v-model="draft.leader" class="w-full" placeholder="李雷" />
        </UFormField>
        <UFormField label="上级部门" name="parentId">
          <USelect v-model="parentSelect" :items="parentOptions" class="w-full" />
        </UFormField>
        <UFormField label="部门说明" name="description" class="sm:col-span-2">
          <UInput v-model="draft.description" class="w-full" placeholder="一句话描述部门职责" />
        </UFormField>
      </div>
    </Dialog>

    <ConfirmDialog
      v-model:open="removeOpen"
      danger
      title="删除部门"
      :subtitle="selected?.name ?? ''"
      description="请先移除下级部门与成员，删除后不可恢复。"
      @confirm="confirmRemove"
    />
  </PageShell>
</template>
