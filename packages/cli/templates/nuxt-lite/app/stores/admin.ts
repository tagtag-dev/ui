import { ref } from "vue";
import { defineStore } from "pinia";
import {
  departments as seedDepartments,
  menus as seedMenus,
  users as seedUsers,
  type AdminUser,
  type Department,
  type MenuItem,
} from "../data/admin";

const copyUsers = (): AdminUser[] => seedUsers.map((item) => ({ ...item }));
const copyDepartments = (): Department[] => seedDepartments.map((item) => ({ ...item }));
const copyMenus = (): MenuItem[] => seedMenus.map((item) => ({ ...item }));

/**
 * 轻量模板的演示数据仓库。
 *
 * 放在 Pinia 中共享：跨页面切换不丢修改，菜单管理、侧边栏与概览统计保持同步；
 * 只保存在内存中，刷新浏览器后恢复初始种子数据。
 */
export const useAdminDemoStore = defineStore("tagtag-lite-admin-demo", () => {
  const users = ref<AdminUser[]>(copyUsers());
  const departments = ref<Department[]>(copyDepartments());
  const menus = ref<MenuItem[]>(copyMenus());

  function resetMenus(): void {
    menus.value = copyMenus();
  }

  function resetAll(): void {
    users.value = copyUsers();
    departments.value = copyDepartments();
    menus.value = copyMenus();
  }

  return { users, departments, menus, resetMenus, resetAll };
});
