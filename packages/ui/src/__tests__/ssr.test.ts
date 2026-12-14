import { describe, expect, it } from "vite-plus/test";
import { createSSRApp, h, type Component } from "vue";
import { renderToString } from "vue/server-renderer";
import DataPanel from "../components/ui/DataPanel.vue";
import EmptyState from "../components/ui/EmptyState.vue";
import LoadingSkeleton from "../components/ui/LoadingSkeleton.vue";
import PageHeader from "../components/ui/PageHeader.vue";
import PageShell from "../components/ui/PageShell.vue";
import StatStrip from "../components/ui/StatStrip.vue";
import UserAvatar from "../components/UserAvatar.vue";

interface SsrCase {
  name: string;
  component: Component;
  props?: Record<string, unknown>;
  expected: string;
}

const cases: SsrCase[] = [
  {
    name: "PageHeader",
    component: PageHeader,
    props: { title: "订单中心", description: "查看与处理全部订单" },
    expected: "订单中心",
  },
  {
    name: "PageShell",
    component: PageShell,
    props: { title: "控制台", description: "今日经营概览" },
    expected: "控制台",
  },
  {
    name: "DataPanel",
    component: DataPanel,
    props: { title: "渠道概览" },
    expected: "渠道概览",
  },
  {
    name: "EmptyState",
    component: EmptyState,
    props: { title: "暂无数据", description: "调整筛选条件后重试" },
    expected: "暂无数据",
  },
  {
    name: "LoadingSkeleton",
    component: LoadingSkeleton,
    props: { variant: "detail", rows: 2 },
    expected: "正在加载",
  },
  {
    name: "UserAvatar",
    component: UserAvatar,
    props: { id: "u-1", name: "林可", labelled: true },
    expected: "林",
  },
  {
    name: "StatStrip",
    component: StatStrip,
    props: {
      items: [
        { label: "在途订单", value: "128" },
        { label: "今日成交", value: "¥ 32,400" },
      ],
    },
    expected: "在途订单",
  },
];

describe("SSR 渲染冒烟", () => {
  for (const item of cases) {
    it(`${item.name} 可在服务端渲染且不抛错`, async () => {
      const app = createSSRApp({
        render: () => h(item.component, item.props),
      });
      const html = await renderToString(app);
      expect(html).toContain(item.expected);
      expect(html).not.toContain("undefined");
    });
  }

  it("渲染过程不依赖 window / document", async () => {
    const previousWindow = globalThis.window;
    const previousDocument = globalThis.document;
    // @ts-expect-error 临时模拟纯服务端环境
    delete globalThis.window;
    // @ts-expect-error 临时模拟纯服务端环境
    delete globalThis.document;
    try {
      const app = createSSRApp({
        render: () => h(PageShell, { title: "服务端", description: "无 DOM 环境" }),
      });
      const html = await renderToString(app);
      expect(html).toContain("服务端");
    } finally {
      globalThis.window = previousWindow;
      globalThis.document = previousDocument;
    }
  });
});
