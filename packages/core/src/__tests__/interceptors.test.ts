import { describe, expect, it } from "vite-plus/test";
import { InterceptorManager } from "../interceptors";

interface Ctx {
  path: string;
  trace?: string[];
  note?: string;
}

describe("InterceptorManager", () => {
  it("按注册顺序串行执行", async () => {
    const order: number[] = [];
    const manager = new InterceptorManager<Ctx>();
    manager.use(() => void order.push(1));
    manager.use(() => void order.push(2));
    manager.use(() => void order.push(3));
    await manager.run({ path: "/a" });
    expect(order).toEqual([1, 2, 3]);
  });

  it("支持异步处理器并保证顺序", async () => {
    const order: string[] = [];
    const manager = new InterceptorManager<Ctx>();
    manager.use(async () => {
      await Promise.resolve();
      order.push("first");
    });
    manager.use(async () => {
      order.push("second");
    });
    await manager.run({ path: "/a" });
    expect(order).toEqual(["first", "second"]);
  });

  it("上下文修改对后续处理器可见", async () => {
    const manager = new InterceptorManager<Ctx>();
    manager.use((ctx) => {
      ctx.note = "hello";
    });
    manager.use((ctx) => {
      expect(ctx.note).toBe("hello");
      ctx.trace = ["seen"];
    });
    const ctx: Ctx = { path: "/a" };
    await manager.run(ctx);
    expect(ctx.note).toBe("hello");
    expect(ctx.trace).toEqual(["seen"]);
  });

  it("句柄 eject 后可移除", async () => {
    const order: number[] = [];
    const manager = new InterceptorManager<Ctx>();
    const handle = manager.use(() => void order.push(1));
    manager.use(() => void order.push(2));
    handle.eject();
    await manager.run({ path: "/a" });
    expect(order).toEqual([2]);
    expect(manager.size).toBe(1);
  });

  it("eject 幂等且未知 id 安全", async () => {
    const manager = new InterceptorManager<Ctx>();
    const handle = manager.use(() => {});
    handle.eject();
    expect(() => handle.eject()).not.toThrow();
    expect(() => manager.eject(999)).not.toThrow();
    expect(manager.size).toBe(0);
  });

  it("clear 清空全部", async () => {
    const manager = new InterceptorManager<Ctx>();
    manager.use(() => {});
    manager.use(() => {});
    expect(manager.size).toBe(2);
    manager.clear();
    expect(manager.size).toBe(0);
  });

  it("处理器抛错中断后续并向上冒泡", async () => {
    const order: number[] = [];
    const manager = new InterceptorManager<Ctx>();
    manager.use(() => void order.push(1));
    manager.use(() => {
      throw new Error("boom");
    });
    manager.use(() => void order.push(3));
    await expect(manager.run({ path: "/a" })).rejects.toThrow("boom");
    expect(order).toEqual([1]);
  });

  it("运行期间新注册的处理器不在本轮执行", async () => {
    const order: string[] = [];
    const manager = new InterceptorManager<Ctx>();
    manager.use(async () => {
      order.push("first");
      manager.use(() => void order.push("late"));
    });
    await manager.run({ path: "/a" });
    expect(order).toEqual(["first"]);
    await manager.run({ path: "/b" });
    expect(order).toEqual(["first", "first", "late"]);
  });

  it("空管理器 run 安全返回", async () => {
    const manager = new InterceptorManager<Ctx>();
    await expect(manager.run({ path: "/a" })).resolves.toBeUndefined();
  });
});
