import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

export const SITE_ORIGIN = "https://rentalcashflowlab.com";
export const AUTHOR = "Jay Adams";

export type Article = {
  slug: string;
  title: string;
  description: string;
  date: string;
  body: string;
  book?: string;
  bookUrl?: string;
  mediumUrl?: string;
  pageUrl: string;
  canonical: string;
};

const ARTICLES_DIR = join(process.cwd(), "content/blog");

function parseFrontmatter(raw: string, file: string): { meta: Record<string, string>; body: string } {
  if (!raw.startsWith("---")) {
    throw new Error(`Missing frontmatter in ${file}`);
  }
  const end = raw.indexOf("\n---", 3);
  if (end === -1) {
    throw new Error(`Unclosed frontmatter in ${file}`);
  }
  const yaml = raw.slice(4, end).trim();
  const body = raw.slice(end + 4).replace(/^\s+/, "");
  const meta: Record<string, string> = {};
  for (const line of yaml.split("\n")) {
    const cut = line.indexOf(":");
    if (cut === -1) continue;
    const key = line.slice(0, cut).trim();
    let value = line.slice(cut + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1).replace(/\\"/g, '"');
    }
    if (key) meta[key] = value;
  }
  return { meta, body };
}

function sanitizeBody(html: string): string {
  let out = html;
  out = out.replace(/<!--[\s\S]*?-->/g, "");
  out = out.replace(/<(script|style|iframe|object|embed)[\s\S]*?<\/\1>/gi, "");
  out = out.replace(/<p[^>]*>\s*\[[^\]]*?IMAGE[^\]]*?\]\s*<\/p>/gi, "");
  out = out.replace(/<p[^>]*>\s*<img[^>]*>\s*<\/p>/gi, "");
  out = out.replace(/<img[^>]*>/gi, "");
  out = out.replace(/utm_source=medium/g, "utm_source=blog");
  out = out.replace(/<a\s[^>]*href=(["'])(.*?)\1[^>]*>/gi, (_full, _q, href: string) => {
    const decoded = href.replace(/&amp;/g, "&");
    let next = decoded.replace(/utm_source=medium/g, "utm_source=blog");
    if (/amazon\.com/i.test(next) && !/[?&]tag=/.test(next)) {
      next += (next.includes("?") ? "&" : "?") + "tag=booklabpicks-20";
    }
    const safe =
      next.startsWith("https://") || next.startsWith("http://") || next.startsWith("/");
    if (!safe) return "<a>";
    const escaped = next.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
    const external = next.startsWith("http");
    return external
      ? `<a href="${escaped}" rel="noopener noreferrer">`
      : `<a href="${escaped}">`;
  });
  return out.trim();
}

function toArticle(file: string, raw: string): Article {
  const { meta, body } = parseFrontmatter(raw, file);
  const slug = (meta.slug || "").trim();
  const title = (meta.title || "").trim();
  const description = (meta.description || "").trim();
  const date = (meta.date || "").trim();
  if (!slug || !title || !description || !date) {
    throw new Error(`${file} needs title, slug, description, and date`);
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error(`${file} has a bad date: ${date}`);
  }
  const pageUrl = `${SITE_ORIGIN}/blog/${slug}`;
  const mediumUrl = (meta.medium_url || "").trim() || undefined;
  return {
    slug,
    title,
    description,
    date,
    body: sanitizeBody(body),
    book: (meta.book || "").trim() || undefined,
    bookUrl: (meta.book_url || "").trim() || undefined,
    mediumUrl,
    pageUrl,
    canonical: mediumUrl || pageUrl,
  };
}

let cache: Article[] | undefined;

export function getArticles(): Article[] {
  if (cache) return cache;
  if (!existsSync(ARTICLES_DIR)) {
    throw new Error(`No articles directory at ${ARTICLES_DIR}`);
  }
  const files = readdirSync(ARTICLES_DIR)
    .filter((name) => name.endsWith(".md"))
    .sort();
  if (files.length === 0) {
    throw new Error(`No markdown articles in ${ARTICLES_DIR}`);
  }
  const articles = files.map((name) =>
    toArticle(name, readFileSync(join(ARTICLES_DIR, name), "utf8")),
  );
  const slugs = new Set<string>();
  for (const article of articles) {
    if (slugs.has(article.slug)) {
      throw new Error(`Duplicate article slug: ${article.slug}`);
    }
    slugs.add(article.slug);
  }
  articles.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  cache = articles;
  return articles;
}

export function getArticle(slug: string): Article | undefined {
  return getArticles().find((article) => article.slug === slug);
}

export function formatDate(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}
