import { ref, watch } from "vue";
import { APP_STORAGE_PREFIX } from "@/config/site";

const STORAGE_KEY = `${APP_STORAGE_PREFIX}:code-wrap`;

/** 全站代码块共享的换行偏好，默认开启，关闭后按浏览器记忆。 */
export const codeWrap = ref(true);

if (typeof window !== "undefined") {
  try {
    codeWrap.value = window.localStorage.getItem(STORAGE_KEY) !== "0";
  } catch {
    codeWrap.value = true;
  }
  watch(codeWrap, (value) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, value ? "1" : "0");
    } catch {
      // 隐私模式下写入失败时只在当前会话生效
    }
  });
}
