<script setup lang="ts">
/** 部门新增 / 编辑 —— 独立路由页面，支持指定上级部门。 */
import { computed, reactive } from "vue";
import { useRoute, useRouter } from "vue-router";
import { hueFromString, useTagTag } from "@tagjs/core";
import { EmptyState, Form, FormItem, PageShell, TreeSelect } from "@tagjs/ui";
import type { TreeNode } from "@tagjs/ui";
import FormSurface from "../../components/FormSurface.vue";
import PreviewCard from "../../components/PreviewCard.vue";
import { ROOT_PARENT, useAdminStore } from "../../stores/admin";

const message = useTagTag().messages;

const route = useRoute();
const router = useRouter();
const admin = useAdminStore();

const departmentId = computed(() => {
  const raw = route.params.id;
  return Array.isArray(raw) ? raw[0] : (raw ?? "");
});
const editing = computed(() => Boolean(departmentId.value));
const current = computed(() => admin.findDepartment(departmentId.value));

const parentFromQuery = typeof route.query.parent === "string" ? route.query.parent : "";

const draft = reactive({
  name: current.value?.name ?? "",
  code: current.value?.code ?? "",
  leader: current.value?.leader ?? "",
  members: current.value?.members ?? 0,
  description: current.value?.description ?? "",
  // 顶级部门的 parentId 是空字符串，需回退到「顶级部门」哨兵值。
  parentId: current.value?.parentId || parentFromQuery || ROOT_PARENT,
});

const parentTree = computed<TreeNode[]>(() => {
  const excluded = editing.value
    ? admin.descendantDepartmentIds(departmentId.value)
    : new Set<string>();
  const nodes = new Map<string, TreeNode>();
  for (const item of admin.departments) {
    if (excluded.has(item.id)) continue;
    nodes.set(item.id, { label: item.name, value: item.id });
  }
  const roots: TreeNode[] = [{ label: "顶级部门", value: ROOT_PARENT, icon: "i-lucide-building" }];
  for (const item of admin.departments) {
    if (excluded.has(item.id)) continue;
    const node = nodes.get(item.id);
    if (!node) continue;
    const parent = item.parentId ? nodes.get(item.parentId) : undefined;
    if (parent) (parent.children ??= []).push(node);
    else roots.push(node);
  }
  return roots;
});

const previewName = computed(() => draft.name.trim() || "未命名部门");
const previewHue = computed(() =>
  hueFromString(draft.code.trim() || draft.name.trim() || "new-department"),
);
const previewCode = computed(() => draft.code.trim() || "保存后自动生成");
const previewLeader = computed(() => draft.leader.trim() || "未填写负责人");
const previewMembers = computed(() => Math.max(0, Number(draft.members ?? 0)));

const parentChain = computed(() => {
  const chain: string[] = [];
  let id = draft.parentId;
  let guard = 0;
  while (id && id !== ROOT_PARENT && guard < 20) {
    const node = admin.findDepartment(id);
    if (!node) break;
    chain.unshift(node.name);
    id = node.parentId;
    guard += 1;
  }
  return chain;
});

const parentLabel = computed(() =>
  draft.parentId === ROOT_PARENT || !draft.parentId
    ? "顶级部门"
    : (admin.findDepartment(draft.parentId)?.name ?? "顶级部门"),
);

function validate(state: Record<string, unknown>): { name: string; message: string }[] {
  const errors: { name: string; message: string }[] = [];
  if (!String(state.name ?? "").trim()) errors.push({ name: "name", message: "请填写部门名称" });
  if (!String(state.leader ?? "").trim())
    errors.push({ name: "leader", message: "请填写部门负责人" });
  const members = Number(state.members ?? 0);
  if (!Number.isFinite(members) || members < 0)
    errors.push({ name: "members", message: "人数需为不小于 0 的数字" });
  return errors;
}

function goBack(): void {
  void router.push("/admin/departments");
}

function handleSubmit(): void {
  if (editing.value) {
    const node = admin.updateDepartment(departmentId.value, draft);
    if (!node) return;
    message.success("部门已更新", { description: node.name });
    void router.push({ path: "/admin/departments", query: { selected: node.id } });
    return;
  }
  const node = admin.createDepartment(draft);
  message.success("部门已创建", { description: node.name });
  void router.push({ path: "/admin/departments", query: { selected: node.id } });
}
</script>

<template>
  <PageShell
    :title="editing ? '编辑部门' : '新增部门'"
    :description="editing ? '调整部门信息、负责人与归属关系。' : '填写部门基础信息与归属关系。'"
    size="sm"
    back
    @back="goBack"
  >
    <template #meta>
      <span
        class="inline-flex items-center gap-1.5 rounded-full border border-default bg-elevated/40 px-2.5 py-1 text-11 text-muted"
      >
        <span class="size-1.5 rounded-full bg-primary" aria-hidden="true" />
        {{ editing ? `正在编辑 · ${current?.name ?? "部门"}` : "组织架构节点" }}
      </span>
    </template>

    <div
      v-if="!editing || current"
      class="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]"
    >
      <FormSurface
        eyebrow="组织架构"
        :title="editing ? '编辑部门信息' : '创建新部门'"
        :description="
          editing
            ? '修改名称、负责人、人数与上级归属，组织树会同步更新。'
            : '补充部门基础信息，并选择它在组织树中的上级位置。'
        "
        icon="i-lucide-building-2"
        :hue="previewHue"
      >
        <template #extra>
          <UBadge :color="editing ? 'primary' : 'success'" variant="soft" size="sm">
            {{ editing ? "编辑中" : "新建" }}
          </UBadge>
        </template>

        <Form
          :state="draft"
          :validate="validate"
          :validate-on="['blur']"
          :columns="2"
          :submit-label="editing ? '保存修改' : '创建部门'"
          :cancel-label="editing ? '取消' : '返回列表'"
          @submit="handleSubmit"
          @cancel="goBack"
        >
          <FormItem name="name" label="部门名称" required description="显示在组织树与成员归属中">
            <UInput v-model="draft.name" placeholder="如：平台研发中心" class="w-full" />
          </FormItem>
          <FormItem name="code" label="部门编号" description="留空将按规则自动生成">
            <UInput v-model="draft.code" placeholder="如：D-100" class="w-full" />
          </FormItem>
          <FormItem name="leader" label="负责人" required description="负责部门日常审批与成员管理">
            <UInput v-model="draft.leader" placeholder="如：王强" class="w-full" />
          </FormItem>
          <FormItem name="members" label="人数" description="仅用于组织概览统计">
            <UInputNumber
              v-model="draft.members"
              :min="0"
              :increment="false"
              :decrement="false"
              class="w-full"
            />
          </FormItem>
          <FormItem
            name="parentId"
            label="上级部门"
            description="决定部门在组织树中的层级位置"
            span="full"
          >
            <TreeSelect
              v-model="draft.parentId"
              :items="parentTree"
              placeholder="选择上级部门"
              class="w-full"
            />
          </FormItem>
          <FormItem name="description" label="职责描述" span="full">
            <UTextarea
              v-model="draft.description"
              :rows="3"
              placeholder="简要说明该部门的职责"
              class="w-full"
            />
          </FormItem>
        </Form>
      </FormSurface>

      <aside class="space-y-5 xl:sticky xl:top-5">
        <PreviewCard>
          <div class="flex items-start gap-3">
            <span
              class="accent-tile grid size-14 shrink-0 place-items-center rounded-2xl"
              :style="{ '--accent-h': previewHue }"
            >
              <UIcon name="i-lucide-building-2" class="size-6" />
            </span>
            <div class="min-w-0 flex-1">
              <p class="truncate text-base font-semibold text-highlighted">{{ previewName }}</p>
              <p class="mt-0.5 truncate font-mono text-11 text-muted">{{ previewCode }}</p>
              <div class="mt-2 flex flex-wrap gap-1.5">
                <UBadge color="primary" variant="soft" size="sm">
                  {{ parentChain.length ? "下级部门" : "顶级部门" }}
                </UBadge>
                <UBadge color="neutral" variant="soft" size="sm">
                  负责人 · {{ previewLeader }}
                </UBadge>
              </div>
            </div>
          </div>

          <div class="mt-4 grid grid-cols-2 gap-2 border-t border-default/70 pt-4 text-center">
            <div class="rounded-xl bg-elevated/40 px-2 py-2.5">
              <p class="text-11 text-muted">部门人数</p>
              <p class="mt-0.5 text-lg font-semibold tabular-nums text-highlighted">
                {{ previewMembers }}
              </p>
            </div>
            <div class="rounded-xl bg-elevated/40 px-2 py-2.5">
              <p class="text-11 text-muted">直属上级</p>
              <p class="mt-1 truncate text-xs font-medium text-highlighted">
                {{ parentLabel }}
              </p>
            </div>
          </div>

          <div class="mt-4 rounded-xl border border-default/60 bg-elevated/30 p-3">
            <p class="flex items-center gap-1.5 text-11 text-dimmed">
              <UIcon name="i-lucide-network" class="size-3.5" />
              组织位置
            </p>
            <div class="mt-2 flex flex-wrap items-center gap-1.5">
              <template v-for="(name, index) in parentChain" :key="`${name}-${index}`">
                <span
                  class="rounded-md border border-default bg-default px-1.5 py-0.5 text-11 text-muted"
                >
                  {{ name }}
                </span>
                <UIcon name="i-lucide-chevron-right" class="size-3 text-dimmed" />
              </template>
              <span class="rounded-md bg-primary/10 px-1.5 py-0.5 text-11 font-medium text-primary">
                {{ previewName }}
              </span>
            </div>
          </div>
        </PreviewCard>

        <section class="rounded-2xl border border-default bg-elevated/20 p-4">
          <p class="flex items-center gap-1.5 text-xs font-medium text-highlighted">
            <UIcon name="i-lucide-info" class="size-4 text-primary" />
            组织调整提示
          </p>
          <ul class="mt-3 space-y-2 text-xs leading-relaxed text-muted">
            <li class="flex gap-2">
              <span class="mt-1.5 size-1 shrink-0 rounded-full bg-primary" aria-hidden="true" />
              上级部门不可选择当前部门或其下级，避免层级成环。
            </li>
            <li class="flex gap-2">
              <span class="mt-1.5 size-1 shrink-0 rounded-full bg-primary" aria-hidden="true" />
              调整上级后，该部门及其下级会整体移动。
            </li>
            <li class="flex gap-2">
              <span class="mt-1.5 size-1 shrink-0 rounded-full bg-primary" aria-hidden="true" />
              删除部门前需先清空下级部门。
            </li>
          </ul>
        </section>
      </aside>
    </div>

    <section v-else class="rounded-2xl border border-dashed border-default bg-elevated/20 p-6">
      <EmptyState
        icon="i-lucide-building-x"
        title="部门不存在"
        description="该部门可能已被删除，返回列表重新选择"
        action-label="返回组织架构"
        @action="goBack"
      />
    </section>
  </PageShell>
</template>
