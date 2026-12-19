#!/usr/bin/env node
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const siteUrl = (process.env.SITE_URL || "https://ui.tagtag.cn").replace(/\/$/, "");
const routes = JSON.parse(readFileSync(join(root, "src", "data", "seo-routes.json"), "utf8"));
const outDir = join(root, process.env.SITEMAP_OUT_DIR || "dist");
const lastmod = new Date().toISOString().slice(0, 10);

const urls = routes
  .map(({ path, priority = "0.6" }) => {
    const loc = path === "/" ? `${siteUrl}/` : `${siteUrl}${path}`;
    return [
      "  <url>",
      `    <loc>${loc}</loc>`,
      `    <lastmod>${lastmod}</lastmod>`,
      "    <changefreq>weekly</changefreq>",
      `    <priority>${priority}</priority>`,
      "  </url>",
    ].join("\n");
  })
  .join("\n");

const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  urls,
  "</urlset>",
  "",
].join("\n");

mkdirSync(outDir, { recursive: true });
const outFile = join(outDir, "sitemap.xml");
writeFileSync(outFile, xml, "utf8");
console.log(`sitemap: ${routes.length} 条 URL -> ${outFile}`);
