# 权限

权限码与角色来自 `useAuthStore()`；`*` 表示全量权限，除此之外按字符串精确匹配（没有 `user:*` 这种前缀通配）。

## v-permission

不满足时给元素加 `display:none`，元素仍在 DOM；权限变化后自动重新判定。

```vue
<UButton v-permission="'user:create'" label="新建" />
<UButton v-permission="['user:update', 'user:delete']" label="编辑" />
<!-- 任一 -->
<UButton v-permission:all="['user:update', 'user:delete']" label="批量操作" />
<!-- 全部 -->
<UButton v-permission="{ role: 'ADMIN' }" label="管理入口" />
<!-- 角色 -->
```

- 参数 `:all` 切换为「全部命中」；对象写法可同时约束 `permission` / `role`，两者取交集。
- 由 `@tagjs/ui/vue-plugin` 默认注册；`createTagTagApp({ permission: false })` 可关闭。
- Nuxt 由 `@tagjs/ui/nuxt` 注册，可用模块选项 `permission` 控制。

## Can

不产生 DOM：命中时渲染默认插槽，否则渲染 `#fallback`。

```vue
<Can :permission="['user:export']" mode="all">
  <UButton label="导出" />
  <template #fallback>无导出权限</template>
</Can>

<Can role="ADMIN">
  <AdminPanel />
</Can>
```

| 属性         | 类型                 | 默认    | 说明                                 |
| ------------ | -------------------- | ------- | ------------------------------------ |
| `permission` | `string \| string[]` | —       | 权限码                               |
| `role`       | `string \| string[]` | —       | 角色；与 `permission` 同时传时取交集 |
| `mode`       | `"any" \| "all"`     | `"any"` | 多条件匹配方式                       |
| `reverse`    | `boolean`            | `false` | 反转判定（不具备时渲染默认插槽）     |

- 无权限时渲染 `#fallback` 插槽；组件本身不产生 DOM，也不接受 `ui` / `class`。

## usePermission

```ts
import { usePermission } from "@tagjs/core";

const { can, canAccessAdmin, roles, permissions } = usePermission();
can(["user:update", "user:create"], "all");
can({ role: "ADMIN", permission: "user:read" }); // 交集
```

## useAuthStore

```ts
const auth = useAuthStore();
auth.hasPermission("user:read"); // * 与精确匹配
auth.hasRole("ADMIN");
auth.canAccessAdmin;
```

- `canAccessAdmin`：角色含 `ADMIN` / `SUPER_ADMIN` 或权限含 `*`。
- 路由级权限用 `meta.permission`，由 `createTagTagRouter` 统一校验。

## 选择建议

- 需要隐藏布局占位用 `Can`；需要保留布局（如表格行内按钮）用 `v-permission`。
- 逻辑分支用 `usePermission().can()` 或 `useAuthStore().hasPermission()`。
- 纯函数判定可用 `matchAccess(checker, rule, mode)`，便于单测与在非组件环境复用。
