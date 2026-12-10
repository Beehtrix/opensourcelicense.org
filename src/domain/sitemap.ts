/**
 * Sitemap URL filter shared by astro.config.mjs and the unit tests. Only
 * high-value pages in INDEXABLE_LOCALES are submitted: thin scenario x license
 * cells, interactive utility routes, and long-tail locales are excluded (they
 * still exist for visitors; main.astro marks them noindex).
 * Keep it free of Node APIs and of imports beyond ./locales: astro.config.mjs
 * loads this file before the Vite "@/" alias exists.
 */
import { DEFAULT_LOCALE, isIndexableLocale, LOCALES, type Locale } from "./locales";

/** Utility/robot routes that exist but stay out of the sitemap. */
const EXCLUDED_PATHS = new Set(["/r", "/search", "/chat", "/check", "/wizard", "/404"]);

/** Scenario x license cell pages: "/scenarios/<id>/<slug>". */
const CELL_PATH = /^\/scenarios\/[^/]+\/[^/]+$/;

/**
 * Strip a non-default locale prefix: "/ja/licenses/mit" -> "/licenses/mit".
 * The default locale has no URL prefix (prefixDefaultLocale: false).
 */
function stripPrefix(pathname: string): { locale: Locale; path: string } {
  const m = pathname.match(/^\/([a-z]{2,3}(?:-[a-z]{2})?)(\/.*|$)/);
  if (m && m[1] !== DEFAULT_LOCALE && (LOCALES as readonly string[]).includes(m[1]))
    return { locale: m[1] as Locale, path: m[2] || "/" };
  return { locale: DEFAULT_LOCALE, path: pathname || "/" };
}

/** True when a URL (absolute or a pathname) belongs in the XML sitemap. */
export function inSitemap(page: string): boolean {
  const pathname = page.includes("://") ? new URL(page).pathname : page;
  const { locale, path } = stripPrefix(pathname.replace(/\/+$/, "") || "/");
  return isIndexableLocale(locale) && !EXCLUDED_PATHS.has(path) && !CELL_PATH.test(path);
}
