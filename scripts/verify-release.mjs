#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const registry = (process.env.NPM_REGISTRY ?? "https://registry.npmjs.org").replace(/\/$/, "");
const timeoutMs = Number(process.env.RELEASE_VERIFY_TIMEOUT_MS ?? 300_000);
const intervalMs = Number(process.env.RELEASE_VERIFY_INTERVAL_MS ?? 10_000);
const targets = ["core", "ui", "pro", "cli"];

const versionFlag = process.argv.indexOf("--version");
const version =
  versionFlag >= 0
    ? process.argv[versionFlag + 1]
    : JSON.parse(readFileSync(join(root, "packages", "core", "package.json"), "utf8")).version;

if (!version) {
  console.error("无法确定待校验版本，请传入 --version");
  process.exit(1);
}

function fail(message) {
  console.error(`  \u2716 ${message}`);
  process.exitCode = 1;
}

function pass(message) {
  console.log(`  \u2714 ${message}`);
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchJson(url) {
  const response = await fetch(url, { headers: { accept: "application/json" } });
  if (!response.ok) {
    throw new Error(`${response.status} ${response.statusText}`);
  }
  return response.json();
}

async function waitForPackage(target) {
  const url = `${registry}/@tagjs%2f${target}`;
  const deadline = Date.now() + timeoutMs;
  let lastError = "尚未查询";
  while (Date.now() < deadline) {
    try {
      const data = await fetchJson(url);
      const latest = data["dist-tags"]?.latest;
      const published = data.versions?.[version];
      if (latest === version && published) {
        return published;
      }
      lastError = `latest=${latest ?? "unknown"}，versions ${published ? "已有" : "缺少"} ${version}`;
    } catch (error) {
      lastError = error.message;
    }
    await sleep(intervalMs);
  }
  throw new Error(`等待 ${timeoutMs / 1000}s 超时：${lastError}`);
}

console.log(`校验 npm 发布：@tagjs/*@${version}（${registry}）`);

for (const target of targets) {
  const name = `@tagjs/${target}`;
  try {
    const published = await waitForPackage(target);
    const tarball = published.dist?.tarball;
    if (!tarball) {
      fail(`${name} 缺少 dist.tarball`);
      continue;
    }
    const response = await fetch(tarball, { method: "HEAD" });
    if (!response.ok) {
      fail(`${name} tarball 不可访问：${response.status}`);
      continue;
    }
    const size = Math.round((published.dist?.unpackedSize ?? 0) / 1024);
    pass(`${name}@${version} latest，tarball ${size} KB`);
  } catch (error) {
    fail(`${name}：${error.message}`);
  }
}

if (process.exitCode) {
  console.error("\n发布后校验失败");
  process.exit(process.exitCode);
}

console.log("\nnpm 发布校验通过");
