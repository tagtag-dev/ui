<script setup lang="ts">
/** 菜单新增 / 编辑 —— 独立路由页面，目录与菜单共用一份表单。 */
import { computed, reactive } from "vue";
import { useRoute, useRouter } from "vue-router";
import {
  hueFromString,
  useTagTag,
  useMenuStore,
  type MenuNode,
  type MenuNodeType,
} from "@tagjs/core";
import { EmptyState, Form, FormItem, PageShell } from "@tagjs/ui";
import FormSurface from "../../components/FormSurface.vue";
import IconPicker from "../../components/IconPicker.vue";
import PreviewCard from "../../components/PreviewCard.vue";

const message = useTagTag().messages;

const menu = useMenuStore();
const route = useRoute();
const router = useRouter();

const menuId = computed(() => {
  const raw = route.params.id;
  return Array.isArray(raw) ? raw[0] : (raw ?? "");
});
const editing = computed(() => Boolean(menuId.value));

function locate(
  nodes: MenuNode[],
  id: string,
  parent?: MenuNode,
): { node: MenuNode; parent?: MenuNode } | undefined {
  for (const node of nodes) {
    if (node.id === id) return { node, parent };
    if (node.children?.length) {
      const hit = locate(node.children, id, node);
      if (hit) return hit;
    }
  }
  return undefined;
}

const hit = computed(() => locate(menu.adminTree, menuId.value));
const current = computed(() => hit.value?.node);

const queryType = route.query.type === "DIRECTORY" ? "DIRECTORY" : "MENU";
const queryParent = typeof route.query.parent === "string" ? route.query.parent : "";

const draft = reactive<{
  type: MenuNodeType;
  title: string;
  icon: string;
  path: string;
  permission: string;
  description: string;
  parentId: string;
  keepAlive: boolean;
}>({
  type: current.value?.type ?? queryType,
  title: current.value?.title ?? "",
  icon: current.value?.icon ?? "",
  path: current.value?.path ?? "",
  permission: current.value?.permission ?? "",
  description: current.value?.description ?? "",
  parentId: current.value ? (hit.value?.parent?.id ?? "") : queryParent,
  keepAlive: current.value?.keepAlive ?? true,
});

function iconName(icon?: string | null, fallback = "i-lucide-circle"): string {
  if (!icon) return fallback;
  return icon.startsWith("i-") ? icon : `i-lucide-${icon}`;
}

const draftIcon = computed(() => iconName(draft.icon));
const previewHue = computed(() =>
  hueFromString(draft.path.trim() || draft.title.trim() || "new-menu"),
);
const previewTitle = computed(
  () => draft.title.trim() || (draft.type === "DIRECTORY" ? "未命名目录" : "未命名菜单"),
);
const previewPath = computed(() =>
  draft.type === "MENU" ? draft.path.trim() || "/admin/xxx" : "目录不配置路由地址",
);
const previewPermission = computed(() => draft.permission.trim() || "未设置权限标识");
const previewDescription = computed(
  () => draft.description.trim() || "暂无说明，保存后可在菜单管理中继续维护。",
);
const previewKeepAlive = computed(() => {
  if (draft.type === "DIRECTORY") return "不适用";
  return draft.keepAlive ? "开启" : "关闭";
});
const previewParent = computed(() => {
  if (editing.value) return hit.value?.parent?.title ?? "顶级（与目录平级）";
  if (!draft.parentId) return "顶级（与目录平级）";
  return locate(menu.adminTree, draft.parentId)?.node.title ?? "顶级（与目录平级）";
});

const parentOptions = computed(() => {
  const options: { label: string; value: string }[] = [{ label: "顶级（与目录平级）", value: "" }];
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

function validate(state: Record<string, unknown>): { name: string; message: string }[] {
  const errors: { name: string; message: string }[] = [];
  const title = String(state.title ?? "").trim();
  if (!title) errors.push({ name: "title", message: "请填写菜单名称" });

  if (state.type === "MENU") {
    const path = String(state.path ?? "").trim();
    if (!path) errors.push({ name: "path", message: "请填写路由地址" });
    else if (!path.startsWith("/")) errors.push({ name: "path", message: "路由需以 / 开头" });
    else {
      const duplicated = listMenuPaths(menu.adminTree).some(
        (item) => item.id !== menuId.value && item.path === path,
      );
      if (duplicated) errors.push({ name: "path", message: "该路由已被其他菜单占用" });
    }
  }
  return errors;
}

function goBack(): void {
  void router.push("/admin/menus");
}

function handleSubmit(): void {
  const d = draft;
  const title = d.title.trim();
  const icon = d.icon.trim() || null;
  const permission = d.permission.trim() || null;
  const description = d.description.trim() || null;
  const path = d.type === "MENU" ? d.path.trim() || null : null;
  const keepAlive = d.type === "MENU" ? d.keepAlive : undefined;

  if (editing.value) {
    const target = current.value;
    if (!target) return;
    Object.assign(target, { title, icon, path, permission, description, keepAlive });
    message.success("菜单已更新", { description: title });
    void router.push({ path: "/admin/menus", query: { selected: target.id } });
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
    keepAlive,
    children: d.type === "DIRECTORY" ? [] : undefined,
  };

  if (!d.parentId) {
    menu.adminTree.push(node);
  } else {
    const parent = locate(menu.adminTree, d.parentId)?.node;
    if (!parent || parent.type !== "DIRECTORY") {
      menu.adminTree.push(node);
    } else {
      parent.children ??= [];
      parent.children.push(node);
    }
  }

  message.success(d.type === "DIRECTORY" ? "目录已创建" : "菜单已创建", { description: title });
  void router.push({ path: "/admin/menus", query: { selected: node.id } });
}
</script>

<template>
  <PageShell
    :title="editing ? '编辑菜单' : draft.type === 'DIRECTORY' ? '新增目录' : '新增菜单'"
    description="目录用于分组，菜单对应具体页面。"
    size="sm"
    back
    @back="goBack"
  >
    <template #meta>
      <span
        class="inline-flex items-center gap-1.5 rounded-full border border-default bg-elevated/40 px-2.5 py-1 text-11 text-muted"
      >
        <span class="size-1.5 rounded-full bg-primary" aria-hidden="true" />
        {{ editing ? `正在编辑 · ${current?.title ?? "节点"}` : "导航节点" }}
      </span>
    </template>

    <div
      v-if="!editing || current"
      class="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]"
    >
      <FormSurface
        eyebrow="菜单配置"
        :title="
          editing ? '编辑节点信息' : draft.type === 'DIRECTORY' ? '创建目录节点' : '创建菜单节点'
        "
        :description="
          draft.type === 'DIRECTORY'
            ? '目录负责分组与折叠，不配置路由地址与权限标识。'
            : '菜单指向具体页面，路由地址需全局唯一且以 / 开头。'
        "
        :icon="draftIcon"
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
          :submit-label="editing ? '保存修改' : '创建节点'"
          :cancel-label="editing ? '取消' : '返回列表'"
          @submit="handleSubmit"
          @cancel="goBack"
        >
          <FormItem name="type" label="节点类型" description="编辑时不可切换类型">
            <USelect
              v-model="draft.type"
              :items="[
                { label: '目录', value: 'DIRECTORY' },
                { label: '菜单', value: 'MENU' },
              ]"
              :disabled="editing"
              class="w-full"
            />
          </FormItem>
          <FormItem name="title" label="名称" required description="显示在侧栏或顶部导航中">
            <UInput v-model="draft.title" placeholder="如：数据看板" class="w-full" />
          </FormItem>
          <FormItem
            name="icon"
            label="图标"
            description="从图标库中选择，或输入自定义 i-lucide-* 图标名"
            span="full"
          >
            <IconPicker v-model="draft.icon" />
          </FormItem>
          <FormItem
            v-if="draft.type === 'MENU'"
            name="path"
            label="路由地址"
            required
            description="需以 / 开头且不可与其他菜单重复"
          >
            <UInput v-model="draft.path" placeholder="/admin/xxx" class="w-full" />
          </FormItem>
          <FormItem name="permission" label="权限标识" description="控制菜单的可见范围">
            <UInput v-model="draft.permission" placeholder="如：user:view" class="w-full" />
          </FormItem>
          <FormItem
            v-if="draft.type === 'MENU'"
            name="keepAlive"
            label="页面缓存"
            description="开启后切换标签再返回，保留筛选、滚动等页面状态"
            span="full"
          >
            <div class="flex items-center gap-2">
              <USwitch v-model="draft.keepAlive" aria-label="开启页面缓存" />
              <span class="text-xs text-muted">{{ draft.keepAlive ? "已开启" : "已关闭" }}</span>
            </div>
          </FormItem>
          <FormItem
            v-if="!editing"
            name="parentId"
            label="所属目录"
            description="仅目录可作为父级"
            span="full"
          >
            <USelect v-model="draft.parentId" :items="parentOptions" class="w-full" />
          </FormItem>
          <FormItem name="description" label="说明" span="full">
            <UTextarea
              v-model="draft.description"
              :rows="3"
              placeholder="一句话描述该节点"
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
              <UIcon :name="draftIcon" class="size-6" />
            </span>
            <div class="min-w-0 flex-1">
              <p class="truncate text-base font-semibold text-highlighted">{{ previewTitle }}</p>
              <p class="mt-0.5 truncate font-mono text-11 text-muted">{{ previewPath }}</p>
              <div class="mt-2 flex flex-wrap gap-1.5">
                <UBadge color="primary" variant="soft" size="sm">
                  {{ draft.type === "DIRECTORY" ? "目录" : "菜单" }}
                </UBadge>
                <UBadge color="neutral" variant="soft" size="sm">
                  {{ previewParent }}
                </UBadge>
              </div>
            </div>
          </div>

          <div class="mt-4 rounded-xl border border-default/60 bg-elevated/30 p-2">
            <p class="px-1.5 pb-1.5 text-11 text-dimmed">导航项预览</p>
            <div
              class="flex items-center gap-2.5 rounded-lg bg-primary/10 px-2.5 py-2 text-primary"
            >
              <UIcon :name="draftIcon" class="size-4 shrink-0" />
              <span class="min-w-0 flex-1 truncate text-xs font-medium">{{ previewTitle }}</span>
              <UIcon
                v-if="draft.type === 'MENU'"
                name="i-lucide-chevron-right"
                class="size-3.5 opacity-60"
              />
            </div>
          </div>

          <dl class="mt-4 space-y-2.5 border-t border-default/70 pt-4 text-xs">
            <div class="flex items-center justify-between gap-3">
              <dt class="text-muted">权限标识</dt>
              <dd class="truncate font-mono text-11 text-default">{{ previewPermission }}</dd>
            </div>
            <div class="flex items-center justify-between gap-3">
              <dt class="text-muted">页面缓存</dt>
              <dd class="text-11 text-default">{{ previewKeepAlive }}</dd>
            </div>
            <div class="flex items-start justify-between gap-3">
              <dt class="shrink-0 text-muted">说明</dt>
              <dd class="line-clamp-2 text-right text-11 leading-relaxed text-default">
                {{ previewDescription }}
              </dd>
            </div>
          </dl>
        </PreviewCard>

        <section class="rounded-2xl border border-default bg-elevated/20 p-4">
          <p class="flex items-center gap-1.5 text-xs font-medium text-highlighted">
            <UIcon name="i-lucide-lightbulb" class="size-4 text-primary" />
            填写要点
          </p>
          <ul class="mt-3 space-y-2 text-xs leading-relaxed text-muted">
            <li class="flex gap-2">
              <span class="mt-1.5 size-1 shrink-0 rounded-full bg-primary" aria-hidden="true" />
              目录只做分组，可嵌套其他目录与菜单。
            </li>
            <li class="flex gap-2">
              <span class="mt-1.5 size-1 shrink-0 rounded-full bg-primary" aria-hidden="true" />
              菜单路由全局唯一，权限标识与后端权限点对应。
            </li>
            <li class="flex gap-2">
              <span class="mt-1.5 size-1 shrink-0 rounded-full bg-primary" aria-hidden="true" />
              图标使用 Lucide 名称，可在菜单管理中随时调整。
            </li>
            <li class="flex gap-2">
              <span class="mt-1.5 size-1 shrink-0 rounded-full bg-primary" aria-hidden="true" />
              页面缓存仅对菜单项生效，开启后切换标签再返回保留页面状态。
            </li>
          </ul>
        </section>
      </aside>
    </div>

    <section v-else class="rounded-2xl border border-dashed border-default bg-elevated/20 p-6">
      <EmptyState
        icon="i-lucide-list-tree"
        title="菜单不存在"
        description="该节点可能已被删除，返回菜单管理重新选择"
        action-label="返回菜单管理"
        @action="goBack"
      />
    </section>
  </PageShell>
</template>
