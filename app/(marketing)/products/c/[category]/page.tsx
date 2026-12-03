import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { catalogQueryString, type CatalogSearchParams } from "@/lib/catalog";
import { getCatalogListing } from "@/lib/queries/catalog-listing";
import { CatalogBrowser } from "@/components/catalog/CatalogBrowser";
import { Breadcrumb } from "@/components/shared/Breadcrumb";
import { JsonLd } from "@/components/shared/JsonLd";
import { breadcrumbNode, itemListNode } from "@/lib/jsonld";
import { getSolutionsForCategory } from "@/lib/queries/solutions";
import { buildMetadata } from "@/lib/seo";

type Props = { params: Promise<{ category: string }>; searchParams: Promise<CatalogSearchParams> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { category } = await params;
  const { categoryRow: cat, canonical, page } = await getCatalogListing(catalogQueryString(await searchParams), category);
  if (!cat) notFound();
  const label = page > 1 ? ` — Halaman ${page}` : "";
  return buildMetadata({
    title: `${cat.name} — Katalog AV Komersial${label} | ACTA`,
    description: cat.description ?? `Perangkat kategori ${cat.name} yang ACTA rancang, pasang, dan integrasikan. Minta penawaran sesuai kebutuhan project.`,
    path: canonical,
  });
}

export default async function CategoryLandingPage({ params, searchParams }: Props) {
  const { category } = await params;
  const [listing, relatedSolutions] = await Promise.all([
    getCatalogListing(catalogQueryString(await searchParams), category), getSolutionsForCategory(category),
  ]);
  const { categoryRow: cat, products, categories, solutions, specDefs, state, page, pageItems, basePath } = listing;
  if (!cat) notFound();

  const jsonLd = [
    breadcrumbNode([
      { name: "Home", path: "/" },
      { name: "Katalog", path: "/products" },
      { name: cat.name ?? category, path: `/products/c/${category}` },
    ]),
    itemListNode(pageItems.filter((p) => p.slug).map((p) => ({ name: p.name ?? p.slug!, path: `/products/${p.slug}` }))),
  ];

  return (
    <>
      <JsonLd data={jsonLd} />
      <section className="container py-section">
        <Breadcrumb
          items={[
            { name: "Home", href: "/" },
            { name: "Katalog", href: "/products" },
            { name: cat.name ?? category },
          ]}
        />

        <header className="mt-6 max-w-3xl">
          <p className="mono-label text-accent-text">KATEGORI</p>
          <h1 className="display-xl mt-3 text-balance">{cat.name}</h1>
          {cat.description ? (
            <p className="body-lg mt-4 max-w-[56ch] text-muted-foreground">{cat.description}</p>
          ) : null}
        </header>

        {relatedSolutions.length > 0 ? (
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <span className="mono-label mr-1 text-muted-foreground">SOLUSI TERKAIT</span>
            {relatedSolutions.map((s) => (
              <Link
                key={s.slug}
                href={`/solutions/${s.slug}`}
                className="mono-label rounded-pill border border-border px-3 py-1 text-foreground transition-colors hover:border-foreground/40 hover:text-accent-text"
              >
                {s.name}
              </Link>
            ))}
          </div>
        ) : null}

        <div className="mt-10">
          <CatalogBrowser products={products} categories={categories} solutions={solutions} specDefs={specDefs}
            forcedCategory={category} basePath={basePath} state={state} page={page} />
        </div>
      </section>
    </>
  );
}
