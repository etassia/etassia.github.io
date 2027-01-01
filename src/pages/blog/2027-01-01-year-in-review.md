---
layout: ../../layouts/BlogPost.astro
date: 2027-01-01
publishedAt: "2027-01-01T02:26:14+08:00"
updatedAt: "2027-01-02T00:34:18+08:00"
authors:
  - Etassia Team
title: "Etassia: 2026 in review and the 2027 programme"
description: "The Etassia team wishes the community a happy New Year. In 2026 Etassia was introduced as a diagram rendering engine that produces SVG in-process across four runtimes — a Ruby reference implementation, a Rust engine, and Python and TypeScript bindings over one C ABI — held to byte-identical output on a golden corpus that grew from 1,206 to 1,923 cases. The year added Graphviz DOT, Mermaid theme handling, the version triple, the MCP server and the GitHub Action; the 2027 programme, its ordered work list and the boundaries that remain are stated in the open."
---

As 2026 closes and 2027 begins, we thank everyone who used the engine, the
Ruby gem and the bindings, reviewed the compatibility and conformance
records, and reported findings during the year, and we wish you a happy New
Year. The year introduced Etassia on 2026-12-09 as a diagram rendering
engine that reads diagram sources in the Mermaid and PlantUML syntax
families and produces SVG in process, in four runtimes held to byte-identical
output on a golden corpus that grew from 1,206 cases at the introduction to
1,923 cases at the turn of the year. If you are planning a 2027 diagram
pipeline, this review records what we shipped in 2026 and the limits you
should know about before you rely on it.

## The year 2026 introduced Etassia and its four runtimes

On 2026-12-09 the project published [Etassia: diagram rendering in-process, byte-identical across runtimes](/blog/2026-12-09-introducing-etassia/). The introduction states the problem: a build pipeline in Ruby, Python or Rust that needs to place a rendered diagram into a document has had to shell out to a JavaScript toolchain, or accept rendered output that differs between the tools that produced it, and in a publication that is rebuilt many times the drift defeats the comparisons that review depends on. Etassia removes the external process and the divergence together. The introduction records that the first pure Ruby implementation was published in November 2026 and that the Rust engine and the bindings followed within the same release cycle; the gem was published under the project's current name on 2026-11-12.

The four runtimes are not four implementations that happen to agree. The **Ruby reference implementation** defines the semantics: its grammars are written as parsing expression grammars and parsed with Parslet, its abstract syntax tree is modelled with `Lutaml::Model`, and its output is SVG 1.2. It registers 24 Mermaid registry types — 23 input languages plus an `error` fallback that renders a diagnostic instead of failing a build — recognizes 31 Mermaid keywords for type detection, ships a command line with `render`, `batch` and `types`, provides four built-in themes and custom themes, and can select an ELK layout engine per render. PlantUML is supported through a bundled notation package. The gem also consumes the checksummed PARG grammar artifacts through an optional native parse path, which measured approximately 4.5 times faster than the Parslet path on a pie-chart corpus, with `ETASSIA_RUNTIME` selecting automatic, pure-Ruby or native explicitly. The **Rust engine** compiles the same checksummed grammar artifacts directly into the binary and exposes a C ABI of three functions — `etassia_render`, `etassia_detect` and `etassia_free`. The **Python** and **TypeScript** packages are bindings over that one engine: each vendors the Rust engine at a pinned commit recorded and verified by checksum, so a package version answers which engine produced its SVG. An unrenderable source produces a rendered diagnostic through the same pipeline as a successful render, so a publication pipeline that renders hundreds of diagrams in batch never has to choose between dropping a failure silently and discarding the build.

## The December release line added notations, the version triple and the distribution surface

The weeks after the introduction carried the engine from the introduction's coverage to a broader notation set and a distributor's surface. A **Graphviz DOT subset** was added as a notation across the Ruby reference, the Rust engine and the Python and TypeScript bindings, with deterministic flowchart rendering, `rank=same` blocks, subgraphs, HTML labels and quoted node ports. Mermaid **theme handling** was completed across the runtimes: 13 theme aliases map to the built-in themes, `themeVariables` colour overrides, `fontFamily` init directives and frontmatter `config.theme` are honoured, and flowchart preambles are stripped. PlantUML rendering became theme-aware with font-size parity for flowcharts and sequences, and link text now emits anchors. Accessibility metadata and click and class anchors were added to the output.

The **version triple** was added to the ABI and to every runtime: a rendered diagram is a function of its source and three versions together — the document and interchange version (0.1), the layout engine (`elkr` 0.2.0, algorithm `layered`) and the renderer — reported by `etassia_version` and printed by `etassia version`. The surface around the engine also grew: an `etassia-mcp` stdio server for agent integration, an `etassia-render` GitHub Action with manifest verification, an environment determinism matrix spec, and text-advance tables generated through fontisan. The PlantUML Python preprocessor is now rejected explicitly rather than approximated. The **golden corpus** grew from the 1,206 Mermaid cases of the introduction to **1,923 cases** (1,964 SVG files) generated by the Ruby reference and compared byte for byte across the runtimes; every Mermaid input language now has a native Rust renderer, `flowchart-elk` and `sankey-beta` are recognized and rendered natively, and the two detected types without a native Rust renderer — the `error` fallback and unrecognized sources — report the structured `Unported` condition. The Rust golden manifest and per-runtime parity suites keep the corpus a floor rather than a pin: coverage can rise, and the recorded set cannot silently shrink.

The notation ledger is public. The **Mermaid** registry carries 24 types: 23 input languages — flowchart, sequence, class, state, entity-relationship, user journey, gantt, pie, timeline, quadrant, gitgraph, mindmap, kanban, radar, block, requirement, xychart, architecture, sankey, packet, treemap, C4 and info — plus the `error` fallback. **PlantUML** carries 15 kinds — activity, class, component, ditaa, ebnf, entity, gantt, git, mindmap, network, object, sequence, state, timing and usecase — all with corpus cases, and all 283 oracle-valid cases pass against the pinned PlantUML oracle. PlantUML Salt and PlantUML Data are carried by the Ruby reference implementation. **DIM** 0.1, the Diagram Interchange Model, renders through the optional native engine: the first emitter, `Lutaml::Xsd::DimExporter` in `lutaml-xsd`, emits the XML Schema family, and JSON Schema, UML from Enterprise Architect XMI and EXPRESS-G are the next emitters.

The conformance record is published as data. The **`svg_conform` `:metanorma` profile** passes 1,725 of 1,725 cases in `scoreboard/conformance.json`; the Mermaid valid corpus passes 1,590 of 1,590 cases; the PlantUML oracle-valid cases pass 283 of 283 across 15 kinds; and the 1,923 golden cases are compared byte for byte across Ruby, Rust, Python and TypeScript. The output is static SVG Tiny 1.2 (`version="1.2" baseProfile="tiny"`), with accessibility metadata — `role="img"`, `aria-labelledby` and `aria-describedby`, and `<title>` and `<desc>` generated from `accTitle` and `accDescr` — and no scripts and no `foreignObject` dependency. At the turn of the year the published packages are the Ruby gem `etassia` 0.1.3 and the native accelerator `etassia-native` 0.1.3 on RubyGems, the Rust crate `etassia` 0.2.2 on crates.io, the npm package `etassia` 0.1.4 and the Python package `etassia` 0.1.2 on PyPI.

## The 2027 programme is the ordered gap list

The project's gap report of 2026-12-31 names the open work in order of impact, with the issue that tracks each item. The list is the 2027 programme:

1. **Oracle freshness.** Re-pin Mermaid to 13.0.0 (released 2026-12-16) and PlantUML to 1.2026.10, and derive coverage gaps from the oracles rather than from hand-maintained lists (`#543`, `#544`).
2. **Layout parity.** Generate the missing reference SVGs and close the 11 geometry mismatches; add a versioned ELK-default lane (`#515`, `#546`, `etassia-rs#90`).
3. **Real font metrics.** Font tables from fontist and fontisan, kerning, bold and italic, CJK and emoji, and shared Ruby and Rust metrics (`#518`, `etassia-rs#89`).
4. **Directives and themes.** Mermaid 13 theme families, `themeVariables`, `fontFamily` and `look`; PlantUML skinparams (`#519`, `#545`).
5. **PlantUML breadth.** Archimate, chart, wireframe, regex, deployment, Chen EER, the BPMN decision and Python preprocessor handling (`#430`, `#554`).
6. **DOT fidelity.** The Graphviz 16.1.3 corpus, LML `generated_dot` fixtures, clusters, rank, HTML labels and ports (`#497`, `#555`, `etassia-rs#91`).
7. **Invalid-input parity.** 133 of 350 oracle-invalid cases still render; the target is that invalid input fails or returns the structured `Unported` condition rather than rendering an approximation (`#553`).
8. **Distribution and proof.** Re-baselined benchmarks, the determinism matrix, structured diagnostics and limits, the MCP server and an agent skill, the GitHub Action, security and fuzz publication, opt-in version metadata and the DIM dump (`#547–#552`, `#556–#558` and the binding, site and docs issues).

The interchange work has its own 2027 document. DIM 0.1 is the boundary between model-holding tools — XML Schema, JSON Schema, UML/XMI and EXPRESS — and deterministic layout and SVG rendering: a declarative graph of nodes with content blocks and edges with semantic styles, carried as an ELK JSON superset in which positions are computed and never carried. The emitter projects a view to DIM and the engine owns layout and SVG, so a type hierarchy in an XML Schema or an entity model in EXPRESS is the diagram's source rather than a second artifact to keep in sync.

## The boundaries that remain are recorded with the work

We state the limits of the current releases in the same place as the
accomplishments, so you can judge whether your inputs are covered before you
depend on them. The output baseline is **SVG Tiny 1.2**, the W3C Recommendation, and not a claim of a full SVG 2 implementation; SVG 2 is a Candidate Recommendation snapshot (2026-10-06) that the project tracks separately. An Etassia SVG carries its accessible name and description, but no claim is made that an SVG alone makes a PDF/UA-2 conformant document, and Etassia does not convert SVG to PDF itself. Cross-OS byte identity is pinned per platform and version triple — host `libm` differences can move coordinates between macOS, Linux and Windows — so the platform is part of a pinned build environment.

The notation families cover documented subsets. PlantUML carries 15 kinds, and **BPMN is not carried**; the PlantUML Python preprocessor is rejected explicitly. PlantUML Salt and PlantUML Data are carried by the Ruby reference implementation, and the Ruby pipeline has no DIM renderer — DIM renders through the optional native engine. In the Rust runtime, the detector's `error` and unrecognized (`unknown`) sources report the structured `Unported` condition, which the Ruby binding translates into a fallback call to the reference implementation and the Python and TypeScript bindings surface as `Unported` or `UnportedError`. The gap report records that 133 of 350 oracle-invalid cases still render, that 11 layout-parity geometry mismatches remain open, and that the oracle pins still target Mermaid 13.0.0 and PlantUML 1.2026.10. The coverage policy is explicit: a diagram type moves from declined to carried only with reference corpus evidence and byte-parity tests in the runtimes that claim it.

## The Etassia team thanks the community and wishes a happy New Year

We are grateful to the users who rendered their diagrams with the gem, the
crate and the bindings, to the reviewers who checked the compatibility and
conformance records, and to the contributors who filed issues and pull
requests during the year. We wish you a happy New Year and a productive 2027.
We enter the year with the same rule that guided our first release: measured
evidence and complete sentences about limits come before claims.

## Where to start

- Website: [etassia.org](https://www.etassia.org), the [proof page](/proof/), the [conformance record](/conformance/), the [syntax reference](/syntax/), the [accessibility model](/accessibility/), the [security notes](/security/), the [FAQ](/faq/) and the [getting-started guide](/get-started/).
- Install the runtime you need:

```sh
gem install etassia
gem install etassia-native
cargo add etassia
pip install etassia
npm install etassia
```

- Try the engine in the [browser playground](/playground/), and read the [introduction](/blog/2026-12-09-introducing-etassia/).
- Source: the Ruby reference at [etassia/etassia](https://github.com/etassia/etassia), the Rust engine at [etassia/etassia-rs](https://github.com/etassia/etassia-rs), the bindings at [etassia/etassia-py](https://github.com/etassia/etassia-py) and [etassia/etassia-ts](https://github.com/etassia/etassia-ts), the grammar artifacts at [etassia/etassia-grammar](https://github.com/etassia/etassia-grammar), and the specifications and DIM at [etassia/docs](https://github.com/etassia/docs).
