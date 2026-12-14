import { computed, ref } from "vue";
import { defineStore } from "pinia";

/** 授权等级，从低到高。 */
export type LicenseLevel = "community" | "pro" | "enterprise";

const LEVEL_ORDER: Record<LicenseLevel, number> = {
  community: 0,
  pro: 1,
  enterprise: 2,
};

/** 许可证载荷（真实场景由授权服务签名后下发）。 */
export interface LicensePayload {
  key: string;
  level: LicenseLevel;
  organization: string;
  seats: number;
  /** ISO 日期；null 表示永久。 */
  expiresAt: string | null;
  features: string[];
}

export interface LicenseState {
  payload: LicensePayload | null;
  status: "idle" | "checking" | "valid" | "expired" | "invalid";
  error: string | null;
}

/** 解码并校验许可证（骨架：base64 JSON，无签名校验）。 */
export function parseLicenseKey(key: string): LicensePayload {
  const normalized = key.trim().replace(/^tagtag_/, "");
  try {
    const json = atob(normalized.replace(/-/g, "+").replace(/_/g, "/"));
    const raw = JSON.parse(json) as Partial<LicensePayload>;
    if (!raw.level || !raw.organization) throw new Error("missing fields");
    return {
      key,
      level: raw.level,
      organization: raw.organization,
      seats: typeof raw.seats === "number" ? raw.seats : 1,
      expiresAt: raw.expiresAt ?? null,
      features: Array.isArray(raw.features) ? raw.features : [],
    };
  } catch {
    throw new Error("许可证格式无效");
  }
}

export function isExpired(payload: LicensePayload, now = Date.now()): boolean {
  if (!payload.expiresAt) return false;
  return new Date(payload.expiresAt).getTime() < now;
}

export function levelAtLeast(level: LicenseLevel, required: LicenseLevel): boolean {
  return LEVEL_ORDER[level] >= LEVEL_ORDER[required];
}

/** 功能开关：未授权时一律 false，供 UI 做优雅降级。 */
export function hasFeature(feature: string, payload: LicensePayload | null = null): boolean {
  if (!payload) return false;
  return payload.features.includes("*") || payload.features.includes(feature);
}

/**
 * 许可证 Store。
 *
 * <p>骨架实现把 key 解析放在本地；生产环境应改为调用授权服务校验并缓存结果，
 * 同时做离线宽限期（grace period）与心跳续期。
 */
export const useLicenseStore = defineStore("tagtag-license", () => {
  const payload = ref<LicensePayload | null>(null);
  const status = ref<LicenseState["status"]>("idle");
  const error = ref<string | null>(null);

  const level = computed<LicenseLevel>(() => payload.value?.level ?? "community");
  const valid = computed(() => status.value === "valid" && payload.value !== null);
  const organization = computed(() => payload.value?.organization ?? "Community");
  const seats = computed(() => payload.value?.seats ?? 0);

  function can(feature: string): boolean {
    if (!valid.value) return false;
    return hasFeature(feature, payload.value);
  }

  function clear(): void {
    payload.value = null;
    status.value = "idle";
    error.value = null;
  }

  async function activate(key: string): Promise<boolean> {
    status.value = "checking";
    error.value = null;
    try {
      const parsed = parseLicenseKey(key);
      if (isExpired(parsed)) {
        payload.value = parsed;
        status.value = "expired";
        error.value = "许可证已过期";
        return false;
      }
      payload.value = parsed;
      status.value = "valid";
      return true;
    } catch (err) {
      payload.value = null;
      status.value = "invalid";
      error.value = err instanceof Error ? err.message : "许可证无效";
      return false;
    }
  }

  return { payload, status, error, level, valid, organization, seats, can, activate, clear };
});

/** Pro 功能声明：集中登记，方便后台「授权」页展示。 */
export interface ProFeature {
  id: string;
  label: string;
  description: string;
  level: Exclude<LicenseLevel, "community">;
}

export const PRO_FEATURES: ProFeature[] = [
  {
    id: "theme.brand",
    label: "品牌主题",
    description: "上传 Logo、自定义字体与品牌色板",
    level: "pro",
  },
  {
    id: "audit.timeline",
    label: "操作审计",
    description: "全量操作留痕与可视化时间线",
    level: "pro",
  },
  {
    id: "collab.comments",
    label: "团队协作",
    description: "页面内评论、@提醒与审批",
    level: "pro",
  },
  {
    id: "plugin.private-registry",
    label: "私有模块仓库",
    description: "企业内部模块托管与分发",
    level: "enterprise",
  },
  {
    id: "identity.sso",
    label: "SSO / SCIM",
    description: "企业身份提供商同步与自动开通",
    level: "enterprise",
  },
  {
    id: "support.sla",
    label: "专属 SLA",
    description: "99.9% 可用性承诺与专属支持通道",
    level: "enterprise",
  },
];

export function featureAvailable(featureId: string, current: LicenseLevel): boolean {
  const feature = PRO_FEATURES.find((item) => item.id === featureId);
  if (!feature) return false;
  return levelAtLeast(current, feature.level);
}
