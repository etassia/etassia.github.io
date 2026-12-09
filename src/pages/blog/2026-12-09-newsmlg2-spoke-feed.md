---
layout: ../../layouts/BlogPost.astro
title: Etassia joins the Ribose news network with a NewsML-G2 feed
date: 2026-12-09
description: This site now includes a blog section and emits a static NewsML-G2 spoke feed at /news-data/newsml.xml for ingestion by the Ribose network hub.
authors:
  - Etassia Team
---

The Etassia website now includes a `/blog` section for project news and updates. Posts are written as dated Markdown files in `src/pages/blog/` and rendered as static pages alongside the rest of the site.

During each site build, `scripts/emit-newsml.mjs` reads the dated posts using `newsmlg2` and emits a static NewsML-G2 feed at `/news-data/newsml.xml`, together with per-article packages under `/news-data/articles/`. Each item carries a canonical link pointing back to its post URL on `https://www.etassia.org`.

The Ribose network hub (`www.ribose.com`) ingests `/news-data/newsml.xml` at build time so updates published here can be syndicated across the network while keeping canonical attribution here.
