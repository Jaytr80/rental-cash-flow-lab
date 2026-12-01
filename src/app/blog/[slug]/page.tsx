import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AUTHOR, SITE_ORIGIN, formatDate, getArticle, getArticles } from "@/lib/articles";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getArticles().map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) return {};
  return {
    title: article.title,
    description: article.description,
    authors: [{ name: AUTHOR }],
    alternates: { canonical: article.canonical },
    openGraph: {
      type: "article",
      title: article.title,
      description: article.description,
      url: article.pageUrl,
      siteName: "Rental Cash Flow Lab",
      publishedTime: article.date,
      authors: [AUTHOR],
      images: [`${SITE_ORIGIN}/brand/logo.png`],
    },
  };
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) notFound();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: article.description,
    datePublished: article.date,
    url: article.pageUrl,
    mainEntityOfPage: article.pageUrl,
    author: { "@type": "Person", name: AUTHOR },
    publisher: {
      "@type": "Organization",
      name: "Rental Cash Flow Lab",
      url: SITE_ORIGIN,
      logo: { "@type": "ImageObject", url: `${SITE_ORIGIN}/brand/logo.png` },
    },
    image: `${SITE_ORIGIN}/brand/logo.png`,
  };
  return (
    <article className="wrap section narrow article-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <p className="eyebrow">
        <Link href="/blog">BLOG</Link>
      </p>
      <h1>{article.title}</h1>
      <p className="article-byline">
        By {AUTHOR} · {formatDate(article.date)}
      </p>
      {article.mediumUrl ? (
        <p className="article-origin">
          First published on{" "}
          <a href={article.mediumUrl} rel="noopener noreferrer">
            Medium
          </a>
          .
        </p>
      ) : null}
      <div
        className="prose article-body"
        dangerouslySetInnerHTML={{ __html: article.body }}
      />
    </article>
  );
}
