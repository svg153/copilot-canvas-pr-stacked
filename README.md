# 🌲 PR Stacked — Copilot Canvas

Canvas extension for **GitHub Copilot** (desktop app): a visual map of your **stacked
pull requests**. It builds a dependency DAG from branch topology, groups PRs into
connected-component stacks, and computes the **recommended merge order** — so you always
know which PR to merge first and what is blocked by what.

```
PR #88  base: main     head: feat/ast        ← root
PR #89  base: feat/ast head: feat/cache      ← stacked on #88
PR #90  base: feat/cache head: feat/purge    ← stacked on #89
```

A PR is *stacked* when its `base` branch matches the `head` branch of another PR in the
same repository. No GitHub "stacked" flag exists — the canvas infers everything from
`baseRefName` / `headRefName` via the official `gh` CLI.

## Features

- **DAG view** of all PR dependencies (columns = depth, Bézier edges parent → child).
- **Stack grouping**: connected components (parents + children) are one stack; lone PRs
  are shown as unstacked.
- **Recommended merge order**: topological sort of the DAG — roots first, so you never
  merge a PR before the branch it targets exists.
- **State filters**: open / all / merged / closed.
- **Repo picker**: scans your configured Copilot repos for stacked PRs in the background
  (the canvas renders instantly for a hinted repo).
- **Agent actions**: `list_stacks` (textual summary of stacks + merge order) and
  `refresh` (invalidate cache) — your session agent can read the graph too.

## Requirements

- Node 20+, `gh` CLI authenticated (`gh auth login`).
- GitHub Copilot desktop app with canvas extensions enabled.

## Install

**Option A — installer script (Windows):**

```powershell
git clone https://github.com/svg153/copilot-canvas-pr-stacked.git
cd copilot-canvas-pr-stacked
./install.ps1        # copies extensions/pr-stacked to ~/.copilot/extensions/pr-stacked
```

Then reload extensions in the app (or restart it) and open the **"PR Stacked"** canvas.

**Option B — manual:**

```powershell
Copy-Item -Recurse extensions\pr-stacked "$HOME\.copilot\extensions\pr-stacked"
```

Then reload extensions in the app.

## Use

Open the **PR Stacked** canvas from a chat session. Pass a repo as input
(`owner/name`, e.g. `svg153/canvas-software-factory`) or leave it empty to auto-detect
from the session workspace / your configured repos.

You can also ask the agent:

> list the stacked PRs in svg153/my-repo and tell me the merge order

which runs the `list_stacks` action.

## Privacy & security

- All GitHub access goes through the official **`gh` CLI** using *your* existing auth,
  with the permissions of *your* account. Nothing else.
- The canvas HTTP server binds to `127.0.0.1` on a random port (localhost-only UI).
- No data is stored outside short-lived in-process caches (60 s stacks, 5 min repo
  scan). No files, no telemetry.
- The canvas is read-only: it never merges, comments, or mutates anything.

## Repo layout

| Path | Purpose |
|---|---|
| `extensions/pr-stacked/extension.mjs` | Canvas registration, HTTP server, agent actions |
| `extensions/pr-stacked/stack-data.mjs` | `gh` CLI data access + dependency graph builder |
| `extensions/pr-stacked/renderer.mjs` | Frontend (HTML/CSS/JS served by the local server) |

## Releases

Tag pushes (`v*`) run `.github/workflows/release.yml`, which syntax-checks the extension
and creates a GitHub release with generated notes:

```powershell
git tag vX.Y.Z
git push origin vX.Y.Z
```

CI (`.github/workflows/ci.yml`) runs `node --check` on every `.mjs` on each push/PR.

MIT licensed.

[![CI](https://github.com/svg153/copilot-canvas-pr-stacked/actions/workflows/ci.yml/badge.svg)](https://github.com/svg153/copilot-canvas-pr-stacked/actions/workflows/ci.yml)

## Architecture

```mermaid
flowchart LR
  C[Canvas changes] --> P[Stacked PRs] --> R[Review chain] --> M[Merge order]
```
