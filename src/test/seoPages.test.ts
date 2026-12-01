import { readFileSync } from "fs";
import path from "path";
import { describe, expect, it } from "vitest";
import { SEO_PAGES, buildRouteHtml } from "@/lib/seoPages";

const indexHtml = readFileSync(path.resolve(__dirname, "../../index.html"), "utf8");
const canonicals = (html: string) =>
  [...html.matchAll(/<link\s+rel="canonical"\s+href="([^"]*)"/g)].map((m) => m[1]);

describe("static HTML for each public page", () => {
  it.each(Object.values(SEO_PAGES))("$path names itself as the original, not the home page", (page) => {
    const html = buildRouteHtml(indexHtml, page);
    expect(canonicals(html)).toEqual([`https://kogtistudio.by${page.path}`]);
    expect(html).toContain(`<meta property="og:url" content="https://kogtistudio.by${page.path}" />`);
  });

  it("gives every page a title different from the home page and from each other", () => {
    const homeTitle = indexHtml.match(/<title>(.*?)<\/title>/)?.[1];
    const titles = Object.values(SEO_PAGES).map(
      (page) => buildRouteHtml(indexHtml, page).match(/<title>(.*?)<\/title>/)?.[1],
    );
    expect(titles).not.toContain(homeTitle);
    expect(new Set(titles).size).toBe(titles.length);
  });

  it("keeps the home page pointing at itself", () => {
    expect(canonicals(indexHtml)).toEqual(["https://kogtistudio.by/"]);
  });
});
