---
layout: ../../layouts/BlogPost.astro
date: 2026-12-09
authors:
  - Etassia Team


title: "Etassia: SVG diagrams from Mermaid, interpreted in pure Ruby"
description: "A pure Ruby interpreter of diagram generation languages — Mermaid in, SVG out — with Rust, Python, and TypeScript ports."
---

Diagram-as-code tools carry a rendering cost that is rarely stated: producing
one SVG commonly requires a JavaScript runtime and a headless browser. Etassia
is a pure Ruby interpreter of diagram generation languages, supporting
Mermaid, that renders SVG directly within a process that the caller already
operates.

The Ruby reference implementation generates the conformance
vectors, and the Rust, Python, and TypeScript ports vendor those vectors at
pinned refs, each running its own parity integration, so that one
implementation semantic is maintained across four runtimes.

Etassia is
developed under the etassia organization; the gem is published on RubyGems,
and the grammar sources are available in the repository.
