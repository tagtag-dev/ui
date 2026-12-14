import { computed, watchEffect, type Directive, type Plugin } from "vue";
import { useAuthStore } from "./auth";

/** 权限判定模式：`any` 命中其一即可，`all` 必须全部命中。 */
export type AccessMode = "any" | "all";

/** 单个或一组权限码 / 角色名。 */
export type AccessCodes = string | readonly string[];

/** 对象形式的访问规则：权限与角色同时存在时取交集。 */
export interface AccessRule {
  permission?: AccessCodes;
  role?: AccessCodes;
  mode?: AccessMode;
}

/** 指令 / `<Can>` / `can()` 接受的统一入参。 */
export type AccessBinding = string | readonly string[] | AccessRule;

/** 判定所需的最小鉴权能力，便于在测试中注入替身。 */
export interface AccessChecker {
  hasPermission: (code: string) => boolean;
  hasRole: (role: string) => boolean;
}

function codesOf(value?: AccessCodes): string[] {
  if (!value) return [];
  return typeof value === "string" ? [value] : [...value];
}

function checkList(codes: string[], mode: AccessMode, check: (code: string) => boolean): boolean {
  if (codes.length === 0) return true;
  return mode === "all" ? codes.every((code) => check(code)) : codes.some((code) => check(code));
}

/**
 * 纯函数权限判定：不依赖 Pinia / DOM，方便单测与在任意环境复用。
 *
 * <p>字符串按权限码处理；数组默认「任一命中」。对象形式可同时约束权限与角色，
 * 两部分都满足才通过；`mode` 只作用于各自的列表。
 */
export function matchAccess(
  checker: AccessChecker,
  rule: AccessBinding | null | undefined,
  mode: AccessMode = "any",
): boolean {
  if (rule === null || rule === undefined) return true;
  if (typeof rule === "string") return checker.hasPermission(rule);
  if (Array.isArray(rule)) {
    return checkList([...rule], mode, (code) => checker.hasPermission(code));
  }
  const objectRule = rule as AccessRule;
  const resolvedMode = objectRule.mode ?? mode;
  const permissionOk = checkList(codesOf(objectRule.permission), resolvedMode, (code) =>
    checker.hasPermission(code),
  );
  const roleOk = checkList(codesOf(objectRule.role), resolvedMode, (role) => checker.hasRole(role));
  return permissionOk && roleOk;
}

/** 在组件内使用：`const { can } = usePermission()`。 */
export function usePermission() {
  const auth = useAuthStore();
  return {
    can: (rule: AccessBinding, mode: AccessMode = "any") => matchAccess(auth, rule, mode),
    canAccessAdmin: computed(() => auth.canAccessAdmin),
    roles: computed(() => auth.roles),
    permissions: computed(() => auth.permissions),
  };
}

function resolveMode(rule: AccessBinding | undefined, arg: string | undefined): AccessMode {
  if (arg === "all" || arg === "any") return arg;
  if (rule && typeof rule === "object" && !Array.isArray(rule)) {
    return (rule as AccessRule).mode ?? "any";
  }
  return "any";
}

function applyDisplay(el: HTMLElement, allowed: boolean): void {
  if (el.dataset.permissionDisplay === undefined) {
    el.dataset.permissionDisplay = el.style.display;
  }
  el.style.display = allowed ? (el.dataset.permissionDisplay ?? "") : "none";
}

interface DirectiveState {
  rule: AccessBinding | undefined;
  arg: string | undefined;
}

const states = new WeakMap<HTMLElement, DirectiveState>();
const stops = new WeakMap<HTMLElement, () => void>();

/**
 * `v-permission`：无权限时以 `display:none` 隐藏元素（保留占位能力与后续恢复）。
 *
 * <p>权限码 / 角色来自 Pinia 鉴权 Store，指令内部用 `watchEffect` 订阅其变化，
 * 登录、登出或权限刷新后会自动重新判定，不依赖组件恰好重渲染。
 *
 * <pre>
 * v-permission="'user:create'"
 * v-permission="['user:create', 'user:update']"        // 任一
 * v-permission:all="['user:create', 'user:update']"     // 全部
 * v-permission="{ role: 'ADMIN' }"
 * </pre>
 */
export const vPermission: Directive<HTMLElement, AccessBinding> = {
  mounted(el, binding) {
    const state: DirectiveState = { rule: binding.value, arg: binding.arg };
    states.set(el, state);
    const stop = watchEffect(() => {
      const auth = useAuthStore();
      applyDisplay(el, matchAccess(auth, state.rule, resolveMode(state.rule, state.arg)));
    });
    stops.set(el, stop);
  },
  updated(el, binding) {
    const state = states.get(el);
    if (!state) return;
    state.rule = binding.value;
    state.arg = binding.arg;
    const auth = useAuthStore();
    applyDisplay(el, matchAccess(auth, state.rule, resolveMode(state.rule, state.arg)));
  },
  unmounted(el) {
    stops.get(el)?.();
    stops.delete(el);
    states.delete(el);
  },
};

/** 一次性注册指令：`app.use(permissionPlugin)`。 */
export const permissionPlugin: Plugin = {
  install(app) {
    app.directive("permission", vPermission);
  },
};
