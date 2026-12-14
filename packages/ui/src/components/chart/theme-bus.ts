import { ref, type Ref } from "vue";

/**
 * 图表主题总线：所有 `Chart` 实例共享一个 DOM 观察者。
 *
 * <p>主题来源有两类：`html.dark` 的 class 切换，以及 `applyTheme()` 写入
 * `<style id="tagtag-theme">` 的令牌文本变化。此前每个图表各自 `MutationObserver`
 * 监听 `document.head`，同一页面多个图表会产生 N 份重复回调；这里收敛为单例，
 * 仅在存在订阅者时启动，最后一个订阅者释放后停止。
 *
 * <p>观察的是「可能变化」而非具体值，版本号递增后由各图表自行重算令牌并比较。
 */
const version = ref(0);

let subscribers = 0;
let observer: MutationObserver | undefined;
let frame = 0;

function flush(): void {
  frame = 0;
  version.value += 1;
}

function bump(): void {
  if (frame) return;
  if (typeof requestAnimationFrame === "function") {
    frame = requestAnimationFrame(flush);
  } else {
    frame = setTimeout(flush, 0) as unknown as number;
  }
}

function start(): void {
  if (observer || typeof document === "undefined" || typeof MutationObserver === "undefined")
    return;
  observer = new MutationObserver(bump);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  observer.observe(document.head, { subtree: true, childList: true, characterData: true });
}

function stop(): void {
  observer?.disconnect();
  observer = undefined;
  if (!frame) return;
  if (typeof cancelAnimationFrame === "function") cancelAnimationFrame(frame);
  else clearTimeout(frame);
  frame = 0;
}

/** 当前主题版本号；变化即表示需要重新读取 CSS 令牌。 */
export const chartThemeVersion: Ref<number> = version;

/** 订阅主题变化；返回取消订阅函数。重复调用按引用计数管理。 */
export function subscribeChartTheme(): () => void {
  subscribers += 1;
  start();
  let active = true;
  return () => {
    if (!active) return;
    active = false;
    subscribers -= 1;
    if (subscribers <= 0) {
      subscribers = 0;
      stop();
    }
  };
}
