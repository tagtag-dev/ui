import { describe, expect, it } from "vite-plus/test";
import { ref } from "vue";
import USelect from "@nuxt/ui/components/Select.vue";
import DataTableFilterControl from "../../components/ui/DataTableFilterControl.vue";
import DateInput from "../../components/form/DateInput.vue";
import DateRangeInput from "../../components/form/DateRangeInput.vue";
import { uiConfig } from "../../config";
import type { DataTableColumn } from "../../ui";
import { mountComponent, settle } from "../helpers/mount";

const textColumn: DataTableColumn = { key: "name", label: "姓名", filter: true };
const selectColumn: DataTableColumn = {
  key: "status",
  label: "状态",
  filter: "select",
  filterOptions: [
    { label: "启用", value: "active" },
    { label: "停用", value: "disabled" },
  ],
};
const numberColumn: DataTableColumn = { key: "age", label: "年龄", filter: "number" };
const dateColumn: DataTableColumn = { key: "joined", label: "加入日期", filter: "date" };
const dateRangeColumn: DataTableColumn = {
  key: "joined",
  label: "加入日期",
  filter: "dateRange",
};

describe("DataTableFilterControl", () => {
  it("文本筛选渲染输入框并转发变更", async () => {
    const filters = ref<Record<string, string>>({});
    const wrapper = mountComponent(DataTableFilterControl, {
      props: { column: textColumn, filters },
    });

    const input = wrapper.find("input");
    expect(input.attributes("aria-label")).toBe(
      uiConfig.dataTable.filterLabel.replace("{label}", "姓名"),
    );
    expect(input.attributes("placeholder")).toBe(uiConfig.dataTable.filterPlaceholder);

    await input.setValue("张");
    expect(wrapper.emitted("change")?.at(-1)).toEqual(["name", "张"]);
  });

  it("外部清空筛选后输入框同步复位", async () => {
    const filters = ref<Record<string, string>>({ name: "张" });
    const wrapper = mountComponent(DataTableFilterControl, {
      props: { column: textColumn, filters },
    });
    expect((wrapper.find("input").element as HTMLInputElement).value).toBe("张");

    filters.value = {};
    await settle(1);

    expect((wrapper.find("input").element as HTMLInputElement).value).toBe("");
  });

  it("有值时提供清除按钮并抛空值", async () => {
    const filters = ref<Record<string, string>>({ name: "张" });
    const wrapper = mountComponent(DataTableFilterControl, {
      props: { column: textColumn, filters },
    });

    const clear = wrapper.find(`button[aria-label="${uiConfig.dataTable.clearFilter}"]`);
    expect(clear.exists()).toBe(true);
    await clear.trigger("click");

    expect(wrapper.emitted("change")?.at(-1)).toEqual(["name", ""]);
  });

  it("下拉筛选把「全部」哨兵转换为空串", async () => {
    const filters = ref<Record<string, string>>({});
    const wrapper = mountComponent(DataTableFilterControl, {
      props: { column: selectColumn, filters },
    });

    const select = wrapper.findComponent(USelect);
    expect(select.exists()).toBe(true);
    expect(
      wrapper
        .find(`[aria-label="${uiConfig.dataTable.filterLabel.replace("{label}", "状态")}"]`)
        .exists(),
    ).toBe(true);

    select.vm.$emit("update:modelValue", "active");
    select.vm.$emit("update:modelValue", "__tagtag_all__");

    expect(wrapper.emitted("change")).toEqual([
      ["status", "active"],
      ["status", ""],
    ]);
  });

  it("数字区间分别更新两端并在清空时归零", async () => {
    const filters = ref<Record<string, string>>({});
    const wrapper = mountComponent(DataTableFilterControl, {
      props: { column: numberColumn, filters },
    });
    const inputs = () => wrapper.findAll('input[role="spinbutton"]');

    await inputs()[0].setValue("10");
    await inputs()[0].trigger("blur");
    filters.value = { age: "10~" };
    await settle(1);

    await inputs()[1].setValue("20");
    await inputs()[1].trigger("blur");
    filters.value = { age: "10~20" };
    await settle(1);

    await inputs()[0].setValue("");
    await inputs()[0].trigger("blur");
    filters.value = { age: "~20" };
    await settle(1);

    await inputs()[1].setValue("");
    await inputs()[1].trigger("blur");

    expect(wrapper.emitted("change")).toEqual([
      ["age", "10~"],
      ["age", "10~20"],
      ["age", "~20"],
      ["age", ""],
    ]);
  });

  it("日期筛选渲染 DateInput 并转发字符串", async () => {
    const filters = ref<Record<string, string>>({});
    const wrapper = mountComponent(DataTableFilterControl, {
      props: { column: dateColumn, filters },
    });

    const input = wrapper.findComponent(DateInput);
    expect(input.exists()).toBe(true);
    input.vm.$emit("update:modelValue", "2026-12-22");
    await settle(1);

    expect(wrapper.emitted("change")?.at(-1)).toEqual(["joined", "2026-12-22"]);
  });

  it("日期区间筛选拼成 start~end 字符串", async () => {
    const filters = ref<Record<string, string>>({});
    const wrapper = mountComponent(DataTableFilterControl, {
      props: { column: dateRangeColumn, filters },
    });

    const range = wrapper.findComponent(DateRangeInput);
    expect(range.exists()).toBe(true);
    range.vm.$emit("update:modelValue", { start: "2026-12-01", end: "2026-12-31" });
    await settle(1);
    expect(wrapper.emitted("change")?.at(-1)).toEqual(["joined", "2026-12-01~2026-12-31"]);

    range.vm.$emit("update:modelValue", { start: "", end: "" });
    await settle(1);
    expect(wrapper.emitted("change")?.at(-1)).toEqual(["joined", ""]);
  });

  it("键盘事件携带当前列 key 上抛", async () => {
    const filters = ref<Record<string, string>>({});
    const wrapper = mountComponent(DataTableFilterControl, {
      props: { column: textColumn, filters },
    });

    await wrapper.find("input").trigger("keydown", { key: "Escape" });

    const emitted = wrapper.emitted("keydown")?.at(-1) as [KeyboardEvent, string] | undefined;
    expect(emitted?.[0].key).toBe("Escape");
    expect(emitted?.[1]).toBe("name");
  });
});
