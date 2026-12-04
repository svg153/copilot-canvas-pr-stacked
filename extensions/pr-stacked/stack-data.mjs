// Data layer for pr-stacked: fetch PRs via gh CLI, build the dependency DAG.
import { execFile } from "node:child_process";
import { readdir } from "node:fs/promises";
import { join } from "node:path";
import { homedir } from "node:os";

const GH_TIMEOUT_MS = 45_000;
const STACK_CACHE_TTL_MS = 60_000;
const REPO_SCAN_TTL_MS = 5 * 60_000;

const prFields = [
    "number", "title", "headRefName", "baseRefName", "state",
    "isDraft", "url", "createdAt", "author",
].join(",");

function run(cmd, args) {
    return new Promise((resolve) => {
        execFile(cmd, args, {
            windowsHide: true,
            timeout: GH_TIMEOUT_MS,
            maxBuffer: 32 * 1024 * 1024,
        }, (err, stdout, stderr) => {
            if (err) resolve({ ok: false, error: (stderr || err.message || "").trim().slice(0, 400) });
            else resolve({ ok: true, stdout });
        });
    });
}

async function ghJson(args) {
    const res = await run("gh", args);
    if (!res.ok) return { error: res.error };
    try { return { data: JSON.parse(res.stdout) }; }
    catch { return { error: "gh returned invalid JSON" }; }
}

export async function getDefaultBranch(repo) {
    const { data, error } = await ghJson(["repo", "view", repo, "--json", "defaultBranchRef"]);
    if (error) return { error };
    return { branch: data?.defaultBranchRef?.name ?? "main" };
}

export async function listPrs(repo, state = "all") {
    const { data, error } = await ghJson([
        "pr", "list", "--repo", repo, "--state", state,
        "--limit", "200", "--json", prFields,
    ]);
    if (error) return { error };
    return { prs: data ?? [] };
}

export function parseRemoteUrl(url) {
    if (!url) return null;
    const m = url.trim()
        .match(/(?:github\.com[/:])([\w.-]+)\/([\w.-]+?)(?:\.git)?$/i);
    return m ? `${m[1]}/${m[2]}` : null;
}

export async function repoFromWorkspaceCwd(cwd) {
    if (!cwd) return null;
    const res = await run2("git", ["remote", "get-url", "origin"], cwd);
    if (!res.ok) return null;
    return parseRemoteUrl(res.stdout);
}

function run2(cmd, args, cwd) {
    return new Promise((resolve) => {
        execFile(cmd, args, { cwd, windowsHide: true, timeout: 15_000 }, (err, stdout) => {
            if (err) resolve({ ok: false });
            else resolve({ ok: true, stdout: stdout.trim() });
        });
    });
}

export async function configuredRepos() {
    const home = process.env.COPILOT_HOME || join(homedir(), ".copilot");
    const dir = join(home, "repos");
    let entries;
    try { entries = await readdir(dir, { withFileTypes: true }); }
    catch { return []; }
    const out = [];
    for (const e of entries) {
        if (!e.isDirectory()) continue;
        const repo = await repoFromWorkspaceCwd(join(dir, e.name));
        if (repo) out.push({ dir: e.name, repo });
    }
    return out;
}

// ---- cache ----
const stackCache = new Map();   // repo -> { ts, payload }
let scanCache = null;           // { ts, payload }

export async function getStacks(repo, { state = "open", force = false } = {}) {
    const key = `${repo}|${state}`;
    const hit = stackCache.get(key);
    if (!force && hit && Date.now() - hit.ts < STACK_CACHE_TTL_MS) return hit.payload;

    const [{ branch: defaultBranch, error: defErr }, { prs, error: prErr }] = await Promise.all([
        getDefaultBranch(repo),
        listPrs(repo, "all"),
    ]);
    if (prErr) return { repo, error: prErr };
    const payload = {
        repo,
        defaultBranch: defErr ? "main" : defaultBranch,
        fetchedAt: new Date().toISOString(),
        stateFilter: state,
        ...buildGraph(prs, defErr ? "main" : defaultBranch, state),
    };
    stackCache.set(key, { ts: Date.now(), payload });
    return payload;
}

export function invalidate(repo) {
    if (repo) {
        for (const key of [...stackCache.keys()]) {
            if (key.startsWith(`${repo}|`)) stackCache.delete(key);
        }
    } else {
        stackCache.clear();
        scanCache = null;
    }
}

// Build the DAG: nodes = PRs, edge parent→child when child.baseRefName === parent.headRefName.
export function buildGraph(prs, defaultBranch, stateFilter) {
    const byNumber = new Map();
    for (const pr of prs) {
        byNumber.set(pr.number, {
            number: pr.number,
            title: pr.title,
            head: pr.headRefName,
            base: pr.baseRefName,
            state: pr.state,               // OPEN | CLOSED | MERGED
            isDraft: !!pr.isDraft,
            url: pr.url,
            createdAt: pr.createdAt,
            author: pr.author?.login ?? null,
            parents: [],   // PR numbers whose head == this.base
            children: [],  // PRs whose base == this.head
            depth: 0,
        });
    }
    const headIndex = new Map(); // headRefName -> [numbers]
    for (const pr of prs) {
        if (!headIndex.has(pr.headRefName)) headIndex.set(pr.headRefName, []);
        headIndex.get(pr.headRefName).push(pr.number);
    }
    for (const pr of prs) {
        const parentNumbers = (headIndex.get(pr.baseRefName) ?? []).filter(
            (n) => n !== pr.number,
        );
        const node = byNumber.get(pr.number);
        node.parents = parentNumbers;
        for (const p of parentNumbers) byNumber.get(p).children.push(pr.number);
        node.baseIsDefault = pr.baseRefName === defaultBranch;
        node.baseUnresolved = !node.baseIsDefault && parentNumbers.length === 0;
    }

    // Depth via longest-path relaxation over parent edges.
    const sorted = [...byNumber.values()].sort((a, b) => a.number - b.number);
    let changed = true;
    let guard = 0;
    while (changed && guard++ < 100) {
        changed = false;
        for (const n of sorted) {
            for (const p of n.parents) {
                const d = byNumber.get(p).depth + 1;
                if (d > n.depth) { n.depth = d; changed = true; }
            }
        }
    }

    // Connected components (undirected) = stacks.
    const seen = new Set();
    const stacks = [];
    for (const n of sorted) {
        if (seen.has(n.number)) continue;
        const comp = [];
        const queue = [n.number];
        seen.add(n.number);
        while (queue.length) {
            const cur = queue.shift();
            comp.push(cur);
            const node = byNumber.get(cur);
            for (const nb of [...node.parents, ...node.children]) {
                if (!seen.has(nb)) { seen.add(nb); queue.push(nb); }
            }
        }
        comp.sort((a, b) => byNumber.get(a).depth - byNumber.get(b).depth || a - b);
        stacks.push(comp);
    }
    stacks.sort((a, b) => b.length - a.length || a[0] - b[0]);

    // Recommended merge order: Kahn topological sort (parents before children).
    const indeg = new Map();
    for (const n of byNumber.keys()) indeg.set(n, byNumber.get(n).parents.length);
    const ready = [...byNumber.keys()].filter((k) => indeg.get(k) === 0).sort((a, b) => a - b);
    const order = [];
    while (ready.length) {
        const cur = ready.shift();
        order.push(cur);
        for (const c of byNumber.get(cur).children) {
            indeg.set(c, indeg.get(c) - 1);
            if (indeg.get(c) === 0) ready.push(c);
        }
        ready.sort((a, b) => a - b);
    }

    const nodes = [...byNumber.values()];
    const visible = (n) =>
        stateFilter === "all" ? true
        : stateFilter === "open" ? n.state === "OPEN"
        : n.state === stateFilter;

    const mergeOrder = order
        .map((num) => byNumber.get(num))
        .filter(visible)
        .map((n) => ({
            number: n.number,
            title: n.title,
            state: n.state,
            blockedBy: n.parents.filter((p) => {
                const par = byNumber.get(p);
                return par && (par.state === "OPEN" || par.state === "CLOSED");
            }),
        }));

    return {
        nodes: nodes.filter(visible),
        stacks: stacks.map((comp) => comp.filter(visible)).filter((c) => c.length > 0),
        mergeOrder,
        stats: {
            total: nodes.length,
            open: nodes.filter((n) => n.state === "OPEN").length,
            merged: nodes.filter((n) => n.state === "MERGED").length,
            draft: nodes.filter((n) => n.isDraft && n.state === "OPEN").length,
            stacked: nodes.filter((n) => !n.baseIsDefault).length,
        },
    };
}

export async function scanRepos({ force = false } = {}) {
    if (!force && scanCache && Date.now() - scanCache.ts < REPO_SCAN_TTL_MS) return scanCache.payload;
    const repos = await configuredRepos();
    const results = [];
    const queue = [...repos];
    async function worker() {
        while (queue.length) {
            const r = queue.shift();
            const { prs, error } = await listPrs(r.repo, "open");
            if (error) { results.push({ ...r, error }); continue; }
            const headSet = new Set(prs.map((p) => p.headRefName));
            const stacked = prs.filter((p) => headSet.has(p.baseRefName) || !["main", "master"].includes(p.baseRefName));
            results.push({ ...r, openPrs: prs.length, stackedOpen: stacked.length });
        }
    }
    await Promise.all([worker(), worker(), worker(), worker()]);
    results.sort((a, b) => (b.stackedOpen || 0) - (a.stackedOpen || 0));
    const payload = { scannedAt: new Date().toISOString(), repos: results };
    scanCache = { ts: Date.now(), payload };
    return payload;
}