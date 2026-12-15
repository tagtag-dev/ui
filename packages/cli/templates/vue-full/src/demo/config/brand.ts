/**
 * 品牌设置：演示应用的后台标题 / 页脚等文案，持久化并写回 `configureTagTag`。
 *
 * <p>默认值由应用启动时通过 `loadBrandOverrides(defaults)` 注入，共享包本身
 * 不依赖具体构建环境（admin 的 env / Nuxt 的配置）。
 */
import {
  patchTagTagConfig,
  readStorage,
  storageKey,
  useTagTag,
  writeStorage,
  type DeepPartial,
  type TagTagConfig,
} from "@tagjs/core";

export interface BrandSettings {
  adminTitle: string;
  adminSubtitle: string;
  titleSuffix: string;
  footerLeft: string;
  footerRight: string;
}

const FIELDS = [
  "adminTitle",
  "adminSubtitle",
  "titleSuffix",
  "footerLeft",
  "footerRight",
] as const satisfies readonly (keyof BrandSettings)[];

let configuredDefaults: BrandSettings = {
  adminTitle: "TAGTAG ADMIN",
  adminSubtitle: "企业级管理后台",
  titleSuffix: "TAGTAG ADMIN",
  footerLeft: "TagTag Admin",
  footerRight: "Vue 3 · Nuxt UI",
};

function brandStorageKey(): string {
  return storageKey(useTagTag().config.storagePrefix, "brand");
}

/** 由应用启动时调用：写入本题默认品牌文案。 */
export function configureBrandDefaults(defaults: Partial<BrandSettings>): void {
  configuredDefaults = { ...configuredDefaults, ...defaults };
}

export function defaultBrandSettings(): BrandSettings {
  return { ...configuredDefaults };
}

export function currentBrandSettings(): BrandSettings {
  const config = useTagTag().config;
  return {
    adminTitle: config.adminTitle,
    adminSubtitle: config.adminSubtitle,
    titleSuffix: config.titleSuffix,
    footerLeft: config.footer.left,
    footerRight: config.footer.right,
  };
}

function readStored(): Partial<BrandSettings> {
  try {
    const raw = readStorage(brandStorageKey());
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const result: Partial<BrandSettings> = {};
    for (const field of FIELDS) {
      const value = parsed[field];
      if (typeof value === "string") result[field] = value;
    }
    return result;
  } catch {
    return {};
  }
}

function toPatch(settings: Partial<BrandSettings>): DeepPartial<TagTagConfig> {
  const patch: DeepPartial<TagTagConfig> = {};
  if (settings.adminTitle !== undefined) patch.adminTitle = settings.adminTitle;
  if (settings.adminSubtitle !== undefined) patch.adminSubtitle = settings.adminSubtitle;
  if (settings.titleSuffix !== undefined) patch.titleSuffix = settings.titleSuffix;
  if (settings.footerLeft !== undefined || settings.footerRight !== undefined) {
    patch.footer = {
      ...(settings.footerLeft !== undefined ? { left: settings.footerLeft } : {}),
      ...(settings.footerRight !== undefined ? { right: settings.footerRight } : {}),
    };
  }
  return patch;
}

/** 读取本地覆盖并应用到当前配置；传入 defaults 时同时更新默认品牌文案。 */
export function loadBrandOverrides(defaults?: Partial<BrandSettings>): void {
  if (defaults) configureBrandDefaults(defaults);
  const stored = readStored();
  if (Object.keys(stored).length) patchTagTagConfig(toPatch(stored));
}

export function applyBrandSettings(settings: BrandSettings): void {
  writeStorage(brandStorageKey(), JSON.stringify(settings));
  patchTagTagConfig(toPatch(settings));
}
