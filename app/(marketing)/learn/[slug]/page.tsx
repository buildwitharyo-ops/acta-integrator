import type { Metadata } from "next";
import { draftMode } from "next/headers";
import { notFound, permanentRedirect } from "next/navigation";
import { ArticleBody } from "@/components/article/ArticleBody";
import { getArticleBySlug } from "@/lib/queries/articles";
import { getRedirectDestination } from "@/lib/queries/redirects";

export const metadata: Metadata = { robots: { index: false, follow: true } };

// Keep the authenticated CMS preview for archived content. The public Learn
// catalog serves its material at /learn/materi/[slug].
export default async function ArchivedLessonPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { isEnabled } = await draftMode();
  if (isEnabled) {
    const article = await getArticleBySlug("learn", slug, { preview: true });
    if (article) {
      return (
        <article className="container max-w-[72ch] py-section">
          <p className="mono-label text-accent-text">PRATINJAU ARSIP</p>
          <h1 className="display-lg mt-4 text-balance">{article.title}</h1>
          {article.excerpt && <p className="body-lg mt-4 text-muted-foreground">{article.excerpt}</p>}
          <div className="mt-10"><ArticleBody doc={article.body} /></div>
        </article>
      );
    }
  }

  const destination = await getRedirectDestination(`/learn/${slug}`);
  if (destination) permanentRedirect(destination);
  notFound();
}
