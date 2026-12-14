import { existsSync } from "node:fs";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const distEntry = fileURLToPath(new URL("../../../packages/ui/dist/nuxt.js", import.meta.url));

if (!existsSync(distEntry)) {
  console.log("[postinstall] @tagtag/ui 尚未构建，跳过 nuxt prepare；dev / build 时会自动准备。");
  process.exit(0);
}

execSync("nuxt prepare", { stdio: "inherit" });
