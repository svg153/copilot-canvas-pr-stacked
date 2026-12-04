// Extension: pr-stacked — visual DAG de PRs apiladas (stacked PRs).
import { createServer } from "node:http";
import { joinSession, createCanvas, CanvasError } from "@microsoft/copilot-sdk/extension";
import {
    getStacks, scanRepos, invalidate, repoFromWorkspaceCwd,
} from "./stack-data.mjs";
import { INDEX_HTML, APP_JS } from "./renderer.mjs";

const servers = new Map(); // instanceId -> { server, url, workspacePath }

function sendJson(res, obj, status = 200) {
    const body = JSON.stringify(obj);
    res.writeHead(status, {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
    });
    res.end(body);
}

async function handleApi(res, url) {
    if (url.pathname === "/api/repo") {
        // repo detected from any known session workspace
        let repo = null;
        for (const s of servers.values()) {
            repo = await repoFromWorkspaceCwd(s.workspacePath);
            if (repo) break;
        }
        return sendJson(res, { repo });
    }
    if (url.pathname === "/api/repos") {
        const force = url.searchParams.get("force") === "1";
        try {
            return sendJson(res, await scanRepos({ force }));
        } catch (e) {
            return sendJson(res, { error: String(e?.message ?? e) }, 500);
        }
    }
    if (url.pathname === "/api/stacks") {
        const repo = url.searchParams.get("repo");
        const state = url.searchParams.get("state") ?? "open";
        const force = url.searchParams.get("force") === "1";
        if (!repo || !/^[\w.-]+\/[\w.-]+$/.test(repo)) {
            return sendJson(res, { error: "repo debe ser owner/name" }, 400);
        }
        try {
            return sendJson(res, await getStacks(repo, { state, force }));
        } catch (e) {
            return sendJson(res, { error: String(e?.message ?? e) }, 500);
        }
    }
    sendJson(res, { error: "not found" }, 404);
}

async function startServer(instanceId, workspacePath) {
    const server = createServer((req, res) => {
        const url = new URL(req.url, "http://127.0.0.1");
        if (url.pathname === "/" || url.pathname === "/index.html") {
            res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
            res.end(INDEX_HTML);
            return;
        }
        if (url.pathname === "/app.js") {
            res.writeHead(200, { "Content-Type": "text/javascript; charset=utf-8" });
            res.end(APP_JS);
            return;
        }
        if (url.pathname.startsWith("/api/")) {
            handleApi(res, url).catch((e) => sendJson(res, { error: String(e?.message ?? e) }, 500));
            return;
        }
        res.writeHead(404);
        res.end();
    });
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    const address = server.address();
    const port = typeof address === "object" && address ? address.port : 0;
    return { server, url: `http://127.0.0.1:${port}/`, workspacePath };
}

function parseInput(raw) {
    if (raw == null) return {};
    if (typeof raw === "object") return raw;
    const s = String(raw).trim();
    if (s.startsWith("{") || s.startsWith("[")) {
        try { return JSON.parse(s); } catch { /* treat as repo string */ }
    }
    return { repo: s };
}

function summarize(stacks) {
    const s = stacks.stats;
    const byNumber = new Map(stacks.nodes.map((n) => [n.number, n]));
    const lines = [
        `Repo: ${stacks.repo} (default: ${stacks.defaultBranch})`,
        `PRs: ${s.total} total, ${s.open} abiertas, ${s.merged} merged, ${s.draft} draft, ${s.stacked} apiladas`,
    ];
    stacks.stacks.forEach((comp, i) => {
        const items = comp
            .map((num) => byNumber.get(num))
            .filter(Boolean)
            .map((n) => `#${n.number}[${n.state}${n.isDraft ? ",draft" : ""}]`);
        lines.push(`Stack ${i + 1}: ${items.join(" <- ")}`);
    });
    if (stacks.mergeOrder.length) {
        lines.push(`Orden de merge: ${stacks.mergeOrder.map((n) => `#${n.number}${n.blockedBy.length ? `(bloqueada por #${n.blockedBy.join(",#")})` : ""}`).join(" -> ")}`);
    }
    return lines.join("\n");
}

const session = await joinSession({
    canvases: { definitions: [
        createCanvas({
            id: "pr-stacked",
            displayName: "PR Stacked",
            description: "DAG visual de PRs apiladas: dependencias entre ramas (base/head), stacks por componente conexa y orden recomendado de merge de un repositorio.",
            inputSchema: {
                oneOf: [
                    {
                        type: "object",
                        properties: {
                            repo: { type: "string", description: "Repositorio en formato owner/name (ej. svg153/canvas-software-factory). Si se omite, se intenta detectar desde el workspace de la sesión o se listan los repos configurados." },
                            state: { type: "string", enum: ["open", "all", "merged", "closed"], description: "Filtro de estado de las PRs visibles (por defecto open)." },
                        },
                        additionalProperties: false,
                    },
                    { type: "string", description: "Atajo: nombre del repo en formato owner/name." },
                ],
            },
            actions: [
                {
                    name: "list_stacks",
                    description: "Devuelve un resumen textual de los stacks de PRs apiladas y el orden recomendado de merge para un repo.",
                    inputSchema: {
                        oneOf: [
                            {
                                type: "object",
                                properties: {
                                    repo: { type: "string", description: "owner/name del repositorio." },
                                    state: { type: "string", enum: ["open", "all", "merged", "closed"] },
                                },
                                required: ["repo"],
                                additionalProperties: false,
                            },
                            { type: "string", description: "Atajo: owner/name del repositorio." },
                        ],
                    },
                    handler: async (ctx) => {
                        const inp = parseInput(ctx.input);
                        const { repo, state = "open" } = inp;
                        if (!repo || !/^[\w.-]+\/[\w.-]+$/.test(repo)) {
                            throw new CanvasError("input_invalid", "Falta o es inválido repo (owner/name).");
                        }
                        const stacks = await getStacks(repo, { state });
                        if (stacks.error) throw new CanvasError("gh_failed", stacks.error);
                        return summarize(stacks);
                    },
                },
                {
                    name: "refresh",
                    description: "Invalida la caché y vuelve a consultar GitHub para un repo (o todos si no se indica repo).",
                    inputSchema: {
                        type: "object",
                        properties: { repo: { type: "string", description: "owner/name; omitir para limpiar toda la caché." } },
                        additionalProperties: false,
                    },
                    handler: async (ctx) => {
                        const repo = ctx.input?.repo ?? null;
                        invalidate(repo);
                        return repo ? `Caché invalidada para ${repo}.` : "Caché completa invalidada.";
                    },
                },
            ],
            open: async (ctx) => {
                let entry = servers.get(ctx.instanceId);
                if (!entry) {
                    entry = await startServer(ctx.instanceId, session.workspacePath);
                    servers.set(ctx.instanceId, entry);
                }
                const inp = parseInput(ctx.input);
                const repoHint = inp.repo;
                            const stateHint = inp.state || "open";
                            let url = entry.url;
                            if (repoHint || stateHint) {
                                url += (url.includes("?") ? "&" : "?") +
                                    encodeURIComponent("repo") + "=" + encodeURIComponent(repoHint || "") +
                                    "&" + encodeURIComponent("state") + "=" + encodeURIComponent(stateHint);
                            }
                const title = repoHint ? `PR Stacked · ${repoHint}` : "PR Stacked";
                            return { title, url, status: repoHint ? undefined : "auto-detectando repo" };
            },
            onClose: async (ctx) => {
                const entry = servers.get(ctx.instanceId);
                if (entry) {
                    servers.delete(ctx.instanceId);
                    await new Promise((resolve) => entry.server.close(() => resolve()));
                }
            },
        }),
    ] },
});

session.log?.("pr-stacked: canvas registrado", { level: "info", ephemeral: true });