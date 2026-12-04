// Renderer for pr-stacked canvas — improved UX: cards, collapsible stacks, loading/error/empty states, one motion moment.
export const INDEX_HTML = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<meta name="theme-color" content="#0969da" />
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Crect x='1' y='2' width='6' height='4' rx='1' fill='%230969da'/%3E%3Crect x='9' y='10' width='6' height='4' rx='1' fill='%231a7f37'/%3E%3Cpath d='M7 4 Q12 4 12 10' stroke='%23656d76' fill='none' stroke-width='1.2'/%3E%3C/svg%3E" />
<title>PR Stacked</title>
<style>
:root { --status-bar-color: var(--background-color-default, #ffffff); }
* { box-sizing: border-box; }
body {
  margin: 0;
  background: var(--background-color-default, #ffffff);
  color: var(--text-color-default, #1f2328);
  font-family: var(--font-sans, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif);
  font-size: var(--text-body-medium, 14px);
  line-height: var(--leading-body-medium, 20px);
}
header {
  position: sticky; top: 0; z-index: 5;
  display: flex; flex-wrap: wrap; gap: .5rem; align-items: center;
  padding: .6rem .9rem;
  border-bottom: 1px solid var(--border-color-default, #d0d7de);
  background: var(--background-color-default, #ffffff);
}
header h1 { font-size: var(--text-title-medium, 16px); font-weight: var(--font-weight-semibold, 600); margin: 0 .5rem 0 0; }
select, button {
  font: inherit; color: inherit;
  background: transparent;
  border: 1px solid var(--border-color-default, #d0d7de);
  border-radius: 6px; padding: .25rem .5rem;
}
button { cursor: pointer; }
button:hover { background: var(--border-color-default, #d0d7de); }
select:focus-visible, button:focus-visible { outline: 2px solid var(--color-focus-outline, #0969da); outline-offset: 1px; }
#status { margin-left: auto; color: var(--text-color-muted, #656d76); font-size: 12px; }
main { padding: .8rem .9rem 2rem; }
.pill { display:inline-block; padding:.12rem .4rem; border-radius:10px; border:1px solid var(--border-color-default,#d0d7de); font-size:12px; color:var(--text-color-muted,#656d76); line-height:1.5 }
.pill.stk { color:var(--true-color-blue,#0969da); background:rgba(9,105,218,.08) }
.stack {
  border: 1px solid var(--border-color-default,#d0d7de);
  border-radius: 8px; margin-bottom: 1rem; overflow: hidden;
  animation: rise .4s cubic-bezier(.16,1,.3,1) backwards;
}
.stack-head {
  display:flex; gap:.5rem; align-items:baseline; padding:.5rem .7rem; cursor:pointer;
  font-weight:var(--font-weight-semibold,600); font-size:var(--text-body-medium,14px); list-style:none;
}
.stack-head::-webkit-details-marker { display:none }
.stack-head:hover { background:rgba(133,153,163,.06) }
.stack-head .meta { color:var(--text-color-muted,#656d76); font-weight:normal; font-size:12px }
.stack-head .meta.base { margin-left:auto }
.chev { font-size:9px; width:12px; display:inline-block; transition:transform .2s }
details[open] > .stack-head .chev { transform:rotate(90deg) }
.stack-body { padding:.4rem .7rem .7rem }
svg { display:block }
.node { cursor:pointer }
.node rect { rx:8; stroke-width:1.5; transition:filter .15s }
.node:hover { filter: drop-shadow(0 2px 6px rgba(0,0,0,.1)) }
.node:hover rect { stroke-width:2.5 }
.node text { font-family:var(--font-sans,sans-serif) }
.node .n1 { font-size:12.5px; font-weight:600 }
.node .n2 { font-size:11px; fill:var(--text-color-muted,#656d76); font-family:var(--font-mono,"SFMono-Regular",Consolas,"Liberation Mono",monospace) }
.node .st { font-size:10px; font-weight:600; text-transform:uppercase }
.state-OPEN rect { fill:rgba(9,105,218,.08); stroke:var(--true-color-blue,#0969da) }
.state-MERGED rect { fill:rgba(31,136,61,.08); stroke:var(--true-color-green,#1a7f37) }
.state-CLOSED rect { fill:rgba(207,34,46,.06); stroke:var(--true-color-red,#cf222e) }
.node.draft rect { stroke-dasharray:4 3 }
.edge { stroke:var(--text-color-muted,#656d76); stroke-width:1.5; fill:none; opacity:.55; }
.arrow { fill:var(--text-color-muted,#656d76); opacity:.55 }
.warn circle { fill:var(--true-color-red,#cf222e) }
.section h2 { font-size:var(--text-title-small,14px); margin:1.2rem 0 .5rem; font-weight:var(--font-weight-semibold,600) }
.section h2 .cnt { font-weight:400; color:var(--text-color-muted,#656d76) }
.iso-detail { animation:rise .3s cubic-bezier(.16,1,.3,1) backwards }
.iso-summary { cursor:pointer; font-weight:var(--font-weight-semibold,600); list-style:none; padding:.3rem 0 }
.iso-summary::-webkit-details-marker { display:none }
.iso-list { list-style:none; margin:0; padding:0 }
.iso-list li { display:flex; gap:.4rem; align-items:baseline; padding:.3rem .5rem; border:1px solid var(--border-color-default,#d0d7de); border-radius:6px; margin-bottom:.35rem }
.iso-list li a { color:var(--true-color-blue,#0969da); text-decoration:none; font-weight:600 }
.iso-list li .i-icon { font-size:8px; width:10px; color:var(--true-color-blue,#0969da) }
.iso-list li .i-title { flex:1; overflow:hidden; text-overflow:ellipsis; white-space:nowrap }
.ord-detail { animation:rise .3s cubic-bezier(.16,1,.3,1) backwards }
.ord-summary { cursor:pointer; font-weight:var(--font-weight-semibold,600); list-style:none; padding:.3rem 0; display:flex; gap:.4rem; align-items:baseline }
.ord-summary::-webkit-details-marker { display:none }
.ord-summary .cnt { font-weight:400; color:var(--text-color-muted,#656d76) }
.copy-btn { font-size:12px; padding:.15rem .4rem; border-radius:6px; border:1px solid var(--border-color-default,#d0d7de); background:transparent; cursor:pointer }
.copy-btn:hover { background:var(--border-color-default,#d0d7de) }
.ord { list-style:decimal; margin:.3rem 0; padding-left:1.5rem }
.ord li { margin:.2rem 0 }
.ord li a { color:var(--text-color-default,#1f2328); text-decoration:none; font-weight:600 }
.ord li a:hover { text-decoration:underline }
.ord-body { color:var(--text-color-muted,#656d76) }
.badge { display:inline-block; border-radius:10px; padding:0 .4rem; font-size:11px; border:1px solid var(--border-color-default,#d0d7de); color:var(--text-color-muted,#656d76); line-height:1.6 }
.badge.blocked { color:var(--true-color-red,#cf222e); border-color:var(--true-color-red,#cf222e) }
.err-card { border:1px solid var(--true-color-red,#cf222e); border-radius:8px; padding:1rem; display:flex; gap:.8rem; align-items:flex-start; animation:rise .35s cubic-bezier(.16,1,.3,1) backwards }
.err-msg { flex:1; color:var(--true-color-red,#cf222e); font-size:14px }
.err-btn { font-size:14px; padding:.3rem .7rem; white-space:nowrap }
.empty { color:var(--text-color-muted,#656d76); padding:2rem 0; text-align:center }
.sk-card { height:120px; background:var(--background-color-subtle,var(--background-color-muted,#f6f8fa)); border-radius:8px; margin-bottom:.8rem; animation:pulse 1.4s ease-in-out infinite }
.sk-card:nth-child(2) { width:75% }
.sk-card:nth-child(3) { width:55% }
@keyframes rise { from { opacity:0; transform:translateY(10px); filter:blur(2px) } }
@keyframes pulse { 0%,100% { opacity:.55 } 50% { opacity:.9 } }
@media (prefers-reduced-motion: reduce) { .stack,.iso-detail,.ord-detail,.err-card,.sk-card { animation:none } }
</style>
</head>
<body>
<header>
  <h1>PR Stacked</h1>
  <select id="repoSel" title="Repositorio"></select>
  <select id="stateSel" title="Filtro de estado">
    <option value="open" selected>Abiertas</option>
    <option value="all">Todas</option>
    <option value="merged">Merged</option>
    <option value="closed">Closed</option>
  </select>
  <button id="refreshBtn" title="Volver a consultar GitHub">↻ Actualizar</button>
  <span id="stats"></span>
  <span id="status"></span>
</header>
<main id="main"><div class="sk-card"></div><div class="sk-card"></div><div class="sk-card"></div></main>
<script src="/app.js"></script>
</body>
</html>`;

export const APP_JS = `(function() {
  var $ = function(id) { return document.getElementById(id); };
  var repoHint = null;
  var esc = function(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function(c) {
      if (c === '&') return '&amp;';
      if (c === '<') return '&lt;';
      if (c === '>') return '&gt;';
      if (c === '"') return '&quot;';
      return '&#39;';
    });
  };

  var NODE_W = 280, NODE_H = 58, GAP_X = 72, GAP_Y = 20, PAD = 20;
  var current = null;

  async function getJson(url) { var r = await fetch(url); return r.json(); }

  function findUrl(num) {
    var nodes = current ? current.nodes : [];
    for (var i = 0; i < nodes.length; i++) if (nodes[i].number === num) return nodes[i].url;
    return '#';
  }

  function renderNode(n, pos) {
    var cls = 'node state-' + n.state;
    if (n.isDraft) cls += ' draft';
    var title = n.title.length > 28 ? n.title.slice(0, 27) + '\\u2026' : n.title;
    var headTxt = n.head ? esc(n.head) : '';
    var baseTxt = n.baseIsDefault ? 'main' : esc(n.base);
    var tip = esc(n.title) + '\\n' + headTxt + ' \\u2190 ' + baseTxt;
    if (n.author) tip += '\\n@' + esc(n.author);
    var x = pos.x, y = pos.y;
    var dotFill = n.isDraft ? 'var(--true-color-red,#cf222e)'
      : n.state === 'MERGED' ? 'var(--true-color-green,#1a7f37)'
      : n.state === 'CLOSED' ? 'var(--true-color-red,#cf222e)'
      : 'var(--true-color-blue,#0969da)';
    var warn = '';
    if (n.blockedBy && n.blockedBy.length) {
      warn = '<g class="warn" transform="translate(' + (x + NODE_W - 14) + ',' + (y + 10) + ')"><circle r="3"/><title>bloqueada por #' + n.blockedBy.join(', #') + '</title></g>';
    }
    return '<g class="' + cls + '" data-url="' + esc(n.url) + '" tabindex="0" role="link" aria-label="PR #' + n.number + '">' +
      '<title>' + tip + '</title>' +
      '<circle cx="' + (x + 14) + '" cy="' + (y + 18) + '" r="5" fill="' + dotFill + '"/>' +
      '<rect x="' + x + '" y="' + y + '" width="' + NODE_W + '" height="' + NODE_H + '"/>' +
      '<text class="n1" x="' + (x + 28) + '" y="' + (y + 22) + '">#' + n.number + ' <tspan>' + esc(title) + '</tspan></text>' +
      '<text class="n2" x="' + (x + 28) + '" y="' + (y + 40) + '">' + headTxt + ' \\u2190 ' + baseTxt + '</text>' +
      '<text class="st" x="' + (x + NODE_W - 8) + '" y="' + (y + 20) + '" text-anchor="end">' + (n.isDraft ? 'DRAFT' : n.state) + '</text>' +
      warn + '</g>';
  }

  function renderStack(comp, defaultBranch, idx) {
    var cols = new Map();
    for (var i = 0; i < comp.length; i++) {
      var d = comp[i].depth;
      if (!cols.has(d)) cols.set(d, []);
      cols.get(d).push(comp[i]);
    }
    var depths = [...cols.keys()].sort(function(a, b) { return a - b; });
    var maxRows = 0;
    for (var q = 0; q < depths.length; q++) maxRows = Math.max(maxRows, cols.get(depths[q]).length);
    var sw = PAD * 2 + depths.length * NODE_W + Math.max(0, depths.length - 1) * GAP_X;
    var sh = PAD * 2 + maxRows * NODE_H + Math.max(0, maxRows - 1) * GAP_Y;
    var pos = new Map();
    for (var d2 = 0; d2 < depths.length; d2++) {
      var rows = cols.get(depths[d2]);
      for (var j = 0; j < rows.length; j++) {
        pos.set(rows[j].number, {
          x: PAD + d2 * (NODE_W + GAP_X),
          y: PAD + j * (NODE_H + GAP_Y) + (maxRows - rows.length) * (NODE_H + GAP_Y) / 2
        });
      }
    }
    var edges = [];
    for (var k = 0; k < comp.length; k++) {
      var node = comp[k];
      for (var p = 0; p < node.parents.length; p++) {
        var parent = node.parents[p];
        if (!pos.has(parent) || !pos.has(node.number)) continue;
        var a = pos.get(parent), b = pos.get(node.number);
        var x1 = a.x + NODE_W, y1 = a.y + NODE_H / 2, x2 = b.x - 2, y2 = b.y + NODE_H / 2;
        var mx = (x1 + x2) / 2;
        edges.push('<path class="edge" marker-end="url(#ar)" d="M' + x1 + ' ' + y1 + ' C' + mx + ' ' + y1 + ', ' + mx + ' ' + y2 + ', ' + x2 + ' ' + y2 + '"/>');
      }
    }
    var nodes = comp.map(function(n2) { return renderNode(n2, pos.get(n2.number)); }).join('');
    var counts = { OPEN: 0, MERGED: 0, CLOSED: 0, DRAFT: 0 };
    for (var c = 0; c < comp.length; c++) counts[comp[c].isDraft ? 'DRAFT' : comp[c].state]++;
    var chipText = '\\u2022 ' + counts.OPEN;
    if (counts.MERGED) chipText += ' \\u00B7 \\u2713 ' + counts.MERGED;
    if (counts.CLOSED) chipText += ' \\u00B7 \\u00D7 ' + counts.CLOSED;
    return '<section class="stack" style="animation-delay:' + Math.min(idx * 40, 320) + 'ms">' +
      '<details class="stack-detail" open>' +
      '<summary class="stack-head"><span class="chev">\\u25B8</span><span>Stack ' + (idx + 1) + ' \\u00B7 ' + comp.length + ' PR' + (comp.length > 1 ? 's' : '') + '</span>' +
      '<span class="meta">' + chipText + '</span>' +
      '<span class="meta base" title="base: ' + esc(defaultBranch) + '">' + esc(defaultBranch) + '</span>' +
      '</summary>' +
      '<div class="stack-body"><svg width="' + sw + '" height="' + sh + '" viewBox="0 0 ' + sw + ' ' + sh + '"><defs><marker id="ar" markerWidth="7" markerHeight="5" refX="7" refY="2.5" orient="auto"><path d="M0,0 L7,2.5 L0,5z" class="arrow"/></marker></defs>' +
      edges.join('') + nodes + '</svg></div>' +
      '</details></section>';
  }

  function renderIsoList(isos) {
    if (!isos.length) return '';
    var rows = isos.map(function(n) {
      var dot = n.isDraft ? '\\u270E' : '\\u2022';
      var title = n.title.length > 32 ? n.title.slice(0, 31) + '\\u2026' : n.title;
      return '<li><span class="i-icon">' + dot + '</span><a href="' + esc(n.url) + '" target="_blank" rel="noopener">#' + n.number + '</a>' +
        '<span class="i-title">' + esc(title) + '</span>' +
        '<span class="badge">' + (n.isDraft ? 'Draft' : n.state.toLowerCase()) + '</span></li>';
    }).join('');
    return '<details class="iso-detail"><summary class="iso-summary">PRs sin apilar \\u00B7 ' + isos.length + '</summary>' +
      '<ul class="iso-list">' + rows + '</ul></details>';
  }

  function renderOrder(mergeOrder) {
    if (!mergeOrder.length) return '';
    var items = mergeOrder.map(function(n) {
      var blocked = n.blockedBy.length ? '<span class="badge blocked">bloqueada por #' + n.blockedBy.join(', #') + '</span>' : '';
      var title = n.title.length > 26 ? n.title.slice(0, 25) + '\\u2026' : n.title;
      return '<li><a href="' + esc(findUrl(n.number)) + '" target="_blank" rel="noopener">#' + n.number + '</a> ' +
        '<span class="ord-body">' + esc(title) + ' <span class="badge">' + n.state.toLowerCase() + '</span>' + blocked + '</span></li>';
    }).join('');
    return '<details class="ord-detail"><summary class="ord-summary">Orden recomendado de merge <span class="cnt">(' + mergeOrder.length + ')</span>' +
      '<button class="copy-btn" data-copy="true" title="Copiar lista de merge">Copiar</button></summary>' +
      '<ol class="ord">' + items + '</ol></details>';
  }

  function renderStats(data) {
    var s = data.stats;
    var html = '<span class="pill">' + s.total + ' PRs</span> ' +
      '<span class="pill stk">' + s.stacked + ' apiladas</span>';
    if (s.open) html += ' <span class="pill">' + s.open + ' abiertas</span>';
    if (s.draft) html += ' <span class="pill">' + s.draft + ' draft</span>';
    $('stats').innerHTML = html;
  }

  function render(data) {
    current = data;
    var st = $('status');
    renderStats(data);
    if (data.error) {
      st.textContent = '';
      $('main').innerHTML = '<div class="err-card"><div class="err-msg">\\u26A0 ' + esc(data.error) + '</div><button class="err-btn" data-action="retry">Reintentar</button></div>';
      return;
    }
    st.textContent = data.repo + ' \\u00B7 ' + new Date(data.fetchedAt).toLocaleTimeString();
    var nodesByNum = new Map();
    for (var i = 0; i < data.nodes.length; i++) nodesByNum.set(data.nodes[i].number, data.nodes[i]);
    var multi = [], single = [];
    var resolved = data.stacks.map(function(c) {
      return c.map(function(num) { return nodesByNum.get(num); }).filter(Boolean);
    }).filter(function(c) { return c.length > 0; });
    for (var r = 0; r < resolved.length; r++) {
      if (resolved[r].length === 1) single.push(resolved[r][0]);
      else multi.push(resolved[r]);
    }
    var parts = [];
    if (multi.length) {
      var stackHtml = multi.map(function(c, i2) { return renderStack(c, data.defaultBranch, i2); }).join('');
      parts.push('<div class="section"><h2>Stacks apiladas <span class="cnt">(' + multi.length + ')</span></h2>' + stackHtml + '</div>');
    }
    parts.push(renderIsoList(single));
    parts.push(renderOrder(data.mergeOrder));
    $('main').innerHTML = parts.join('');
    var nodeEls = $('main').querySelectorAll('.node');
    for (var e = 0; e < nodeEls.length; e++) {
      (function(el) {
        el.addEventListener('click', function() { window.open(el.dataset.url, '_blank'); });
        el.addEventListener('keydown', function(ev) {
          if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); window.open(el.dataset.url, '_blank'); }
        });
      })(nodeEls[e]);
    }
    var copyBtn = $('main').querySelector('[data-copy="true"]');
    if (copyBtn) {
      copyBtn.addEventListener('click', function() {
        var lines = [];
        for (var m = 0; m < data.mergeOrder.length; m++) {
          var n2 = data.mergeOrder[m];
          lines.push('#' + n2.number + ' ' + n2.title);
        }
        navigator.clipboard.writeText(lines.join('\\n')).then(function() {
          copyBtn.textContent = '\\u2713 Copiado';
          setTimeout(function() { copyBtn.textContent = 'Copiar'; }, 2000);
        }).catch(function() { copyBtn.textContent = 'Error'; });
      });
    }
  }

  async function loadRepos() {
    var sel = $('repoSel');
    var auto = await getJson('/api/repo');
    var scan = await getJson('/api/repos');
    var opts = [];
    if (auto && auto.repo) opts.push({ repo: auto.repo, label: auto.repo + ' (sesi\\u00F3n activa)' });
    for (var i = 0; i < scan.repos.length; i++) {
      var r = scan.repos[i];
      if (auto && auto.repo && r.repo === auto.repo) continue;
      opts.push({ repo: r.repo, label: r.repo + (r.stackedOpen ? ' \\u00B7 ' + r.stackedOpen + ' apiladas abiertas' : '') });
    }
    var cur = sel.value;
    sel.innerHTML = opts.map(function(o) { return '<option value="' + esc(o.repo) + '">' + esc(o.label) + '</option>'; }).join('');
    if (repoHint && !sel.querySelector('option[value="' + repoHint + '"]')) {
      var oh = document.createElement('option');
      oh.value = repoHint; oh.textContent = repoHint;
      sel.insertBefore(oh, sel.firstChild);
    }
    if (cur && sel.querySelector('option[value="' + cur + '"]')) sel.value = cur;
    else if (repoHint) sel.value = repoHint;
    return opts;
  }

  async function load(force) {
    var repo = $('repoSel').value;
    var state = $('stateSel').value;
    if (!repo) return;
    $('status').textContent = 'Consultando GitHub\\u2026';
    var url = '/api/stacks?repo=' + encodeURIComponent(repo) + '&state=' + encodeURIComponent(state);
    if (force) url += '&force=1';
    var data = await getJson(url);
    render(data);
  }

  $('refreshBtn').addEventListener('click', function() { load(true); });
  $('stateSel').addEventListener('change', function() { load(false); });
  $('repoSel').addEventListener('change', function() { load(false); });
  document.addEventListener('click', function(ev) {
    if (ev.target && ev.target.dataset && ev.target.dataset.action === 'retry') load(true);
  });
  setInterval(function() { if (!document.hidden) load(false); }, 120000);

  (async function init() {
    var params = new URLSearchParams(window.location.search);
    repoHint = params.get('repo');
    var stateHint = params.get('state');
    if (stateHint && ['open', 'all', 'merged', 'closed'].indexOf(stateHint) >= 0) $('stateSel').value = stateHint;

    if (repoHint) {
      var sel = $('repoSel');
      if (!sel.querySelector('option[value="' + repoHint + '"]')) {
        var o = document.createElement('option');
        o.value = repoHint; o.textContent = repoHint;
        sel.insertBefore(o, sel.firstChild);
      }
      sel.value = repoHint;
      load(false);
    }

    var opts = [];
    try { opts = await loadRepos(); } catch (e) { opts = []; }
    if (!repoHint) {
      if (!opts.length) {
        $('main').innerHTML = '<div class="empty">No se encontraron repositorios con GitHub remote en ~/.copilot/repos.</div>';
        return;
      }
      await load(false);
    }
  })();
})();`;