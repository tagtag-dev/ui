import { computed, reactive, ref, toRaw, type ComputedRef, type Ref } from "vue";

/** 单条校验错误，与 Nuxt UI `UForm` 的 `{ name, message }` 形状一致。 */
export interface FormIssue {
  name: string;
  message: string;
}

type StandardSchemaPathSegment = PropertyKey | { key: PropertyKey };

/** Standard Schema（zod / valibot / arktype 等）的最小结构约定。 */
export interface StandardSchemaIssue {
  message: string;
  path?: readonly StandardSchemaPathSegment[];
}

export interface FormSchema {
  "~standard": {
    validate: (
      value: unknown,
    ) =>
      | { value: unknown; issues?: undefined }
      | { issues: readonly StandardSchemaIssue[] }
      | Promise<
          { value: unknown; issues?: undefined } | { issues: readonly StandardSchemaIssue[] }
        >;
  };
}

export interface UseFormOptions<T extends object> {
  /** 初始值；传函数可延迟生成（适合工厂/日期等）。 */
  initial: T | (() => T);
  /** Standard Schema 校验器（与 `UForm` 的 `schema` 同一套）。 */
  schema?: FormSchema;
  /** 自定义校验函数，追加在 schema 结果之后。 */
  validator?: (state: T) => FormIssue[] | Promise<FormIssue[]>;
  /** 校验通过后的提交逻辑。 */
  onSubmit?: (state: T) => void | Promise<void>;
  /** 提交成功后是否重置为初始值。 */
  resetOnSubmit?: boolean;
}

export interface UseFormReturn<T extends object> {
  /** 可变的表单状态（reactive）。 */
  state: T;
  errors: Ref<FormIssue[]>;
  /** `{ 字段名: 首条错误 }`，便于字段级展示。 */
  errorMap: ComputedRef<Record<string, string>>;
  submitting: Ref<boolean>;
  /** 与初始值比较（JSON 快照，适合普通可序列化表单）。 */
  isDirty: ComputedRef<boolean>;
  validate: () => Promise<boolean>;
  /** 供 `UForm` 的 `:validate` 使用，返回 `{ name, message }[]`。 */
  toValidator: (state: unknown) => Promise<FormIssue[]>;
  /** 校验 → 提交；校验失败返回 false。 */
  handleSubmit: (event?: { preventDefault?: () => void }) => Promise<boolean>;
  reset: () => void;
  setValues: (patch: Partial<T>) => void;
  setErrors: (issues: FormIssue[]) => void;
  clearErrors: () => void;
}

function clone<T>(value: T): T {
  try {
    return structuredClone(value);
  } catch {
    return JSON.parse(JSON.stringify(value)) as T;
  }
}

function snapshot(value: unknown): string {
  try {
    return JSON.stringify(value);
  } catch {
    return "";
  }
}

function issueName(path?: readonly StandardSchemaPathSegment[]): string {
  if (!path || path.length === 0) return "";
  return path
    .map((segment) =>
      typeof segment === "object" && segment !== null ? String(segment.key) : String(segment),
    )
    .join(".");
}

function normalizeIssues(issues: readonly StandardSchemaIssue[]): FormIssue[] {
  return issues.map((issue) => ({ name: issueName(issue.path), message: issue.message }));
}

/**
 * 无渲染表单控制器：状态、校验、脏检查、提交生命周期与重置。
 *
 * <p>与 `Form` / `FormDialog` 解耦：它不知道 DOM，也不依赖 zod —— 传入 Standard
 * Schema 即可复用 Nuxt UI 的同一套校验；没有 schema 时也能只做状态管理与提交。
 * 把 `state`、`toValidator` 交给 `Form`，把 `submitting` 交给按钮即可完成闭环。
 */
export function useForm<T extends object>(options: UseFormOptions<T>): UseFormReturn<T> {
  const initialValue = typeof options.initial === "function" ? options.initial() : options.initial;
  const initialSnapshot = ref(snapshot(clone(initialValue)));

  const state = reactive(clone(initialValue)) as T;
  const errors = ref<FormIssue[]>([]);
  const submitting = ref(false);

  const errorMap = computed<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    for (const issue of errors.value) {
      if (issue.name && !map[issue.name]) map[issue.name] = issue.message;
    }
    return map;
  });

  const isDirty = computed(() => snapshot(state) !== initialSnapshot.value);

  async function collect(target: T): Promise<FormIssue[]> {
    const issues: FormIssue[] = [];
    if (options.schema) {
      const result = await options.schema["~standard"].validate(target);
      if ("issues" in result && result.issues) issues.push(...normalizeIssues(result.issues));
    }
    if (options.validator) issues.push(...(await options.validator(target)));
    return issues;
  }

  async function validate(): Promise<boolean> {
    const target = toRaw(state) as T;
    errors.value = await collect(target);
    return errors.value.length === 0;
  }

  async function toValidator(target: unknown): Promise<FormIssue[]> {
    return collect(target as T);
  }

  async function handleSubmit(event?: { preventDefault?: () => void }): Promise<boolean> {
    event?.preventDefault?.();
    if (submitting.value) return false;
    const ok = await validate();
    if (!ok) return false;
    submitting.value = true;
    try {
      await options.onSubmit?.(toRaw(state) as T);
      if (options.resetOnSubmit) reset();
      return true;
    } finally {
      submitting.value = false;
    }
  }

  function reset(): void {
    const fresh = clone(initialValue);
    const mutable = state as unknown as Record<string, unknown>;
    for (const key of Object.keys(mutable)) {
      if (!(key in fresh)) delete mutable[key];
    }
    Object.assign(mutable, fresh);
    errors.value = [];
  }

  function setValues(patch: Partial<T>): void {
    Object.assign(state as unknown as Record<string, unknown>, patch);
  }

  function setErrors(issues: FormIssue[]): void {
    errors.value = [...issues];
  }

  function clearErrors(): void {
    errors.value = [];
  }

  return {
    state,
    errors,
    errorMap,
    submitting,
    isDirty,
    validate,
    toValidator,
    handleSubmit,
    reset,
    setValues,
    setErrors,
    clearErrors,
  };
}
