---
"@tagtag/ui": minor
"@tagtag/core": minor
---

`ShellUserMenu` 新增 opt-in 的 `variant="panel"` 账户面板：身份头、2 列快捷入口、独立退出项与品牌页脚，入口数据由宿主提供；`ShellUserConfig` 同步支持 `email` / `panelItems` / `logout` / `footer`，侧栏、移动抽屉与门户顶栏共用同一份配置。`TagTagUser` 增加 `phone`，`useAuthStore` 增加 `updateProfile`，便于个人资料页回写当前会话。
