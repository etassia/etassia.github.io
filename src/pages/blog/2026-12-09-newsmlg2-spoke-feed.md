---
layout: ../../layouts/BlogPost.astro
date: 2026-12-09
authors:
  - Etassia Team

title: "Etassia: diagrams from text, in pure Ruby"
description: "A Ruby interpreter for diagram generation languages — Mermaid in, SVG out — with Rust, Python, and TypeScript ports."
---

Diagram-as-code tools usually drag a runtime with them. Etassia is a pure Ruby interpreter for diagram generation languages — starting with Mermaid — that renders SVG directly: no JavaScript runtime, no headless browser, no Python sidecar.

The implementation semantic is single and shared: the Ruby reference generates the conformance vectors, and the Rust, Python, and TypeScript ports vendor them at a pinned ref, each running its own parity CI.

Etassia is developed under the [etassia organization](https://github.com/etassia); the gem is on RubyGems and the grammar sources are in the repository.
