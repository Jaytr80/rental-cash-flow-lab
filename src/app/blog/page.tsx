import type { Metadata } from "next";
import Link from "next/link";
import { AUTHOR, SITE_ORIGIN, formatDate, getArticles } from "@/lib/articles";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Practical rental investing articles by Jay Adams: deal math, financing, taxes, and how to use AI without trusting it blindly.",
  alternates: { canonical: `${SITE_ORIGIN}/blog` },
  openGraph: {
    type: "website",
    title: "Blog | Rental Cash Flow Lab",
    description:
      "Practical rental investing articles by Jay Adams: deal math, financing, taxes, and how to use AI without trusting it blindly.",
    url: `${SITE_ORIGIN}/blog`,
    siteName: "Rental Cash Flow Lab",
    images: [`${SITE_ORIGIN}/brand/logo.png`],
  },
};

export default function BlogIndex() {
  const articles = getArticles();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: "Rental Cash Flow Lab Blog",
    url: `${SITE_ORIGIN}/blog`,
    description:
      "Practical rental investing articles by Jay Adams.",
    author: { "@type": "Person", name: AUTHOR },
    publisher: {
      "@type": "Organization",
      name: "Rental Cash Flow Lab",
      url: SITE_ORIGIN,
    },
    blogPost: articles.map((article) => ({
      "@type": "BlogPosting",
      headline: article.title,
      url: article.pageUrl,
      datePublished: article.date,
      author: { "@type": "Person", name: AUTHOR },
    })),
  };
  return (
    <section className="wrap section narrow">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="page-intro">
        <p className="eyebrow">BLOG</p>
        <h1>Articles by Jay Adams</h1>
        <div className="intro">
          <p>
            Practical notes on rental deal math, financing, taxes, and using AI
            as a research assistant you still have to check.
          </p>
        </div>
      </div>
      <ul className="article-list">
        {articles.map((article) => (
          <li key={article.slug}>
            <Link className="article-card" href={`/blog/${article.slug}`}>
              <p className="article-card-meta">
                {formatDate(article.date)} · {AUTHOR}
              </p>
              <h2>{article.title}</h2>
              <p>{article.description}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
