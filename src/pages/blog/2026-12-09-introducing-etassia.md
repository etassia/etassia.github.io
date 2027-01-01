---
layout: ../../layouts/BlogPost.astro
date: 2026-12-09
publishedAt: "2026-12-09T16:41:51+08:00"
updatedAt: "2027-01-02T00:34:18+08:00"
authors:
  - Etassia Team
title: "Etassia: diagram rendering in-process, byte-identical across runtimes"
description: "Etassia reads diagram sources in the Mermaid and PlantUML syntax families and produces SVG in-process — a pure Ruby reference implementation, a Rust engine with a C ABI, and Python and TypeScript bindings over the same engine, verified byte-identical against a 1,206-case golden corpus."
---

Diagrams became code more than a decade ago: a flowchart is written as a
handful of lines of source, committed beside the code it documents, reviewed
in the same pull request, and regenerated on demand. The rendering of that
source, however, has remained attached to the JavaScript toolchain in which
the diagram languages were born. If your build pipeline is written in Ruby,
Python, Rust, or any other language and needs to place a rendered diagram into
a document, you have had to shell out to an external process, or to accept
rendered output that differs between the tools that produced it. The first
option couples the pipeline to an installed browser-grade runtime, with
everything that
coupling implies: a child process to spawn and reap, error surfaces that
flatten parse failures into nonzero exit codes, and an operating
environment that must be provisioned identically on every machine where the
pipeline runs. The second option produces defects that are difficult to
attribute, because a diagram that renders differently in two pipelines has
no answer to the question of which pipeline is correct.

In a publication pipeline the defect compounds. Standards documents and
technical reports are rebuilt many times over their life — for review
drafts, for ballots, for final publication — and a diagram renderer whose
output drifts between builds, or between the machines of two editors,
invalidates the comparisons that review depends on. A figure that changes
without its source changing is either a rendering defect or an intended
edit, and a pipeline that cannot distinguish the two forces a human to do
so.

Etassia removes the external process and the divergence together. It is a
diagram rendering engine that reads sources in the Mermaid and PlantUML
syntax families and produces SVG within the process of the calling program.
It exists in four runtimes — Ruby, Rust, Python, and TypeScript — and the
runtimes are not four implementations that happen to agree: a Ruby reference
implementation defines the semantics, a Rust engine carries the same grammar
artifacts under checksums, and the Python and TypeScript packages are
bindings over that one engine. The project verifies the result with a golden
corpus of 1,206 Mermaid cases and requires byte-identical SVG across
runtimes, so that a diagram rendered in a Rust-backed build is indistinguishable
from the same diagram rendered in pure Ruby.

The engine grew out of the publication pipelines that we operate for
standards-development organizations, where documents assemble figures
from diagram sources at build time, where a build runs on every editor's
machine before it runs in the release pipeline, and where a rendering that
changes between those runs is a conformance problem, not an inconvenience.
The first pure Ruby implementation was published in November 2026, and the
Rust engine and the bindings followed within the same release cycle, so the
cross-runtime guarantee and the implementations that carry it entered
service together.

## A pure Ruby reference implementation

The reference implementation renders entirely within Ruby. Its grammars are
written as parsing expression grammars and parsed with Parslet, producing an
abstract syntax tree modeled with Lutaml::Model, and its output is SVG 1.2.
Nothing in the render path invokes another language or another process, which
is the property that lets the implementation serve as the definition of
correct behavior: whatever it produces is, by construction, what Etassia
means.

The gem registers 24 diagram types end to end — 23 Mermaid types and an
error fallback that renders a diagnostic instead of failing a build. The
Mermaid coverage includes flowcharts, sequence diagrams, class diagrams,
state diagrams, entity-relationship diagrams, user journey and Gantt charts,
pie and quadrant charts, requirement diagrams, git graphs, mindmaps,
timelines, Sankey and XY charts, block and packet diagrams, C4 and
architecture diagrams, kanban boards, radar charts, and treemaps, together
with the `info` type. A detector recognizes 31 Mermaid keywords, so that a
source without an explicit type declaration is routed to the correct
renderer, and a command line interface provides render, batch, and type
listing operations. Four themes ship with the engine, and an ELK layout
engine can be selected per render where the layered default layout is not
required.

PlantUML is supported through a bundled notation package, with class and
sequence diagrams as its first covered targets, so that sources written in
either of the two dominant diagram-as-code families render through the same
engine.

## Failure as output

A build pipeline needs its failures to be legible, and the engine treats an
unrenderable source as output rather than as an exception. The `error` type
is registered alongside the real diagram types: a source that cannot be
parsed or that names an unrenderable type produces a rendered diagnostic —
an SVG that states what failed and why — instead of aborting your build with
a stack trace. The diagnostic render flows through the same pipeline as a
successful one, which means it lands in the document at the position where
the failed diagram was requested, in review builds as visibly as in final
ones, and the distinction between a successful and a failed render remains
available to the caller through the API. A publication pipeline that renders
hundreds of diagrams in batch therefore never faces the choice between
dropping the failure silently and discarding the whole build; the failure is
typeset, located, and inspectable.

## Grammar artifacts and the native path

Parsing is where rendering engines spend their time, and Etassia treats the
grammar as a distributable artifact rather than as code locked inside the
engine. The grammars are written in Parsanol, a grammar language that
carries both ABNF and PEG forms of a grammar in one source, and compiled
into PARG grammar artifacts that carry checksums of their contents. The
Mermaid grammar artifact currently defines 23 entries, and the repository
that publishes the artifacts also carries the beginnings of the PlantUML
grammar, so the two syntax families advance through the same pipeline.

Checksums are what make an artifact distributable with confidence. A
consumer of a PARG artifact can verify that the artifact it received is the
artifact the grammar project compiled, and the rendering engines refuse an
artifact whose checksum does not match, which turns grammar drift from a
silent behavior change into a loud build failure. The Ruby gem consumes
these artifacts through an optional native parse path, which measured
approximately 4.5 times faster than the Parslet path on a pie-chart corpus,
and the Parslet path remains available in full, so the gem renders correctly
even where the native artifacts are absent. The environment variable
`ETASSIA_RUNTIME` selects among automatic selection, the pure Ruby path, and
the native path explicitly, so that a pipeline can pin its rendering
behavior across machines.

## One engine, three bindings

The Rust implementation compiles the same checksummed grammar artifacts
directly into the binary and exposes a C application binary interface of
three functions: `etassia_render` produces the SVG, `etassia_detect`
identifies the diagram type of a source, and `etassia_free` releases the
render. On top of that interface, the Python and TypeScript packages are
bindings rather than reimplementations. Each binding vendors the Rust engine
at a pinned commit, recorded in the binding's repository and verified by
checksum, so that the question "which engine produced this SVG" has one
answer per package version.

The distinction between a binding and a reimplementation is the
architectural core of the project, and the project's documentation is
explicit about it. A reimplementation reproduces behavior and can drift from
it; a binding cannot drift, because it executes the same compiled logic.
The consequence is that Etassia's central guarantee is enforced by
construction rather than by vigilance: there is exactly one rendering
semantics, expressed twice — as pure Ruby and as Rust over the same grammar
artifacts — and consumed everywhere else through bindings. Where the Ruby
reference implementation is the definition of correct behavior, the Rust
engine is its native-speed carrier, and the bindings distribute that carrier
to the two languages whose ecosystems most often need to embed diagrams.

## Conformance by golden corpus

The guarantee is enforced mechanically. The project maintains a golden
corpus of 1,206 Mermaid cases, each pairing a diagram source with the
expected SVG produced by the Ruby reference implementation; a case is a
complete document, and the comparison between an engine's output and the
expectation is a byte comparison, which admits no interpretation — either
the two renders agree completely or the case fails. The Rust engine must
render 1,183 of those cases byte-identically through its library interface;
the remaining 23 cases are recorded as unported — the `sankey-beta` type was
declined, the error fallback and one experimental flowchart layout account
for the rest — and the corpus counts are documented as floors rather than
pins, so coverage can rise but the recorded set cannot silently shrink.

Each runtime runs its own parity integration in continuous integration. The
Rust engine's pipeline regenerates the golden expectations with the Ruby
reference implementation on each runner operating system and then runs the
full workspace test suite against them, so the expectations cannot fall
behind the reference implementation without the difference surfacing as a
test failure. The Python binding runs the golden-parity suite on every wheel
platform it publishes, including the emulated architectures. The TypeScript
binding byte-compares the entire corpus against Ruby in its test run, and
additionally executes a smoke test against the installed tarball rather than
only the source tree, so that what is published is what was tested.

The corpus is also a compatibility ledger in public. Per-type pass rates
against the upstream Mermaid corpus are published on the project's
compatibility documentation, and the per-type accounting in the repositories
names the diagram types that are registered, rendered natively, or
deliberately declined. If you are evaluating Etassia for a pipeline, you can
determine from published data rather than from trial and error whether the
diagram types you use are covered, before adopting the engine.

## SVG for publication

The SVG that Etassia produces is shaped for document pipelines rather than
for browser decoration. The output is SVG 1.2, emitted deterministically,
and the project validates its flowchart, sequence, class, pie, and Gantt
output against the Metanorma profile of the SVG conformance framework with
zero errors — the profile checks the structural properties that a document
pipeline depends on, and the zero-error result is asserted in the reference
implementation's own test suite, so the property is continuous rather than
historical. This is the property that lets a standards publisher ingest a
rendered diagram without a repair pass.

For diagrams whose source of truth is a model rather than text, the project
defines the Diagram Interchange Model (DIM), at version 0.1, with XML Schema
and JSON Schema definitions, covering model-derived diagrams for XML Schema,
JSON Schema, UML, and EXPRESS sources. The distinction matters in
specification work: a type hierarchy in an XML Schema or an entity model in
EXPRESS is itself structured data, and rendering it by first writing a
Mermaid description of it introduces a second artifact to keep in sync. DIM
lets the model be the diagram's source, with the interchange model carrying
the layout and rendering decisions as data, and the rendered result flowing
through the same engine that renders textual diagram sources. A publisher
that maintains both textual diagrams and model-derived figures therefore
operates one rendering stack, one conformance regime, and one definition of
byte-identical output.

## Availability

Etassia is developed in the open under the etassia organization, and every
runtime is published and licensed under the BSD 2-Clause license. You can
install the Ruby reference implementation with `gem install etassia`, the
native accelerator with `gem install etassia-native`, the Rust engine from
crates.io with `cargo add etassia`, and the bindings with `pip install
etassia` and `npm install etassia`. The packages are published under one
name in each registry, so a pipeline's dependency declaration states the
runtime it calls and nothing else. The grammar artifacts, the golden corpus,
and the per-type compatibility tables are published through the
organization's repositories and on this site, where you can browse the
supported syntax by diagram type and see each type's conformance status
against the corpus recorded as published data.
