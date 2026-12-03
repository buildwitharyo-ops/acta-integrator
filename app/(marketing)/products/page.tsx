import type { Metadata } from "next";
import Link from "next/link";
import { catalogQueryString, type CatalogSearchParams } from "@/lib/catalog";
import { getCatalogListing } from "@/lib/queries/catalog-listing";
import { CatalogBrowser } from "@/components/catalog/CatalogBrowser";
import { JsonLd } from "@/components/shared/JsonLd";
import { MeterDivider } from "@/components/shared/MeterDivider";
import { breadcrumbNode, itemListNode } from "@/lib/jsonld";
import { getPageSections } from "@/lib/queries/pages";
import { buildMetadata } from "@/lib/seo";

type Props = { searchParams: Promise<CatalogSearchParams> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { canonical, page } = await getCatalogListing(catalogQueryString(await searchParams));
  const label = page > 1 ? ` — Halaman ${page}` : "";
  return buildMetadata({
    title: `Katalog Produk AV Komersial — Display, Audio, Conferencing${label} | ACTA`,
    description: "Perangkat audio visual yang ACTA rancang, pasang, dan integrasikan — bukan toko online. Telusuri per kategori dan minta penawaran sesuai kebutuhan project.",
    path: canonical,
  });
}

export default async function ProductsHubPage({ searchParams }: Props) {
  const [listing, sections] = await Promise.all([
    getCatalogListing(catalogQueryString(await searchParams)), getPageSections("catalog_hub"),
  ]);
  const { products, categories, solutions, specDefs, state, page, pageItems } = listing;
  const intro = (sections["intro"] ?? {}) as { eyebrow?: string; headline?: string; subheadline?: string };

  const jsonLd = [
    breadcrumbNode([
      { name: "Home", path: "/" },
      { name: "Katalog", path: "/products" },
    ]),
    itemListNode(pageItems.filter((p) => p.slug).map((p) => ({ name: p.name ?? p.slug!, path: `/products/${p.slug}` }))),
  ];

  return (
    <>
      <JsonLd data={jsonLd} />
      <section className="container py-section">
        <header className="max-w-3xl">
          <p className="mono-label text-accent-text">{intro.eyebrow ?? "KATALOG PRODUK"}</p>
          <h1 className="display-xl mt-4 text-balance">{intro.headline ?? "Professional Gear, Curated by Need."}</h1>
          <p className="body-lg mt-5 max-w-[56ch] text-muted-foreground">
            {intro.subheadline ??
              "Perangkat yang kami rancang, pasang, dan integrasikan — bukan toko online. Minta penawaran untuk konfigurasi lengkap sesuai kebutuhan ruang Anda."}
          </p>
        </header>

        <MeterDivider annotation="CATALOG" className="mt-8" />

        <div className="mt-10">
          <CatalogBrowser products={products} categories={categories} solutions={solutions} specDefs={specDefs} state={state} page={page} />
        </div>

        <nav aria-label="Katalog per kategori" className="mt-12 border-t border-border pt-5">
          <h2 className="mono-label text-muted-foreground">Katalog per kategori</h2>
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {categories.map((category) => (
              <li key={category.slug}>
                <Link href={`/products/c/${category.slug}`} className="text-accent-text hover:underline">{category.name}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </section>
    </>
  );
}
