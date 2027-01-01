import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(path, "utf8");

describe("Etassia site positioning and information architecture", () => {
  it("routes the primary navigation through Why, Use cases, Compare, Syntax, Playground, Get started and About", () => {
    const header = read("src/components/AppHeader.astro");

    for (const route of ["/why", "/use-cases", "/compare", "/syntax", "/playground", "/get-started", "/about"]) {
      assert.ok(header.includes(`to: '${route}'`), `header links ${route}`);
    }
  });

  it("leads the home page with the reproducible build-artifact proposition", () => {
    const index = read("src/pages/index.astro");

    assert.ok(index.includes("Turn diagrams into reproducible build artifacts."));
    assert.ok(index.includes("byte-identical output on Ruby, Rust, Python, and TypeScript"));
    assert.ok(index.includes("Open the playground"));
    assert.ok(index.includes("href: '/proof'"));
    assert.ok(index.includes("href: '/conformance'"));
    assert.ok(index.includes('href="/compare"'));
  });

  it("has dedicated Why and Compare pages with the full proposition", () => {
    const why = read("src/pages/why.astro");
    const compare = read("src/pages/compare.astro");

    assert.ok(why.includes("Reproducible by contract"));
    assert.ok(why.includes("One engine, four runtimes"));
    assert.ok(why.includes("Publishing-grade output"));
    assert.ok(why.includes("Standards-first interchange"));
    for (const rival of ["Mermaid.js", "PlantUML", "Graphviz", "D2", "Structurizr"]) {
      assert.ok(compare.includes(rival), `comparison covers ${rival}`);
    }
  });

  it("has use-case and get-started pages for customer audiences", () => {
    const useCases = read("src/pages/use-cases.astro");
    const getStarted = read("src/pages/get-started.astro");
    const index = read("src/pages/index.astro");

    for (const id of ["standards", "regulated", "docs-as-code", "platforms", "model-tools"]) {
      assert.ok(useCases.includes(`id: '${id}'`), `use case ${id}`);
    }
    assert.ok(getStarted.includes("etassia_version"));
    assert.ok(index.includes('href="/use-cases"'));
    assert.ok(index.includes('href="/get-started"'));
  });

  it("shares the deterministic-engine positioning in the layout and footer", () => {
    const layout = read("src/layouts/Layout.astro");
    const footer = read("src/components/AppFooter.astro");

    assert.ok(layout.includes("deterministic diagram engine for standards-grade documentation"));
    assert.ok(footer.includes("etassia_version"));
    assert.ok(footer.includes("Compare engines"));
  });

  it("gives blog posts BlogPosting and BreadcrumbList JSON-LD with a reader address", () => {
    const layout = read("src/layouts/BlogPost.astro");

    for (const token of [
      "'@type': 'BlogPosting'",
      "'@type': 'BreadcrumbList'",
      "datePublished",
      "dateModified",
      "author",
      "publisher",
      "image",
      "mainEntityOfPage",
    ]) {
      assert.ok(layout.includes(token), `BlogPost layout carries ${token}`);
    }
    for (const file of [
      "src/pages/blog/2026-12-09-introducing-etassia.md",
      "src/pages/blog/2027-01-01-year-in-review.md",
    ]) {
      const post = read(file);
      assert.match(post, /publishedAt: "\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}[+-]\d{2}:\d{2}"/);
      assert.match(post, /\b(you|your)\b/i, `${file} addresses the reader`);
    }
  });

  it("adds proof, conformance, accessibility, security and FAQ evidence pages", () => {
    const proof = read("src/pages/proof.astro");
    const conformance = read("src/pages/conformance.astro");
    const accessibility = read("src/pages/accessibility.astro");
    const security = read("src/pages/security.astro");
    const faq = read("src/pages/faq.astro");
    const footer = read("src/components/AppFooter.astro");

    assert.ok(proof.includes("etassia_version"));
    assert.ok(conformance.includes("SVG Tiny 1.2"));
    assert.ok(accessibility.includes("accTitle"));
    assert.ok(security.includes("!include"));
    assert.ok(faq.includes("Mermaid 13"));
    for (const route of ["/proof", "/conformance", "/accessibility", "/security", "/faq"]) {
      assert.ok(footer.includes(`href: '${route}'`), `footer links ${route}`);
    }
  });
});
