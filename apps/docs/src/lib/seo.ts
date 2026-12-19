import { SITE } from "@/config/site";
import seoRoutes from "@/data/seo-routes.json";

interface SeoRoute {
  path: string;
  description: string;
  priority?: string;
}

const SEO_BY_PATH = new Map<string, SeoRoute>(
  (seoRoutes as SeoRoute[]).map((route) => [route.path, route]),
);

function upsertMeta(nameOrProperty: string, content: string, useProperty = false): void {
  const selector = useProperty
    ? `meta[property="${nameOrProperty}"]`
    : `meta[name="${nameOrProperty}"]`;
  let element = document.head.querySelector<HTMLMetaElement>(selector);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(useProperty ? "property" : "name", nameOrProperty);
    document.head.append(element);
  }
  element.setAttribute("content", content);
}

function upsertCanonical(href: string): void {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.append(link);
  }
  link.setAttribute("href", href);
}

function normalizePath(path: string): string {
  if (path.length > 1 && path.endsWith("/")) return path.slice(0, -1);
  return path;
}

/** 路由切换后同步 title / description / canonical / Open Graph / Twitter 卡片。 */
export function applyRouteSeo(path: string | null, title: string): void {
  if (typeof document === "undefined") return;

  upsertMeta("og:title", title, true);
  upsertMeta("twitter:title", title);

  if (!path) {
    upsertMeta("robots", "noindex, follow");
    return;
  }

  const normalized = normalizePath(path);
  const route = SEO_BY_PATH.get(normalized);
  const description = route?.description ?? SITE.description;
  const canonical = `${SITE.url}${normalized === "/" ? "/" : normalized}`;

  upsertMeta("description", description);
  upsertMeta("robots", "index, follow");
  upsertMeta("og:description", description, true);
  upsertMeta("og:url", canonical, true);
  upsertMeta("twitter:description", description);
  upsertCanonical(canonical);
}
