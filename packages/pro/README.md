# @tagtag/pro

TagTag Framework 的**商业增强层**。通过许可证机制在开源 Core / UI / Admin 之上叠加企业能力，不侵入开源代码。

## 能力规划

| 能力                | Community | Pro | Enterprise |
| ------------------- | :-------: | :-: | :--------: |
| 核心框架 / AppShell |    ✅     | ✅  |     ✅     |
| 高级主题与品牌定制  |     —     | ✅  |     ✅     |
| 操作审计与水印      |     —     | ✅  |     ✅     |
| 团队协作与评论      |     —     | ✅  |     ✅     |
| 私有模块仓库        |     —     |  —  |     ✅     |
| SSO / SCIM 同步     |     —     |  —  |     ✅     |
| SLA 与专属支持      |     —     |  —  |     ✅     |

## 使用

```ts
import { useLicenseStore, hasFeature } from "@tagtag/pro";

const license = useLicenseStore();
await license.activate(licenseKey);

if (hasFeature("audit.timeline")) {
  // 渲染审计时间线
}
```

> 当前为骨架实现：许可证校验默认走本地签名解析，接入商业授权服务后由 `activate()` 远程校验替换。

详见仓库根目录 `BUSINESS-GOALS.md`。
