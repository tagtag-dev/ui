import type { ComputedRef, InjectionKey, Ref } from "vue";

/** 演示站点内共享的幻灯片上下文：用于页码、上一页 / 下一页与侧边导航。 */
export interface ProDeckContext {
  label: string;
  active: Ref<number>;
  total: ComputedRef<number>;
  goTo: (index: number) => void;
}

export const proDeckKey: InjectionKey<ProDeckContext> = Symbol("tag-pro-deck");
