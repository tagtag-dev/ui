import { describe, expect, it } from "vite-plus/test";
import Calendar from "../../components/data/Calendar.vue";
import { mountComponent, settle } from "../helpers/mount";

function findCell(wrapper: ReturnType<typeof mountComponent>, day: number, inMonth = true) {
  const cell = wrapper
    .findAll('[data-slot="cell"]')
    .find(
      (item) =>
        item.text() === String(day) &&
        item.attributes("data-in-month") === (inMonth ? "true" : "false"),
    );
  if (!cell) throw new Error(`未找到日期格子：${day}`);
  return cell;
}

describe("Calendar", () => {
  it("渲染月份标题、星期与 42 格日期并高亮选中项", async () => {
    const wrapper = mountComponent(Calendar, {
      props: { modelValue: new Date(2026, 11, 19) },
    });
    await settle();

    expect(wrapper.find('[data-slot="title"]').text()).toContain("2026");
    expect(wrapper.findAll('[data-slot="weekdays"] span')).toHaveLength(7);
    expect(wrapper.findAll('[data-slot="cell"]')).toHaveLength(42);
    expect(findCell(wrapper, 19).attributes("data-selected")).toBe("true");
    expect(wrapper.findAll('[data-slot="cell"][data-in-month="true"]')).toHaveLength(31);
  });

  it("点击日期抛出新值与 change / select", async () => {
    const wrapper = mountComponent(Calendar, {
      props: { modelValue: new Date(2026, 11, 19) },
    });
    await settle();

    await findCell(wrapper, 10).trigger("click");
    await settle();

    const next = wrapper.emitted("update:modelValue")?.at(-1)?.[0] as Date;
    expect(next.getFullYear()).toBe(2026);
    expect(next.getMonth()).toBe(11);
    expect(next.getDate()).toBe(10);
    const changed = wrapper.emitted("change")?.at(-1) as [Date];
    const selected = wrapper.emitted("select")?.at(-1) as [Date];
    expect(changed[0].getDate()).toBe(10);
    expect(selected[0].getDate()).toBe(10);
  });

  it("切换上下月并回到今天", async () => {
    const wrapper = mountComponent(Calendar, {
      props: { modelValue: new Date(2026, 11, 19) },
    });
    await settle();

    await wrapper.find('[data-slot="prev"]').trigger("click");
    const prevMonth = wrapper.emitted("month-change")?.at(-1) as [Date];
    expect(prevMonth[0].getMonth()).toBe(10);
    await wrapper.find('[data-slot="next"]').trigger("click");
    await wrapper.find('[data-slot="next"]').trigger("click");
    const nextMonth = wrapper.emitted("month-change")?.at(-1) as [Date];
    expect(nextMonth[0].getMonth()).toBe(0);

    await wrapper.find('[data-slot="today"]').trigger("click");
    const today = new Date();
    const monthChange = wrapper.emitted("month-change")?.at(-1)?.[0] as Date;
    const todayChange = wrapper.emitted("change")?.at(-1) as [Date];
    expect(monthChange.getMonth()).toBe(today.getMonth());
    expect(todayChange[0].getDate()).toBe(today.getDate());
  });

  it("禁用日期不可点击且今天被禁用时不更新值", async () => {
    const wrapper = mountComponent(Calendar, {
      props: {
        modelValue: new Date(2026, 11, 19),
        min: "2026-12-10",
        max: "2026-12-20",
        disabledDate: (date: Date) => date.getDate() === 15,
      },
    });
    await settle();

    expect(findCell(wrapper, 9).attributes("disabled")).toBeDefined();
    expect(findCell(wrapper, 15).attributes("disabled")).toBeDefined();
    expect(findCell(wrapper, 21).attributes("disabled")).toBeDefined();
    expect(findCell(wrapper, 12).attributes("disabled")).toBeUndefined();

    await findCell(wrapper, 15).trigger("click");
    expect(wrapper.emitted("select")).toBeUndefined();
    expect(wrapper.emitted("change")).toBeUndefined();

    const todayDisabled = mountComponent(Calendar, {
      props: { modelValue: new Date(2026, 11, 19), disabledDate: () => true },
    });
    await settle();
    await todayDisabled.find('[data-slot="today"]').trigger("click");
    expect(todayDisabled.emitted("month-change")).toHaveLength(1);
    expect(todayDisabled.emitted("change")).toBeUndefined();
  });

  it("外部值变化时同步视图月份，支持字符串与时间戳", async () => {
    const wrapper = mountComponent(Calendar, {
      props: { modelValue: "2026-06-15" },
    });
    await settle();
    expect(wrapper.find('[data-slot="title"]').text()).toContain("2026");
    expect(findCell(wrapper, 15).attributes("data-selected")).toBe("true");

    await wrapper.setProps({ modelValue: new Date(2026, 2, 3).getTime() });
    await settle();
    expect(findCell(wrapper, 3).attributes("data-selected")).toBe("true");

    await wrapper.setProps({ modelValue: null });
    await settle();
    expect(wrapper.findAll('[data-slot="cell"]')).toHaveLength(42);
  });

  it("showToday=false 隐藏今天按钮，ui 与 class 可覆写", async () => {
    const wrapper = mountComponent(Calendar, {
      props: {
        modelValue: new Date(2026, 11, 19),
        showToday: false,
        ui: { root: "cal-ui" },
        class: "cal-extra",
      },
    });
    await settle();
    expect(wrapper.find('[data-slot="today"]').exists()).toBe(false);
    const root = wrapper.find('[data-slot="root"]');
    expect(root.classes()).toContain("cal-ui");
    expect(root.classes()).toContain("cal-extra");
  });
});
