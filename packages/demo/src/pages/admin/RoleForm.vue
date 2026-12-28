<script setup lang="ts">
/** 角色新增 / 编辑 —— 独立路由页面，权限矩阵在列表页统一配置。 */
import { computed, reactive } from "vue";
import { useRoute, useRouter } from "vue-router";
import { hueFromString, useTagTag } from "@tagjs/core";
import { EmptyState, Form, FormItem, PageShell } from "@tagjs/ui";
import FormSurface from "../../components/FormSurface.vue";
import PreviewCard from "../../components/PreviewCard.vue";
import { useAdminStore } from "../../stores/admin";

const message = useTagTag().messages;

const route = useRoute();
const router = useRouter();
const admin = useAdminStore();

const roleKey = computed(() => {
  const raw = route.params.key;
  return Array.isArray(raw) ? raw[0] : (raw ?? "");
});
const editing = computed(() => Boolean(roleKey.value));
const current = computed(() => admin.findRole(roleKey.value));
const editable = computed(() => !editing.value || (current.value && !current.value.builtin));

const draft = reactive({
  name: current.value?.name ?? "",
  description: current.value?.description ?? "",
  template: "ops",
});

const templateOptions = computed(() =>
  admin.roles.map((role) => ({ label: role.name, value: role.key })),
);
const templateRole = computed(() => admin.findRole(draft.template));

const previewName = computed(() => draft.name.trim() || "未命名角色");
const previewDescription = computed(
  () => draft.description.trim() || "保存后可在角色列表中继续完善职责说明。",
);
const previewHue = computed(
  () => current.value?.hue ?? hueFromString(draft.name.trim() || "new-role"),
);
const previewIcon = computed(() => current.value?.icon ?? "i-lucide-shield");
const permissionCount = computed(
  () => current.value?.grants.length ?? templateRole.value?.grants.length ?? 0,
);

const steps = computed(() => [
  { label: "填写角色名称与说明", done: Boolean(draft.name.trim()) },
  {
    label: editing.value ? "在角色列表中调整权限矩阵" : "选择初始权限模板",
    done: !editing.value ? Boolean(draft.template) : true,
  },
  { label: "保存后在列表页按模块配置权限", done: false },
]);

function validate(state: Record<string, unknown>): { name: string; message: string }[] {
  const errors: { name: string; message: string }[] = [];
  const name = String(state.name ?? "").trim();
  if (!name) errors.push({ name: "name", message: "请填写角色名称" });
  else if (admin.hasDuplicateRoleName(name, roleKey.value || undefined)) {
    errors.push({ name: "name", message: "该角色名称已存在" });
  }
  return errors;
}

function goBack(): void {
  void router.push("/admin/roles");
}

function handleSubmit(): void {
  if (editing.value) {
    const role = admin.updateRole(roleKey.value, draft);
    if (!role) return;
    message.success("角色已更新", { description: role.name });
    void router.push({ path: "/admin/roles", query: { role: role.key } });
    return;
  }
  const role = admin.createRole(draft);
  message.success("角色已创建", { description: role.name });
  void router.push({ path: "/admin/roles", query: { role: role.key } });
}
</script>

<template>
  <PageShell
    :title="editing ? '编辑角色' : '新建角色'"
    :description="
      editing
        ? '调整角色名称与说明，权限在角色列表中按模块配置。'
        : '配置角色名称、说明与初始权限模板。'
    "
    size="sm"
    back
    @back="goBack"
  >
    <template #meta>
      <span
        class="inline-flex items-center gap-1.5 rounded-full border border-default bg-elevated/40 px-2.5 py-1 text-12 text-muted"
      >
        <span class="size-1.5 rounded-full bg-primary" aria-hidden="true" />
        {{ editing ? `正在编辑 · ${current?.name ?? "角色"}` : "自定义角色" }}
      </span>
    </template>

    <div v-if="editable" class="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]">
      <FormSurface
        eyebrow="角色配置"
        :title="editing ? '编辑角色信息' : '创建新角色'"
        :description="
          editing
            ? '角色名称需保持唯一，修改后立即对已分配成员生效。'
            : '名称与权限模板是基础，详细权限可在创建后继续勾选。'
        "
        icon="i-lucide-shield"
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
          :submit-label="editing ? '保存修改' : '创建角色'"
          :cancel-label="editing ? '取消' : '返回列表'"
          @submit="handleSubmit"
          @cancel="goBack"
        >
          <FormItem name="name" label="角色名称" required description="用于成员角色展示与权限识别">
            <UInput v-model="draft.name" placeholder="如：运营管理员" class="w-full" />
          </FormItem>
          <FormItem v-if="!editing" name="template" label="权限模板" description="作为初始授权范围">
            <USelect v-model="draft.template" :items="templateOptions" class="w-full" />
          </FormItem>
          <FormItem
            name="description"
            label="角色描述"
            description="说明职责范围，帮助管理员合理分配"
            span="full"
          >
            <UTextarea
              v-model="draft.description"
              :rows="3"
              placeholder="简要说明该角色的职责范围"
              class="w-full"
            />
          </FormItem>
        </Form>
      </FormSurface>

      <aside class="space-y-5 xl:sticky xl:top-5">
        <PreviewCard>
          <div class="flex flex-col items-center text-center">
            <span
              class="accent-tile grid size-16 place-items-center rounded-2xl"
              :style="{ '--accent-h': previewHue }"
            >
              <UIcon :name="previewIcon" class="size-7" />
            </span>
            <p class="mt-3 max-w-full truncate text-base font-semibold text-highlighted">
              {{ previewName }}
            </p>
            <p class="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">
              {{ previewDescription }}
            </p>
            <div class="mt-2.5 flex flex-wrap justify-center gap-1.5">
              <UBadge color="primary" variant="soft" size="sm">自定义角色</UBadge>
              <UBadge v-if="!editing && templateRole" color="neutral" variant="soft" size="sm">
                模板 · {{ templateRole.name }}
              </UBadge>
            </div>
          </div>

          <dl class="mt-4 grid grid-cols-2 gap-2 border-t border-default/70 pt-4 text-center">
            <div class="rounded-xl bg-elevated/40 px-2 py-2.5">
              <dt class="text-12 text-muted">成员数</dt>
              <dd class="mt-0.5 text-lg font-semibold tabular-nums text-highlighted">
                {{ current?.members ?? 0 }}
              </dd>
            </div>
            <div class="rounded-xl bg-elevated/40 px-2 py-2.5">
              <dt class="text-12 text-muted">初始权限</dt>
              <dd class="mt-0.5 text-lg font-semibold tabular-nums text-primary">
                {{ permissionCount }}
              </dd>
            </div>
          </dl>
        </PreviewCard>

        <section class="rounded-2xl border border-default bg-elevated/20 p-4">
          <p class="flex items-center gap-1.5 text-xs font-medium text-highlighted">
            <UIcon name="i-lucide-route" class="size-4 text-primary" />
            {{ editing ? "权限调整方式" : "后续步骤" }}
          </p>
          <ol class="mt-3 space-y-2.5">
            <li
              v-for="(step, index) in steps"
              :key="step.label"
              class="flex items-start gap-2.5 text-xs leading-relaxed"
              :class="step.done ? 'text-default' : 'text-dimmed'"
            >
              <span
                class="mt-0.5 grid size-4.5 shrink-0 place-items-center rounded-full text-11 font-semibold tabular-nums"
                :class="step.done ? 'bg-primary/10 text-primary' : 'bg-elevated text-dimmed'"
              >
                {{ index + 1 }}
              </span>
              {{ step.label }}
            </li>
          </ol>
        </section>

        <p
          class="rounded-xl border border-dashed border-default px-4 py-3 text-12 leading-relaxed text-dimmed"
        >
          内置角色拥有全部权限，不支持编辑；自定义角色可随时在列表页调整授权。
        </p>
      </aside>
    </div>

    <section v-else class="rounded-2xl border border-dashed border-default bg-elevated/20 p-6">
      <EmptyState
        :icon="current ? 'i-lucide-lock' : 'i-lucide-shield-x'"
        :title="current ? '内置角色不可编辑' : '角色不存在'"
        :description="
          current
            ? '内置角色拥有全部权限，请返回列表查看。'
            : '该角色可能已被删除，返回列表重新选择。'
        "
        action-label="返回角色列表"
        @action="goBack"
      />
    </section>
  </PageShell>
</template>
