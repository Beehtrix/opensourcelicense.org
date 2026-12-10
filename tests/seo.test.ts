import { describe, expect, it } from "vitest";
import { INDEXABLE_LOCALES, isIndexableLocale, LOCALES } from "@/domain/locales";
import { inSitemap } from "@/domain/sitemap";

describe("indexable locales", () => {
  it("marks exactly the core locales as indexable", () => {
    expect([...INDEXABLE_LOCALES].sort()).toEqual(["de", "en", "es", "fr", "ja", "ko", "pt-br", "ru", "zh-cn", "zh-tw"]);
    for (const l of INDEXABLE_LOCALES) expect(isIndexableLocale(l)).toBe(true);
  });

  it("keeps every locale live but only indexable ones flagged", () => {
    expect(LOCALES.length).toBe(42);
    for (const l of LOCALES) expect(isIndexableLocale(l)).toBe((INDEXABLE_LOCALES as readonly string[]).includes(l));
  });

  it("rejects long-tail and unknown locales", () => {
    for (const l of ["hi", "fil", "zgh", "pt-pt", "kk", "xx", ""]) expect(isIndexableLocale(l)).toBe(false);
  });
});

describe("sitemap filter", () => {
  const included = [
    "https://opensourcelicense.org/",
    "https://opensourcelicense.org/licenses",
    "https://opensourcelicense.org/licenses/mit",
    "https://opensourcelicense.org/compare",
    "https://opensourcelicense.org/projects",
    "https://opensourcelicense.org/projects/redis",
    "https://opensourcelicense.org/projects/trends",
    "https://opensourcelicense.org/scenarios",
    "https://opensourcelicense.org/scenarios/saas",
    "https://opensourcelicense.org/de/licenses/mit",
    "https://opensourcelicense.org/ru/scenarios/saas",
    "https://opensourcelicense.org/zh-cn",
  ];
  const excluded = [
    // thin scenario x license cells
    "https://opensourcelicense.org/scenarios/saas/mit",
    "https://opensourcelicense.org/de/scenarios/saas/mit",
    "https://opensourcelicense.org/zh-tw/scenarios/saas/gpl-3.0",
    // long-tail locales
    "https://opensourcelicense.org/hi/licenses/mit",
    "https://opensourcelicense.org/fil",
    "https://opensourcelicense.org/pt-pt/projects/redis",
    // utility routes
    "https://opensourcelicense.org/r",
    "https://opensourcelicense.org/ja/r",
    "https://opensourcelicense.org/search",
    "https://opensourcelicense.org/ja/search",
    "https://opensourcelicense.org/chat",
    "https://opensourcelicense.org/de/chat",
    "https://opensourcelicense.org/check",
    "https://opensourcelicense.org/wizard",
    "https://opensourcelicense.org/404",
  ];

  it("keeps indexable pages", () => {
    for (const url of included) expect(inSitemap(url), url).toBe(true);
  });

  it("drops cells, utility routes and long-tail locales", () => {
    for (const url of excluded) expect(inSitemap(url), url).toBe(false);
  });

  it("accepts bare pathnames too", () => {
    expect(inSitemap("/licenses/mit")).toBe(true);
    expect(inSitemap("/hi/licenses/mit")).toBe(false);
    expect(inSitemap("/scenarios/saas/mit")).toBe(false);
  });
});
