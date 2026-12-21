import { describe, expect, it } from "vite-plus/test";
import { defineComponent, h } from "vue";
import UApp from "@nuxt/ui/components/App.vue";
import { useTagTag } from "@tagjs/core";
import MessageProvider from "../../components/feedback/MessageProvider.vue";
import { bodyText, mountComponent } from "../helpers/mount";

function wait(ms = 60): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitFor(assertion: () => void, timeout = 1500): Promise<void> {
  const deadline = Date.now() + timeout;
  for (;;) {
    try {
      assertion();
      return;
    } catch (error) {
      if (Date.now() >= deadline) throw error;
      await wait(20);
    }
  }
}

describe("MessageProvider", () => {
  it("把上下文 messages 命令桥接为 toast，并在卸载后断开", async () => {
    const messages = useTagTag().messages;
    messages.clear();

    const Harness = defineComponent({
      render: () => h(UApp, null, { default: () => h(MessageProvider) }),
    });
    const wrapper = mountComponent(Harness);
    await wait();

    const handle = messages.success("保存成功", { description: "已写入数据库" });

    await waitFor(() => {
      expect(bodyText()).toContain("保存成功");
      expect(bodyText()).toContain("已写入数据库");
    });

    handle.update({ description: "已重新写入" });
    await waitFor(() => expect(bodyText()).toContain("已重新写入"));

    handle.dismiss();
    await waitFor(() => expect(bodyText()).not.toContain("保存成功"));

    wrapper.unmount();
    messages.success("离线消息");
    await wait(120);
    expect(bodyText()).not.toContain("离线消息");

    messages.clear();
  });
});
