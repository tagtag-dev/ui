import { describe, expect, it } from "vite-plus/test";
import SchemaTimeColumns from "../../components/form/SchemaTimeColumns.vue";
import { uiConfig } from "../../config";
import { mountComponent } from "../helpers/mount";

function mountColumns(props: { hour: string; minute: string }) {
  return mountComponent(SchemaTimeColumns, { props });
}

function hourButton(wrapper: ReturnType<typeof mountColumns>, label: string) {
  return wrapper.find(
    `button[aria-label="${uiConfig.schema.hourOption.replace("{hour}", label)}"]`,
  );
}

function minuteButton(wrapper: ReturnType<typeof mountColumns>, label: string) {
  return wrapper.find(
    `button[aria-label="${uiConfig.schema.minuteOption.replace("{minute}", label)}"]`,
  );
}

describe("SchemaTimeColumns", () => {
  it("渲染时/分两列共 84 个选项，并高亮当前值", () => {
    const wrapper = mountColumns({ hour: "09", minute: "30" });

    expect(wrapper.text()).toContain(uiConfig.schema.hour);
    expect(wrapper.text()).toContain(uiConfig.schema.minute);
    expect(wrapper.findAll("button")).toHaveLength(84);

    const hour = hourButton(wrapper, "09");
    expect(hour.attributes("data-active")).toBeDefined();
    expect(hour.attributes("aria-label")).toBe(uiConfig.schema.hourOption.replace("{hour}", "09"));

    const minute = minuteButton(wrapper, "30");
    expect(minute.attributes("data-active")).toBeDefined();
    expect(hourButton(wrapper, "10").attributes("data-active")).toBeUndefined();
    expect(minuteButton(wrapper, "31").attributes("data-active")).toBeUndefined();
  });

  it("点击时/分选项分别抛出更新事件", async () => {
    const wrapper = mountColumns({ hour: "09", minute: "30" });

    await hourButton(wrapper, "23").trigger("click");
    await minuteButton(wrapper, "59").trigger("click");

    expect(wrapper.emitted("update:hour")).toEqual([["23"]]);
    expect(wrapper.emitted("update:minute")).toEqual([["59"]]);
  });

  it("当前值不在选项中时不高亮且不抛错", () => {
    const wrapper = mountColumns({ hour: "", minute: "99" });

    expect(wrapper.findAll("button")).toHaveLength(84);
    expect(wrapper.find("[data-active]").exists()).toBe(false);
  });
});
