---
"@tagtag/ui": patch
---

`Chart` 主题更新改为全局主题总线：所有图表实例共享一个 `MutationObserver`（订阅引用计数，首个实例启动、最后一个释放），替代每个实例各自监听 `document.head`；主题版本变化后仍由各实例重算令牌并用 `themesEqual` 去重。同时把 `option` 监听收敛为 `applyOption()`。纯内部优化，公开 API 不变。
