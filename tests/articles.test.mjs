import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import ts from "typescript";

const root = path.resolve(import.meta.dirname, "..");
const compiled = ts.transpileModule(
  fs.readFileSync(path.join(root, "src/lib/articles.ts"), "utf8"),
  {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  },
).outputText;

const module = { exports: {} };
const previousCwd = process.cwd();
process.chdir(root);
try {
  new Function("require", "module", "exports", compiled)(
    createRequire(import.meta.url),
    module,
    module.exports,
  );
  const { getArticles, AUTHOR } = module.exports;

  test("blog articles load with required fields and house rules", () => {
    const articles = getArticles();
    assert.ok(articles.length >= 1, "expected at least one article");
    assert.equal(AUTHOR, "Jay Adams");
    const slugs = new Set();
    for (const article of articles) {
      assert.ok(article.title);
      assert.ok(article.slug);
      assert.ok(article.description);
      assert.match(article.date, /^\d{4}-\d{2}-\d{2}$/);
      assert.equal(article.pageUrl, `https://rentalcashflowlab.com/blog/${article.slug}`);
      assert.doesNotMatch(article.title + article.body + article.description, /Rieger/i);
      assert.doesNotMatch(article.body, /<img/i);
      if (/amazon\.com/i.test(article.body) || article.bookUrl) {
        assert.match(article.body, /tag=booklabpicks-20/);
        assert.match(article.body, /Amazon Associate/i);
      }
      assert.equal(slugs.has(article.slug), false, `duplicate slug ${article.slug}`);
      slugs.add(article.slug);
    }
    const newest = articles.find((a) => a.slug === "ask-ai-to-run-the-deal-then-check-its-math");
    assert.ok(newest, "today's article is present");
    assert.equal(newest.canonical, newest.pageUrl);
    assert.equal(newest.mediumUrl, undefined);
    assert.match(newest.title, /Ask AI to Run the Deal/);
  });
} finally {
  process.chdir(previousCwd);
}
