import { computed, ref } from "vue";
import { defineStore } from "pinia";
import {
  ADMIN_DEPARTMENTS,
  ADMIN_ROLES,
  ADMIN_USERS,
  DEPT_MEMBERS,
  type AdminRole,
  type AdminUser,
  type Department,
  type DepartmentInput,
  type DeptMember,
  type RoleInput,
  type UserInput,
} from "../data/admin";

export type { AdminRole, AdminUser, Department, DeptMember } from "../data/admin";

/** 部门表单里「顶级部门」的哨兵值，避免与真实 id 冲突。 */
export const ROOT_PARENT = "__root__";

/**
 * 后台演示数据 Store。
 *
 * <p>列表、表单与详情拆成独立路由后，页面会卸载，因此数据必须集中在这里；
 * 接入后端时把这里的本地增删改替换为接口调用即可，页面无需改动。
 */
export const useAdminStore = defineStore("tagtag-demo-admin", () => {
  const users = ref<AdminUser[]>(ADMIN_USERS.map((user) => ({ ...user })));
  const roles = ref<AdminRole[]>(
    ADMIN_ROLES.map((role) => ({ ...role, grants: [...role.grants] })),
  );
  const departments = ref<Department[]>(ADMIN_DEPARTMENTS.map((item) => ({ ...item })));
  const deptMembers = ref<DeptMember[]>(DEPT_MEMBERS.map((item) => ({ ...item })));

  const userCount = computed(() => users.value.length);

  function findUser(id: string | undefined | null): AdminUser | undefined {
    if (!id) return undefined;
    return users.value.find((user) => user.id === id);
  }

  function nextUserId(): string {
    const max = users.value.reduce((highest, user) => {
      const num = Number(user.id.replace(/^U-/, ""));
      return Number.isFinite(num) ? Math.max(highest, num) : highest;
    }, 1000);
    return `U-${max + 1}`;
  }

  function hasDuplicateUser(
    field: "username" | "email",
    value: string,
    excludeId?: string,
  ): boolean {
    const needle = value.trim().toLowerCase();
    if (!needle) return false;
    return users.value.some(
      (user) => user.id !== excludeId && user[field].trim().toLowerCase() === needle,
    );
  }

  /** 按角色名联动角色成员数（按名称匹配；无对应角色定义时跳过）。 */
  function adjustRoleMembers(roleName: string, delta: number): void {
    const role = roles.value.find((item) => item.name === roleName);
    if (role) role.members = Math.max(0, role.members + delta);
  }

  function createUser(input: UserInput): AdminUser {
    const username = input.username.trim();
    const user: AdminUser = {
      id: nextUserId(),
      name: input.name.trim(),
      username,
      email: input.email.trim() || `${username}@tagtag.cn`,
      phone: input.phone.trim() || undefined,
      department: input.department,
      role: input.role,
      status: "active",
      mfa: false,
      joinedAt: new Date().toISOString().slice(0, 10),
      lastActive: "尚未登录",
    };
    users.value = [user, ...users.value];
    adjustRoleMembers(user.role, 1);
    return user;
  }

  function updateUser(id: string, input: UserInput): AdminUser | undefined {
    const user = findUser(id);
    if (!user) return undefined;
    // store 层兜底：绕过表单校验的调用也不能写出重复账号 / 邮箱。
    if (hasDuplicateUser("username", input.username, id)) return undefined;
    const email = input.email.trim();
    if (email && hasDuplicateUser("email", email, id)) return undefined;
    const previousRole = user.role;
    user.name = input.name.trim();
    user.username = input.username.trim();
    user.email = input.email.trim() || `${user.username}@tagtag.cn`;
    user.phone = input.phone.trim() || undefined;
    user.department = input.department;
    user.role = input.role;
    if (previousRole !== user.role) {
      adjustRoleMembers(previousRole, -1);
      adjustRoleMembers(user.role, 1);
    }
    return user;
  }

  function deleteUser(id: string): AdminUser | undefined {
    const user = findUser(id);
    if (!user) return undefined;
    users.value = users.value.filter((item) => item.id !== id);
    adjustRoleMembers(user.role, -1);
    return user;
  }

  function toggleUserStatus(id: string): AdminUser | undefined {
    const user = findUser(id);
    if (!user) return undefined;
    user.status = user.status === "active" ? "disabled" : "active";
    return user;
  }

  function findRole(key: string | undefined | null): AdminRole | undefined {
    if (!key) return undefined;
    return roles.value.find((role) => role.key === key);
  }

  function hasDuplicateRoleName(name: string, excludeKey?: string): boolean {
    const needle = name.trim();
    if (!needle) return false;
    return roles.value.some((role) => role.key !== excludeKey && role.name === needle);
  }

  function createRole(input: RoleInput): AdminRole {
    const template = findRole(input.template);
    const role: AdminRole = {
      key: `role-${Date.now().toString(36)}`,
      name: input.name.trim(),
      description: input.description.trim() || "暂无描述",
      members: 0,
      hue: 200 + ((roles.value.length * 37) % 140),
      icon: "i-lucide-shield",
      builtin: false,
      grants: template ? [...template.grants] : ["dashboard:view"],
    };
    roles.value = [...roles.value, role];
    return role;
  }

  function updateRole(key: string, input: RoleInput): AdminRole | undefined {
    const role = findRole(key);
    if (!role || role.builtin) return undefined;
    role.name = input.name.trim();
    role.description = input.description.trim() || "暂无描述";
    return role;
  }

  function deleteRole(key: string): AdminRole | undefined {
    const role = findRole(key);
    if (!role || role.builtin) return undefined;
    roles.value = roles.value.filter((item) => item.key !== key);
    return role;
  }

  function findDepartment(id: string | undefined | null): Department | undefined {
    if (!id) return undefined;
    return departments.value.find((item) => item.id === id);
  }

  function hasChildDepartment(id: string): boolean {
    return departments.value.some((item) => item.parentId === id);
  }

  function departmentDepth(id: string): number {
    let depth = 0;
    let node = findDepartment(id);
    while (node?.parentId) {
      depth += 1;
      node = findDepartment(node.parentId);
    }
    return depth;
  }

  function departmentParentLabel(node: Department | null | undefined): string {
    if (!node || !node.parentId) return "顶级部门";
    return findDepartment(node.parentId)?.name ?? "顶级部门";
  }

  function descendantDepartmentIds(id: string): Set<string> {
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

  function createDepartment(input: DepartmentInput): Department {
    const id = `dept-${Date.now().toString(36)}`;
    const node: Department = {
      id,
      name: input.name.trim(),
      code: input.code.trim() || `D-${Date.now().toString().slice(-4)}`,
      parentId: input.parentId === ROOT_PARENT ? "" : input.parentId,
      leader: input.leader.trim(),
      members: Number(input.members ?? 0),
      since: new Date().toISOString().slice(0, 10),
      description: input.description.trim() || "暂无描述",
    };
    departments.value = [...departments.value, node];
    return node;
  }

  function updateDepartment(id: string, input: DepartmentInput): Department | undefined {
    const target = findDepartment(id);
    if (!target) return undefined;
    // 上级不能是自身或自身的后代，否则组织树会成环、节点从树中消失。
    const requestedParent = input.parentId === ROOT_PARENT ? "" : input.parentId;
    if (requestedParent && descendantDepartmentIds(id).has(requestedParent)) return undefined;
    target.name = input.name.trim();
    target.code = input.code.trim() || target.code;
    target.leader = input.leader.trim();
    target.members = Number(input.members ?? 0);
    target.description = input.description.trim() || "暂无描述";
    target.parentId = requestedParent;
    return target;
  }

  function deleteDepartment(id: string): Department | undefined {
    const node = findDepartment(id);
    if (!node || !node.parentId || hasChildDepartment(id)) return undefined;
    departments.value = departments.value.filter((item) => item.id !== id);
    return node;
  }

  return {
    users,
    roles,
    departments,
    deptMembers,
    userCount,
    findUser,
    nextUserId,
    hasDuplicateUser,
    createUser,
    updateUser,
    deleteUser,
    toggleUserStatus,
    findRole,
    hasDuplicateRoleName,
    createRole,
    updateRole,
    deleteRole,
    findDepartment,
    hasChildDepartment,
    departmentDepth,
    departmentParentLabel,
    descendantDepartmentIds,
    createDepartment,
    updateDepartment,
    deleteDepartment,
  };
});
