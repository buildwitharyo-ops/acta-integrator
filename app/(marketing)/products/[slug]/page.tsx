import type { Metadata } from "next";
import { draftMode } from "next/headers";
import { notFound, permanentRedirect } from "next/navigation";
import { ArticleCard } from "@/components/shared/ArticleCard";
import { Breadcrumb } from "@/components/shared/Breadcrumb";
import { JsonLd } from "@/components/shared/JsonLd";
import { ImplementationExamples } from "@/components/catalog/ImplementationExamples";
import { ProductCard } from "@/components/catalog/ProductCard";
import { ProductCtaPanel } from "@/components/catalog/ProductCtaPanel";
import { ProductGallery, type GalleryImage } from "@/components/catalog/ProductGallery";
import { SpecTable } from "@/components/catalog/SpecTable";
import { breadcrumbNode, productNode } from "@/lib/jsonld";
import { mediaUrl } from "@/lib/media";
import { getRelatedArticlesForProduct } from "@/lib/queries/articles";
import { getRedirectDestination } from "@/lib/queries/redirects";
import {
  getProductBySlug,
  getProductCategories,
  getProductImplementation,
  getProducts,
  getPublishedProductDetail,
  getSimilarProducts,
} from "@/lib/queries/products";
import { getSiteSettings } from "@/lib/queries/settings";
import { buildMetadata } from "@/lib/seo";

type Params = { slug: string };

export async function generateStaticParams() {
  const products = await getProducts();
  return products.filter((p) => p.slug).map((p) => ({ slug: p.slug! }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getPublishedProductDetail(slug);
  if (!product) return {};
  // OG image comes from ./opengraph-image.tsx (branded template + product photo) — no ogImage here.
  return buildMetadata({
    title: product.seo_title ?? `${product.name} — ${product.brand_name} | Katalog ACTA`,
    description: product.seo_description ?? product.short_spec ?? product.suitable_for ?? undefined,
    path: `/products/${slug}`,
  });
}

export default async function ProductDetailPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const { isEnabled: preview } = await draftMode();
  const product = await getProductBySlug(slug, { preview });

  if (!product) {
    const dest = await getRedirectDestination(`/products/${slug}`);
    if (dest) permanentRedirect(dest);
    notFound();
  }

  const [similar, articles, implementation, categories, settings] = await Promise.all([
    getSimilarProducts(slug),
    product.brand_slug && product.category_slug
      ? getRelatedArticlesForProduct(product.brand_slug, product.category_slug)
      : Promise.resolve([]),
    getProductImplementation(slug),
    getProductCategories(),
    getSiteSettings(),
  ]);

  const categoryName = product.category_slug
    ? categories.find((c) => c.slug === product.category_slug)?.name ?? null
    : null;

  const galleryImages: GalleryImage[] = (product.images ?? [])
    .map((img): GalleryImage | null => {
      const url = mediaUrl({ storage_path: img.storage_path, external_url: img.external_url });
      return url ? { url, alt: img.alt ?? product.name ?? "", annotation: img.image_annotation ?? null } : null;
    })
    .filter((g): g is GalleryImage => g !== null);

  const platforms =
    product.specs?.find((s) => s.key === "certified_platforms")?.value_options ?? [];

  const claim = settings?.claim_verified ? settings.response_claim ?? null : null;

  const jsonLd = [
    breadcrumbNode([
      { name: "Home", path: "/" },
      { name: "Katalog", path: "/products" },
      ...(categoryName && product.category_slug
        ? [{ name: categoryName, path: `/products/c/${product.category_slug}` }]
        : []),
      { name: product.name ?? slug, path: `/products/${slug}` },
    ]),
    productNode({
      name: product.name ?? slug,
      brand: product.brand_name,
      images: galleryImages.map((g) => g.url),
      description: product.seo_description ?? product.short_spec,
      category: categoryName,
      path: `/products/${slug}`,
    }),
  ];

  return (
    <>
      <JsonLd data={jsonLd} />
      <section className="container pb-28 pt-3 lg:pb-16">
        <Breadcrumb
          className="max-md:[&_li:last-child]:min-w-0 max-md:[&_li:last-child_span]:truncate"
          items={[
            { name: "Home", href: "/" },
            { name: "Katalog", href: "/products" },
            ...(categoryName && product.category_slug
              ? [{ name: categoryName, href: `/products/c/${product.category_slug}` }]
              : []),
            { name: product.name ?? slug },
          ]}
        />

        <div className="mt-5 grid gap-8 lg:grid-cols-[minmax(0,1fr)_16rem] lg:items-start xl:grid-cols-[minmax(0,1fr)_19rem]">
          <div className="min-w-0 space-y-10 lg:space-y-12">
            <div className="grid items-start gap-5 md:grid-cols-[minmax(0,42%)_minmax(0,1fr)] md:gap-7 xl:gap-9">
              <ProductGallery key={slug} images={galleryImages} productName={product.name ?? "Produk"} />
              <header className="min-w-0">
                {product.brand_name ? <p className="mono-label text-accent-text">{product.brand_name}</p> : null}
                <h1 className="display-md mt-2 break-words text-balance">{product.name}</h1>
                {product.suitable_for ? (
                  <p className="body-md mt-3 text-muted-foreground">{product.suitable_for}</p>
                ) : null}
                {platforms.length > 0 ? (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {platforms.map((p) => (
                      <span key={p} className="mono-label rounded-pill border border-border px-2.5 py-1 text-foreground">
                        {p}
                      </span>
                    ))}
                  </div>
                ) : null}
                {product.short_spec && product.short_spec !== product.suitable_for ? (
                  <div className="mt-5 border-t border-border pt-4">
                    <p className="mono-label text-muted-foreground">Spesifikasi singkat</p>
                    <p className="body-md mt-2">{product.short_spec}</p>
                  </div>
                ) : null}
                {product.specs?.length ? (
                  <a href="#spesifikasi" className="body-sm mt-3 inline-flex min-h-11 items-center font-medium text-accent-text underline underline-offset-4">
                    Lihat spesifikasi lengkap
                  </a>
                ) : null}
              </header>
            </div>
            <SpecTable specs={product.specs ?? []} brandName={product.brand_name} sourceUrl={product.spec_source_url} />
            <ImplementationExamples projects={implementation} />

            {similar.length > 0 ? (
              <section>
                <h2 className="display-md">Unit Serupa</h2>
                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {similar.map((p) => (
                    <ProductCard
                      key={p.id}
                      product={{ ...p, category_name: categoryName }}
                      showCompare
                      showQuoteCta
                      sizes="(min-width: 1280px) 20vw, (min-width: 640px) 40vw, 90vw"
                    />
                  ))}
                </div>
              </section>
            ) : null}

            {articles.length > 0 ? (
              <section>
                <h2 className="display-md">Artikel Terkait</h2>
                <div className="mt-6 grid gap-4 md:grid-cols-3">
                  {articles.map((a) => (
                    <ArticleCard key={a.id} article={a} />
                  ))}
                </div>
              </section>
            ) : null}
          </div>

          <ProductCtaPanel
            productName={product.name ?? "produk ini"}
            brandName={product.brand_name}
            slug={slug}
            claim={claim}
          />
        </div>
      </section>
    </>
  );
}
