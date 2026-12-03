import { cache } from "react";
import { notFound, permanentRedirect } from "next/navigation";
import { applyFilters, buildQuery, CATALOG_PAGE_SIZE, catalogPageHref, parseFilters } from "@/lib/catalog";
import { getCatalogProducts, getProductCategories, getSpecDefinitions } from "@/lib/queries/products";
import { getSolutions } from "@/lib/queries/solutions";

// The page and generateMetadata share exactly the same filtered results and page boundaries.
export const getCatalogListing = cache(async (query: string, category?: string) => {
  const params = new URLSearchParams(query);
  const basePath = category ? `/products/c/${category}` : "/products";
  const pageParam = params.get("page");
  if (pageParam !== null && (params.getAll("page").length !== 1 || !/^[1-9]\d*$/.test(pageParam))) notFound();
  const page = Number(pageParam ?? 1);
  if (!Number.isSafeInteger(page)) notFound();
  if (pageParam === "1") permanentRedirect(catalogPageHref(basePath, query, 1));

  const [allProducts, allCategories, allSolutions, specDefs] = await Promise.all([
    getCatalogProducts(), getProductCategories(), getSolutions(), getSpecDefinitions(),
  ]);
  const categoryRow = allCategories.find((item) => item.slug === category);
  if (category && !categoryRow) notFound();
  // A category page never switches categories in-place. Avoid sending unrelated product specs to its client.
  const products = category ? allProducts.filter((product) => product.category_slug === category) : allProducts;
  const categories = allCategories.filter((c) => c.slug && c.name).map((c) => ({ slug: c.slug!, name: c.name! }));
  const solutions = allSolutions.filter((s) => s.id && s.slug && s.name).map((s) => ({ id: s.id!, slug: s.slug!, name: s.name! }));
  const specKeys = new Set(specDefs.filter((d) => d.is_filterable && d.key).map((d) => d.key!));
  const state = parseFilters(params, specKeys);
  if (category) state.category = category;
  const results = applyFilters(products, state, {
    solutionSlugToId: new Map(solutions.map((s) => [s.slug, s.id])),
    specDefsByKey: new Map(specDefs.filter((d) => d.key).map((d) => [d.key!, d])),
  });
  const pageCount = Math.max(1, Math.ceil(results.length / CATALOG_PAGE_SIZE));
  if (page > pageCount) notFound();
  const start = (page - 1) * CATALOG_PAGE_SIZE;
  const pageItems = results.slice(start, start + CATALOG_PAGE_SIZE);
  const filterQuery = buildQuery(category ? { ...state, category: null } : state);
  const canonical = catalogPageHref(basePath, "", filterQuery ? 1 : page);
  return { products, categories, solutions, specDefs, state, page, basePath, categoryRow, canonical, pageItems };
});
