import { computed, ref } from "vue";
import { defineStore } from "pinia";
import { createPersistedState, storageKey, useTagTag } from "@tagjs/core";
import {
  DEMO_APPS,
  DEMO_INSTANCES,
  DEMO_NOTICES,
  DEMO_PROCESSES,
  DEMO_TASKS,
  type PortalApp,
  type PortalInstance,
  type PortalNotice,
  type PortalProcess,
  type PortalTask,
  type PortalTaskResult,
} from "../data/portal";

export type {
  PortalApp,
  PortalInstance,
  PortalNotice,
  PortalProcess,
  PortalTask,
  PortalTaskResult,
} from "../data/portal";

/** 实例分类：全部 / 进行中 / 已结束 / 已挂起。 */
export type PortalInstanceTab = "all" | "running" | "ended" | "suspended";

/** 实例状态的展示文案与色调，页面与列表组件共用同一份映射。 */
export function portalInstanceStatus(item: PortalInstance): {
  label: string;
  tone: "run" | "ended" | "warn";
} {
  if (item.suspended) return { label: "已挂起", tone: "warn" };
  if (item.ended) return { label: "已结束", tone: "ended" };
  return { label: "进行中", tone: "run" };
}

/** 实例是否属于某个分类页签。 */
export function matchesInstanceTab(item: PortalInstance, tab: PortalInstanceTab): boolean {
  if (tab === "all") return true;
  if (tab === "suspended") return item.suspended;
  if (tab === "ended") return item.ended && !item.suspended;
  return !item.ended && !item.suspended;
}

/** 待办优先级的展示文案与色调。 */
export function portalTaskPriority(task: PortalTask): {
  label: string;
  tone: "warn" | "idle";
} {
  return task.priority === "urgent"
    ? { label: "紧急", tone: "warn" }
    : { label: "普通", tone: "idle" };
}

/**
 * 门户数据 Store（演示实现）。
 *
 * <p>接入后端时把 DEMO_* 换成 `/portal/bootstrap` 与各列表接口即可，
 * 页面只依赖这里的 summary / 列表与 ensureLoaded。
 */
export const usePortalStore = defineStore("tagtag-admin-portal", () => {
  const ctx = useTagTag();

  const tasks = ref<PortalTask[]>([...DEMO_TASKS]);
  const taskResults = ref<PortalTaskResult[]>([]);
  const instances = ref<PortalInstance[]>([...DEMO_INSTANCES]);
  const apps = ref<PortalApp[]>([...DEMO_APPS]);
  const notices = ref<PortalNotice[]>([...DEMO_NOTICES]);
  const processes = ref<PortalProcess[]>([...DEMO_PROCESSES]);
  const loading = ref(false);
  const loaded = ref(true);

  const favoritesPersisted = createPersistedState<string[]>({
    key: () => storageKey(ctx.config.storagePrefix, "portal-favorites"),
    defaultValue: () => [],
    parse: (raw, fallback) => {
      try {
        const parsed: unknown = JSON.parse(raw);
        return Array.isArray(parsed)
          ? parsed.filter((item): item is string => typeof item === "string")
          : fallback();
      } catch {
        return fallback();
      }
    },
    syncTabs: true,
  });
  const favorites = favoritesPersisted.state;

  function persistFavorites(): void {
    favoritesPersisted.persist();
  }

  function isFavorite(id: string): boolean {
    return favorites.value.includes(id);
  }

  function toggleFavorite(id: string): void {
    favorites.value = isFavorite(id)
      ? favorites.value.filter((item) => item !== id)
      : [...favorites.value, id];
    persistFavorites();
  }

  /** 收藏优先，其余保持原顺序。 */
  const sortedApps = computed(() => {
    const favSet = new Set(favorites.value);
    return [
      ...apps.value.filter((app) => favSet.has(app.id)),
      ...apps.value.filter((app) => !favSet.has(app.id)),
    ];
  });

  const readNoticesPersisted = createPersistedState<string[]>({
    key: () => storageKey(ctx.config.storagePrefix, "portal-read-notices"),
    defaultValue: () => [],
    parse: (raw, fallback) => {
      try {
        const parsed: unknown = JSON.parse(raw);
        return Array.isArray(parsed)
          ? parsed.filter((item): item is string => typeof item === "string")
          : fallback();
      } catch {
        return fallback();
      }
    },
    syncTabs: true,
  });
  const readNoticeIds = readNoticesPersisted.state;

  function persistReadNotices(): void {
    readNoticesPersisted.persist();
  }

  function isNoticeRead(id: string): boolean {
    return readNoticeIds.value.includes(id);
  }

  function markNoticeRead(id: string): void {
    if (isNoticeRead(id)) return;
    readNoticeIds.value = [...readNoticeIds.value, id];
    persistReadNotices();
  }

  function markAllNoticesRead(): void {
    readNoticeIds.value = notices.value.map((notice) => notice.id);
    persistReadNotices();
  }

  const unreadNotices = computed(
    () => notices.value.filter((notice) => !isNoticeRead(notice.id)).length,
  );

  const summary = computed(() => ({
    todo: tasks.value.length,
    urgent: tasks.value.filter((item) => item.priority === "urgent").length,
    running: instances.value.filter((item) => !item.ended && !item.suspended).length,
    suspended: instances.value.filter((item) => item.suspended).length,
    notices: notices.value.length,
    unreadNotices: unreadNotices.value,
    apps: apps.value.length,
    processCount: processes.value.length,
  }));

  /** 办理待办：通过或驳回后从队列移除，并把结果（含审批意见）记入已办列表。 */
  function resolveTask(
    id: string,
    approved: boolean,
    comment = "",
  ): PortalTaskResult | undefined {
    const task = tasks.value.find((item) => item.id === id);
    if (!task) return undefined;
    const result: PortalTaskResult = {
      ...task,
      approved,
      comment: comment.trim(),
      handledAt: Date.now(),
    };
    tasks.value = tasks.value.filter((item) => item.id !== id);
    taskResults.value = [result, ...taskResults.value];
    return result;
  }

  /** 发起流程：新建一张进行中的实例，返回所选流程。 */
  function startProcess(key: string, note = ""): PortalProcess | undefined {
    const process = processes.value.find((entry) => entry.key === key);
    if (!process) return undefined;
    const now = new Date();
    const datePart = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(
      now.getDate(),
    ).padStart(2, "0")}`;
    const suffix = String(now.getTime()).slice(-6);
    instances.value = [
      {
        id: `i-${suffix}`,
        processName: process.name,
        businessKey: `${process.key.toUpperCase()}-${datePart}-${suffix}`,
        startTime: "刚刚",
        ended: false,
        suspended: false,
        note: note.trim(),
      },
      ...instances.value,
    ];
    return process;
  }

  async function refresh(): Promise<void> {
    loading.value = true;
    await Promise.resolve();
    loading.value = false;
    loaded.value = true;
  }

  async function ensureLoaded(): Promise<void> {
    if (loaded.value) return;
    await refresh();
  }

  return {
    tasks,
    taskResults,
    instances,
    apps,
    notices,
    processes,
    favorites,
    readNoticeIds,
    unreadNotices,
    loading,
    loaded,
    summary,
    sortedApps,
    isFavorite,
    toggleFavorite,
    isNoticeRead,
    markNoticeRead,
    markAllNoticesRead,
    resolveTask,
    startProcess,
    refresh,
    ensureLoaded,
  };
});
