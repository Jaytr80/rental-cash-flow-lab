import type { MetadataRoute } from "next";
import { getArticles } from "@/lib/articles";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    "",
    "/books",
    "/start-here",
    "/free-deal-analyzer",
    "/about",
    "/disclaimer",
    "/privacy",
    "/toolkit",
    "/blog",
  ].map((path) => ({ url: `https://rentalcashflowlab.com${path}` }));
  const posts = getArticles().map((article) => ({
    url: article.pageUrl,
    lastModified: article.date,
  }));
  return [...pages, ...posts];
}
