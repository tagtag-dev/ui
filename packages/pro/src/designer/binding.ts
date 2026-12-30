import { leafFields } from "./operations";
import type { DesignField, FormBinding, FormFieldAccess, FormSchemaV1 } from "./types";

function applyAccess(field: DesignField, access: FormFieldAccess | undefined): void {
  if (!access) return;
  switch (access) {
    case "hidden":
      field.visible = false;
      break;
    case "readonly":
      field.disabled = true;
      break;
    case "required":
      field.required = true;
      break;
    case "visible":
      break;
  }
}

/**
 * 应用节点表单绑定，返回新的 Schema（不修改入参）。
 *
 * <p>权限以字段 `name` 为键——设计期 `key` 在导出时会被剥离，不能作为持久化标识。
 * `readonly` 模式会把全部字段置为禁用，其余权限按 `permissions` 逐字段覆盖。
 */
export function applyFormBinding(schema: FormSchemaV1, binding?: FormBinding): FormSchemaV1 {
  if (!binding) return schema;
  const cloned = JSON.parse(JSON.stringify(schema)) as FormSchemaV1;
  const permissions = binding.permissions ?? {};
  for (const field of leafFields(cloned.fields)) {
    if (binding.mode === "readonly") field.disabled = true;
    applyAccess(field, permissions[field.name]);
  }
  return cloned;
}
