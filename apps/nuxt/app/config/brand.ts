import type { DeepPartial, TagTagConfig } from "@tagtag/core";
import { configureTagTag, readStorage, useTagTagConfig, writeStorage } from "@tagtag/core";
import { APP_ENV } from "./env";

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

function storageKey(): string {
  return `${useTagTagConfig().storagePrefix}:brand`;
}

export function defaultBrandSettings(): BrandSettings {
  return {
    adminTitle: APP_ENV.adminTitle,
    adminSubtitle: APP_ENV.adminSubtitle,
    titleSuffix: APP_ENV.titleSuffix,
    footerLeft: APP_ENV.footerLeft,
    footerRight: APP_ENV.footerRight,
  };
}

export function currentBrandSettings(): BrandSettings {
  const config = useTagTagConfig();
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
    const raw = readStorage(storageKey());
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

export function loadBrandOverrides(): void {
  const stored = readStored();
  if (Object.keys(stored).length) configureTagTag(toPatch(stored));
}

export function applyBrandSettings(settings: BrandSettings): void {
  writeStorage(storageKey(), JSON.stringify(settings));
  configureTagTag(toPatch(settings));
}
