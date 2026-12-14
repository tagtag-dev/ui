import { readFileSync } from "node:fs";
import { describe, expect, it } from "vite-plus/test";

interface PackageManifest {
  style?: string;
  exports?: Record<string, string | Record<string, string>>;
}

const pkg = JSON.parse(readFileSync("package.json", "utf8")) as PackageManifest;

function readStyleEntry(): string {
  return readFileSync("src/styles/entry.css", "utf8");
}

describe("样式入口", () => {
  it("裸导入、顶层 style 与显式子路径指向同一个文件", () => {
    const root = (pkg.exports?.["."] ?? {}) as Record<string, string>;

    expect(pkg.style).toBe("./src/styles/entry.css");
    expect(root.style).toBe("./src/styles/entry.css");
    expect(pkg.exports?.["./styles.css"]).toBe("./src/styles/entry.css");
  });

  it("入口按顺序引入 Tailwind、Nuxt UI 与设计令牌", () => {
    const lines = readStyleEntry()
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    expect(lines[0]).toBe('@import "tailwindcss";');
    expect(lines[1]).toBe('@import "@nuxt/ui";');
    expect(lines[2]).toBe('@import "./main.css";');
  });
});
