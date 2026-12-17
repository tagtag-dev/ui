import { describe, expect, it } from "vite-plus/test";
import { RouterLinkStub } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import { defineComponent, h, type Component } from "vue";
import { createMemoryHistory, createRouter } from "vue-router";
import UApp from "@nuxt/ui/components/App.vue";
import UInput from "@nuxt/ui/components/Input.vue";
import { useTagTabsStore } from "@tagjs/core";
import AppShell from "../components/AppShell.vue";
import AppLauncher from "../components/AppLauncher.vue";
import ConfirmDialog from "../components/ui/ConfirmDialog.vue";
import Dialog from "../components/feedback/Dialog.vue";
import Alert from "../components/feedback/Alert.vue";
import Result from "../components/feedback/Result.vue";
import EmptyState from "../components/ui/EmptyState.vue";
import Progress from "../components/data/Progress.vue";
import Statistic from "../components/data/Statistic.vue";
import Descriptions from "../components/data/Descriptions.vue";
import Steps from "../components/data/Steps.vue";
import KeyValueGrid from "../components/ui/KeyValueGrid.vue";
import PageHeader from "../components/ui/PageHeader.vue";
import ToolbarBand from "../components/ui/ToolbarBand.vue";
import TablePagination from "../components/ui/TablePagination.vue";
import FileUpload from "../components/form/FileUpload.vue";
import Form from "../components/form/Form.vue";
import FormDialog from "../components/form/FormDialog.vue";
import FormItem from "../components/form/FormItem.vue";
import SearchForm from "../components/form/SearchForm.vue";
import SplitPane from "../components/layout/SplitPane.vue";
import TabsBar from "../components/TabsBar.vue";
import ThemeSettingsButton from "../components/ThemeSettingsButton.vue";
import DataTable from "../components/ui/DataTable.vue";
import PageShell from "../components/ui/PageShell.vue";
import type { ShellBrand, ShellNav } from "../components/shell/shell-types";
import type { DataTableColumn } from "../ui";
import { expectNoA11yViolations } from "./helpers/a11y";
import { mountComponent, settle } from "./helpers/mount";

const columns: DataTableColumn[] = [
  { key: "name", label: "姓名", sortable: true, filter: true },
  { key: "age", label: "年龄" },
];

const data = [
  { id: 1, name: "张三", age: 28 },
  { id: 2, name: "李四", age: 34 },
];

describe("a11y 冒烟", () => {
  it("Dialog：标题、说明与操作按钮可被辅助技术识别", async () => {
    mountComponent(Dialog, {
      props: { open: true, title: "编辑用户", description: "修改后立即生效" },
      slots: { default: "<p>正文内容</p>" },
    });
    await settle(3);

    await expectNoA11yViolations(document.body);
  });

  it("DataTable：表头、筛选控件与分页无结构性问题", async () => {
    mountComponent(DataTable, {
      props: {
        columns,
        data,
        rowId: "id",
        title: "用户列表",
        paginate: true,
        total: 2,
        page: 1,
        pageSize: 10,
      },
    });
    await settle(3);

    await expectNoA11yViolations(document.body);
  });

  it("FormItem：标签与控件正确关联", async () => {
    const Harness = defineComponent({
      render: () =>
        h(
          FormItem,
          { label: "邮箱", name: "email", description: "用于接收通知" },
          { default: () => h(UInput as unknown as Component, { modelValue: "" }) },
        ),
    });
    mountComponent(Harness);
    await settle(2);

    await expectNoA11yViolations(document.body);
  });

  it("PageShell：标题、页签与操作区语义完整", async () => {
    mountComponent(PageShell, {
      props: {
        title: "用户管理",
        description: "管理所有用户",
        tabs: [
          { key: "overview", label: "概览" },
          { key: "settings", label: "设置" },
        ],
        tab: "overview",
      },
      slots: { actions: "<button type='button'>新建</button>" },
    });
    await settle(2);

    await expectNoA11yViolations(document.body);
  });

  it("TabsBar：导航地标与当前标签无结构性问题", async () => {
    const pinia = createPinia();
    setActivePinia(pinia);
    const store = useTagTabsStore();
    store.reset();
    store.add("admin", { path: "/admin/users", title: "用户管理" });
    store.add("admin", { path: "/admin/roles", title: "角色管理" });

    const Blank = defineComponent({ render: () => h("div") });
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: "/admin/users", component: Blank },
        { path: "/admin/roles", component: Blank },
        { path: "/:pathMatch(.*)*", component: Blank },
      ],
    });
    await router.push("/admin/users");
    await router.isReady();

    const Harness = defineComponent({
      render: () => h(UApp, null, { default: () => h(TabsBar) }),
    });
    mountComponent(Harness, { global: { plugins: [pinia, router] } });
    await settle(3);

    await expectNoA11yViolations(document.body);
  });

  it("ConfirmDialog：标题、说明与危险操作按钮可被识别", async () => {
    mountComponent(ConfirmDialog, {
      props: {
        open: true,
        title: "删除用户",
        description: "删除后不可恢复，请谨慎操作",
        danger: true,
      },
    });
    await settle(3);

    await expectNoA11yViolations(document.body);
  });

  it("Form：字段标签、栅格与页脚操作语义完整", async () => {
    const Harness = defineComponent({
      render: () =>
        h(
          Form,
          { state: { email: "", nickname: "" }, columns: 2 },
          {
            default: () => [
              h(
                FormItem,
                { label: "邮箱", name: "email" },
                { default: () => h(UInput as unknown as Component, { modelValue: "" }) },
              ),
              h(
                FormItem,
                { label: "昵称", name: "nickname" },
                { default: () => h(UInput as unknown as Component, { modelValue: "" }) },
              ),
            ],
          },
        ),
    });
    mountComponent(Harness);
    await settle(2);

    await expectNoA11yViolations(document.body);
  });

  it("SearchForm：查询表单与展开的进阶字段语义完整", async () => {
    const Harness = defineComponent({
      render: () =>
        h(
          SearchForm,
          { layout: "grid", defaultExpanded: true },
          {
            default: () =>
              h(
                FormItem,
                { label: "关键词", name: "keyword" },
                { default: () => h(UInput as unknown as Component, { modelValue: "" }) },
              ),
            advanced: () =>
              h(
                FormItem,
                { label: "状态", name: "status" },
                { default: () => h(UInput as unknown as Component, { modelValue: "" }) },
              ),
          },
        ),
    });
    mountComponent(Harness);
    await settle(2);

    await expectNoA11yViolations(document.body);
  });

  it("AppLauncher：应用对话框与当前应用标记可被识别", async () => {
    const Blank = defineComponent({ render: () => h("div") });
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: "/admin", component: Blank },
        { path: "/:pathMatch(.*)*", component: Blank },
      ],
    });
    await router.push("/admin");
    await router.isReady();

    const Harness = defineComponent({
      render: () =>
        h(UApp, null, {
          default: () =>
            h(
              AppLauncher,
              {
                open: true,
                activeKey: "admin",
                apps: [
                  {
                    key: "admin",
                    label: "管理后台",
                    icon: "i-lucide-shield",
                    description: "用户、角色与权限",
                    entry: "/admin",
                  },
                  { key: "docs", label: "文档中心", description: "产品与接口文档", entry: "/docs" },
                ],
              },
              { trigger: () => h("button", { type: "button" }, "应用") },
            ),
        }),
    });
    mountComponent(Harness, { global: { plugins: [router] } });
    await settle(3);

    await expectNoA11yViolations(document.body);
  });

  it("SplitPane：分隔条的可访问语义完整", async () => {
    const wrapper = mountComponent(SplitPane, {
      slots: {
        default: "<div>左栏内容</div>",
        second: "<div>右栏内容</div>",
      },
    });
    await settle(1);

    const divider = wrapper.get('[role="separator"]');
    const now = Number(divider.attributes("aria-valuenow"));
    const max = Number(divider.attributes("aria-valuemax"));
    expect(Number.isFinite(now)).toBe(true);
    expect(Number.isFinite(max)).toBe(true);
    expect(now).toBeLessThanOrEqual(max);

    await expectNoA11yViolations(document.body);
  });

  it("FileUpload：标签、说明与上传控件可被识别", async () => {
    mountComponent(FileUpload, {
      props: { modelValue: null, label: "上传附件", description: "支持 PDF 与图片" },
    });
    await settle(1);

    await expectNoA11yViolations(document.body);
  });

  it("FormDialog：弹窗内表单字段与操作按钮语义完整", async () => {
    const Harness = defineComponent({
      render: () =>
        h(
          FormDialog,
          {
            open: true,
            title: "编辑用户",
            description: "修改后立即生效",
            state: { email: "" },
          },
          {
            default: () =>
              h(
                FormItem,
                { label: "邮箱", name: "email" },
                { default: () => h(UInput as unknown as Component, { modelValue: "" }) },
              ),
          },
        ),
    });
    mountComponent(Harness);
    await settle(3);

    await expectNoA11yViolations(document.body);
  });

  it("ThemeSettingsButton：浮层滚动区可聚焦，预设与色板可识别", async () => {
    const pinia = createPinia();
    setActivePinia(pinia);

    const wrapper = mountComponent(ThemeSettingsButton, {
      global: { plugins: [pinia] },
    });
    await wrapper.find("button").trigger("click");
    await settle(3);

    const region = document.body.querySelector('[role="region"]');
    expect(region?.getAttribute("tabindex")).toBe("0");
    expect(region?.getAttribute("aria-label")).toBeTruthy();

    await expectNoA11yViolations(document.body);
  });

  it("AppShell：导航地标、工具栏与页面操作可被识别", async () => {
    const pinia = createPinia();
    setActivePinia(pinia);
    useTagTabsStore().reset();

    const Blank = defineComponent({ render: () => h("div") });
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: "/admin/dashboard", component: Blank },
        { path: "/:pathMatch(.*)*", component: Blank },
      ],
    });
    await router.push("/admin/dashboard");
    await router.isReady();

    const brand: ShellBrand = {
      to: "/admin/dashboard",
      title: "TagTag 后台",
      subtitle: "企业级框架",
    };
    const nav: ShellNav = {
      sections: [
        {
          key: "workspace",
          title: "工作台",
          items: [{ label: "数据看板", to: "/admin/dashboard", icon: "i-lucide-layout-dashboard" }],
        },
      ],
      active: (to: string) => to === "/admin/dashboard",
      label: "后台导航",
    };

    const Harness = defineComponent({
      render: () =>
        h(UApp, null, {
          default: () =>
            h(
              AppShell,
              {
                scroll: "contained",
                brand,
                nav,
                tabsScope: "admin",
                pageTitle: "数据看板",
                launcher: {
                  apps: [
                    {
                      key: "admin",
                      label: "管理后台",
                      description: "用户与权限",
                      entry: "/admin",
                    },
                  ],
                  activeKey: "admin",
                  onSelect: () => {},
                },
                user: { name: "林知远", username: "linzhiyuan", role: "管理员", items: [] },
                search: { groups: [], placeholder: "搜索页面" },
              },
              { "header-actions": () => h("button", { type: "button" }, "新建") },
            ),
        }),
    });

    mountComponent(Harness, {
      global: {
        plugins: [pinia, router],
        stubs: {
          RouterLink: RouterLinkStub,
          NotificationBell: { template: '<span data-test="bell" />' },
          RouteTransition: { template: '<div data-test="route-view" />' },
          ShellSearchPanel: { template: '<div data-test="search-panel" />' },
        },
      },
    });
    await settle(2);

    await expectNoA11yViolations(document.body);
  });

  it("Alert：标题、描述与关闭按钮可被识别", async () => {
    mountComponent(Alert, {
      props: {
        title: "保存成功",
        description: "配置已写入本地存储",
        tone: "success",
        closable: true,
      },
    });
    await settle(2);

    await expectNoA11yViolations(document.body);
  });

  it("Result / EmptyState：异常页与空态标题语义完整", async () => {
    const Harness = defineComponent({
      render: () =>
        h("div", null, [
          h(Result, { status: "404", title: "页面不存在", description: "请检查访问地址" }),
          h(EmptyState, { title: "暂无记录", description: "试试调整筛选条件" }),
        ]),
    });
    mountComponent(Harness);
    await settle(2);

    await expectNoA11yViolations(document.body);
  });

  it("Progress / Statistic：进度与指标数值可被识别", async () => {
    const Harness = defineComponent({
      render: () =>
        h("div", null, [
          h(Progress, { modelValue: 60, label: "完成度" }),
          h(Statistic, { label: "活跃用户", value: 1280, trend: "up" }),
        ]),
    });
    mountComponent(Harness);
    await settle(2);

    await expectNoA11yViolations(document.body);
  });

  it("Descriptions / KeyValueGrid：描述列表语义完整", async () => {
    const Harness = defineComponent({
      render: () =>
        h("div", null, [
          h(Descriptions, {
            title: "基本信息",
            bordered: true,
            items: [
              { key: "name", label: "姓名", value: "张三" },
              { key: "role", label: "角色", value: "管理员" },
            ],
          }),
          h(KeyValueGrid, {
            items: [
              { label: "所属部门", value: "研发中心" },
              { label: "入职时间", value: "2024-03-01" },
            ],
          }),
        ]),
    });
    mountComponent(Harness);
    await settle(2);

    await expectNoA11yViolations(document.body);
  });

  it("Steps / PageHeader / ToolbarBand：步骤、页头与工具栏语义完整", async () => {
    const Harness = defineComponent({
      render: () =>
        h(UApp, null, {
          default: () => [
            h(Steps, {
              items: [
                { value: 1, title: "填写信息" },
                { value: 2, title: "确认提交" },
              ],
              modelValue: 1,
            }),
            h(PageHeader, { title: "用户管理", description: "管理所有用户" }),
            h(ToolbarBand, null, {
              default: () => h(UInput as unknown as Component, { modelValue: "" }),
            }),
          ],
        }),
    });
    mountComponent(Harness);
    await settle(2);

    await expectNoA11yViolations(document.body);
  });

  it("TablePagination：总数、区间与页码器语义完整", async () => {
    mountComponent(TablePagination, {
      props: { total: 42, page: 1, pageSize: 10 },
    });
    await settle(2);

    await expectNoA11yViolations(document.body);
  });
});
