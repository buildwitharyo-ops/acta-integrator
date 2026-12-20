import type { MetadataRoute } from "next";
import { LEARN_LAUNCH_MIN_LESSONS } from "@/lib/learn/noindex";
import { materialHref, materials } from "@/lib/learn/studio";
import { getArticles } from "@/lib/queries/articles";
import { getProductCategories, getProducts } from "@/lib/queries/products";
import { getSolutions } from "@/lib/queries/solutions";
import { SITE_URL } from "@/lib/site-url";

// Dynamic sitemap (03 §7.4). All entries are PUBLISHED-only — the v_* views used by these queries
// each filter status='published', so drafts can never appear. /admin, /api, and /products/compare
// are excluded (noindex, per robots.ts). lastModified comes from each row's updated_at.
//
// No `changeFrequency`, no `priority` (04 §17.0 P0-5): Google ignores both. They are self-reported
// claims a site can set to anything, so they carry no signal and only invite drift between what the
// XML asserts and what the rows actually do. `lastModified` stays exactly as it is — it reads real
// row timestamps (updated_at, falling back to published_at), which is precisely why it is trusted.
// Entries with no timestamp to report (static routes, category hubs whose view exposes no updated_at)
// emit a bare <loc> rather than a fabricated date.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [solutions, products, categories, news] = await Promise.all([
    getSolutions(),
    getProducts(),
    getProductCategories(),
    getArticles("news"),
  ]);

  const url = (path: string) => `${SITE_URL}${path}`;
  const mod = (d?: string | null) => (d ? new Date(d) : undefined);

  const staticEntries: MetadataRoute.Sitemap = [
    { url: url("/") },
    { url: url("/solutions") },
    { url: url("/products") },
    { url: url("/news") },
    { url: url("/contact") },
    { url: url("/about") },
    { url: url("/privasi") },
    { url: url("/plan") },
  ];

  const solutionEntries: MetadataRoute.Sitemap = solutions
    .filter((s) => s.slug)
    .map((s) => ({ url: url(`/solutions/${s.slug}`), lastModified: mod(s.updated_at) }));

  const categoryEntries: MetadataRoute.Sitemap = categories
    .filter((c) => c.slug)
    .map((c) => ({ url: url(`/products/c/${c.slug}`) }));

  const productEntries: MetadataRoute.Sitemap = products
    .filter((p) => p.slug)
    .map((p) => ({ url: url(`/products/${p.slug}`), lastModified: mod(p.updated_at) }));

  const newsEntries: MetadataRoute.Sitemap = news
    .filter((a) => a.slug)
    .map((a) => ({ url: url(`/news/${a.slug}`), lastModified: mod(a.updated_at ?? a.published_at) }));

  const learnEntries: MetadataRoute.Sitemap = materials.length >= LEARN_LAUNCH_MIN_LESSONS
    ? [{ url: url("/learn") }, ...materials.map(item => ({ url: url(materialHref(item.slug)) }))]
    : [];

  return [
    ...staticEntries,
    ...solutionEntries,
    ...categoryEntries,
    ...productEntries,
    ...newsEntries,
    ...learnEntries,
  ];
}
