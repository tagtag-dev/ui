import type { Pinia } from "pinia";
import type { Router } from "vue-router";
import { cloneMenuTree, useAuthStore, useMenuStore, useTagTabsStore } from "@tagjs/core";
import { DEMO_ADMIN_MENU, DEMO_PORTAL_MENU } from "@tagjs/core/demo";
import { APP_ENV } from "@/config/env";

export function seedMenus(pinia: Pinia): void {
  if (!APP_ENV.demo) return;
  useMenuStore(pinia).setTrees(cloneMenuTree(DEMO_ADMIN_MENU), cloneMenuTree(DEMO_PORTAL_MENU));
}

export function resetSession(pinia: Pinia, router: Router): void {
  useAuthStore(pinia).reset();
  useTagTabsStore(pinia).reset();
  useMenuStore(pinia).setTrees(
    APP_ENV.demo ? cloneMenuTree(DEMO_ADMIN_MENU) : [],
    APP_ENV.demo ? cloneMenuTree(DEMO_PORTAL_MENU) : [],
  );
  if (router.currentRoute.value.name !== "login") {
    void router.push({ name: "login" });
  }
}
