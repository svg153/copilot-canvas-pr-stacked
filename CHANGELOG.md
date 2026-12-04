# Changelog

## [1.0.0] — 2026-12-04

**First stable release: redesigned visual language (Tailwind / GitHub UI)**

- Full renderer rewrite aligned with GitHub's design system (Mona Sans, Inter, JetBrains Mono)
- Sticky header with repo selector, base branch label, and active session indicator
- Two view tabs: *Árbol de Stack* (hierarchy with depth indentation) and *Orden de Merge* (numbered list with copy button)
- Filter chips with real counts: All / Open / Merged / Draft / Stacked
- PR cards with real status badges (Merged, Draft, Closed, "Waiting for #N", "Base has no PR")
- Root branch anchor + per-stack sections and "unstacked PRs" section
- Side inspector showing branches, depth, dependencies, author, creation date, and GitHub link
- Synchronization toast and agent activity log panel
- Added `assets/preview.png` referenced by `plugin.json`

**Breaking changes:**

- The renderer uses Tailwind Play CDN + Google Fonts + Material Symbols — the canvas now requires internet connectivity to render properly (data still works offline, but without styles)

## [0.1.0] — 2026-12-04

**Initial release: DAG viewer for stacked pull requests**

- Visual DAG of stacked PRs with base/head branch dependencies
- Connected-component stack grouping and recommended merge order computation
- SVG-based tree renderer with interactive pan/zoom
- Filter by repository and PR state (open/merged/closed/draft)
- Agent MCP actions: list_stacks, refresh
- HTTP server with canvas extension API