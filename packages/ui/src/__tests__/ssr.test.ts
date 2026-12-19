import { describe, expect, it } from "vite-plus/test";
import { createSSRApp, h, nextTick, type Component } from "vue";
import { renderToString } from "vue/server-renderer";
import Alert from "../components/feedback/Alert.vue";
import Result from "../components/feedback/Result.vue";
import Affix from "../components/layout/Affix.vue";
import Descriptions from "../components/data/Descriptions.vue";
import DiffViewer from "../components/data/DiffViewer.vue";
import Cropper from "../components/form/Cropper.vue";
import JsonViewer from "../components/data/JsonViewer.vue";
import Progress from "../components/data/Progress.vue";
import Statistic from "../components/data/Statistic.vue";
import Steps from "../components/data/Steps.vue";
import Timeline from "../components/data/Timeline.vue";
import SchemaForm from "../components/form/SchemaForm.vue";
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
  {
    name: "Alert",
    component: Alert,
    props: { title: "同步完成", description: "全部数据已写入", tone: "success" },
    expected: "同步完成",
  },
  {
    name: "Result",
    component: Result,
    props: { status: "success", title: "提交成功", description: "审批已发起" },
    expected: "提交成功",
  },
  {
    name: "Statistic",
    component: Statistic,
    props: { label: "今日成交额", value: 1280, prefix: "¥", animated: false },
    expected: "今日成交额",
  },
  {
    name: "Progress",
    component: Progress,
    props: { modelValue: 60, label: "上传进度" },
    expected: "60%",
  },
  {
    name: "Descriptions",
    component: Descriptions,
    props: {
      title: "申请详情",
      items: [
        { label: "负责人", value: "林可" },
        { label: "状态", value: "运行中" },
      ],
    },
    expected: "林可",
  },
  {
    name: "Timeline",
    component: Timeline,
    props: {
      items: [
        { title: "提交申请", date: "09:00" },
        { title: "主管审批", date: "10:30" },
      ],
    },
    expected: "主管审批",
  },
  {
    name: "Steps",
    component: Steps,
    props: {
      valueKey: "value",
      items: [
        { title: "填写信息", value: "1" },
        { title: "提交审核", value: "2" },
      ],
    },
    expected: "提交审核",
  },
  {
    name: "JsonViewer",
    component: JsonViewer,
    props: { value: { name: "tagtag", count: 2 }, copyable: false },
    expected: "tagtag",
  },
  {
    name: "Affix",
    component: Affix,
    props: { offsetTop: 12 },
    expected: 'data-affixed="false"',
  },
  {
    name: "SchemaForm",
    component: SchemaForm,
    props: {
      state: { name: "季度目标", status: "active" },
      fields: [
        { name: "name", label: "名称", placeholder: "请输入名称" },
        {
          name: "status",
          label: "状态",
          widget: "select",
          options: [
            { label: "启用", value: "active" },
            { label: "停用", value: "disabled" },
          ],
        },
      ],
      showFooter: false,
    },
    expected: "季度目标",
  },
  {
    name: "DiffViewer",
    component: DiffViewer,
    props: {
      title: "config.yaml",
      before: "port: 3000\nhost: localhost",
      after: "port: 8080\nhost: localhost",
    },
    expected: "config.yaml",
  },
  {
    name: "Cropper",
    component: Cropper,
    props: { src: "/demo.png", aspectRatio: 2 },
    expected: "图片裁剪",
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

  it("SSR 输出可在客户端 hydration 且无不匹配警告", async () => {
    const messages: string[] = [];
    const originalWarn = console.warn;
    const originalError = console.error;
    console.warn = (...args: unknown[]) => {
      messages.push(args.map(String).join(" "));
    };
    console.error = (...args: unknown[]) => {
      messages.push(args.map(String).join(" "));
    };

    const page = () =>
      h(EmptyState, {
        title: "暂无审批",
        description: "发起申请后在此展示进度",
        actionLabel: "发起申请",
      });

    let client: ReturnType<typeof createSSRApp> | undefined;
    try {
      const server = createSSRApp({ render: page });
      const html = await renderToString(server);
      const container = document.createElement("div");
      container.innerHTML = html;
      document.body.append(container);

      client = createSSRApp({ render: page });
      client.mount(container);
      await nextTick();

      expect(container.textContent).toContain("暂无审批");
      expect(container.textContent).toContain("发起申请");
      expect(messages.filter((message) => /hydration|mismatch/i.test(message))).toEqual([]);
    } finally {
      client?.unmount();
      console.warn = originalWarn;
      console.error = originalError;
    }
  });
});
