// Renderer for pr-stacked canvas — Stitch/Tailwind redesign (issue #1).
// Two exports consumed by extension.mjs: INDEX_HTML (shell) and APP_JS (logic).
// NOTE: both are template literals — no backticks and no ${ inside their bodies.
export const INDEX_HTML = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<meta name="theme-color" content="#1A7F37" />
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Crect x='1' y='2' width='6' height='4' rx='1' fill='%230969da'/%3E%3Crect x='9' y='10' width='6' height='4' rx='1' fill='%231a7f37'/%3E%3Cpath d='M7 4 Q12 4 12 10' stroke='%23656d76' fill='none' stroke-width='1.2'/%3E%3C/svg%3E" />
<title>Stacked PRs — GitHub Copilot Canvas</title>
<script src="https://cdn.tailwindcss.com?plugins=forms,container-queries"></script>
<script>
globalThis.tailwind = globalThis.tailwind || {};
globalThis.tailwind.config = {
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'primary': '#1A7F37',
        'on-primary': '#FFFFFF',
        'primary-container': '#DAFBE1',
        'on-primary-container': '#116329',
        'secondary': '#0969DA',
        'on-secondary': '#FFFFFF',
        'secondary-container': '#DDF4FF',
        'on-secondary-container': '#0550AE',
        'tertiary': '#8250DF',
        'on-tertiary': '#FFFFFF',
        'tertiary-container': '#FBEFFF',
        'on-tertiary-container': '#6639BA',
        'error': '#CF222E',
        'on-error': '#FFFFFF',
        'error-container': '#FFEBE9',
        'on-error-container': '#A40E26',
        'warning-container': '#FFF8C5',
        'on-warning-container': '#7D4E00',
        'background': '#FFFFFF',
        'on-background': '#1F2328',
        'surface': '#F6F8FA',
        'surface-dim': '#EAEEF2',
        'surface-bright': '#FFFFFF',
        'surface-container-lowest': '#FFFFFF',
        'surface-container-low': '#F6F8FA',
        'surface-container': '#EFF2F5',
        'surface-container-high': '#EAEEF2',
        'surface-container-highest': '#D0D7DE',
        'on-surface': '#1F2328',
        'on-surface-variant': '#59636E',
        'outline': '#6E7781',
        'outline-variant': '#D0D7DE',
        'inverse-surface': '#24292F',
        'inverse-on-surface': '#FFFFFF',
      },
      borderRadius: {
        'sm': '4px',
        'DEFAULT': '6px',
        'md': '6px',
        'lg': '8px',
        'full': '9999px',
      },
      spacing: {
        'gutter-xs': '4px',
        'gutter-sm': '8px',
        'gutter-md': '12px',
        'gutter-lg': '16px',
        'gutter-xl': '24px',
        'section': '32px',
        'page-margin': '20px',
      },
      fontFamily: {
        'display': ['"Mona Sans"', 'sans-serif'],
        'headline': ['"Mona Sans"', 'sans-serif'],
        'title': ['"Mona Sans"', 'sans-serif'],
        'body': ['"Inter"', 'sans-serif'],
        'label': ['"Inter"', 'sans-serif'],
        'mono': ['"JetBrains Mono"', 'monospace'],
      },
      fontSize: {
        'display-md': ['36px', { lineHeight: '42px', letterSpacing: '-0.5px', fontWeight: '700' }],
        'headline-lg': ['24px', { lineHeight: '30px', letterSpacing: '-0.3px', fontWeight: '600' }],
        'headline-md': ['18px', { lineHeight: '24px', letterSpacing: '-0.2px', fontWeight: '600' }],
        'title-md': ['15px', { lineHeight: '20px', letterSpacing: '-0.1px', fontWeight: '600' }],
        'body-md': ['14px', { lineHeight: '20px', fontWeight: '400' }],
        'body-sm': ['13px', { lineHeight: '18px', fontWeight: '400' }],
        'label-lg': ['13px', { lineHeight: '18px', fontWeight: '600' }],
        'label-md': ['12px', { lineHeight: '16px', letterSpacing: '0.1px', fontWeight: '500' }],
        'label-sm': ['11px', { lineHeight: '14px', letterSpacing: '0.2px', fontWeight: '600' }],
        'mono-md': ['12px', { lineHeight: '16px', fontWeight: '500' }],
        'mono-sm': ['11px', { lineHeight: '14px', fontWeight: '500' }],
      },
    },
  },
};
</script>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Mona+Sans:wght@500;600;700&display=swap" rel="stylesheet">
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block" rel="stylesheet">
<style>
  .material-symbols-outlined {
    display: inline-block; width: 1em; height: 1em; line-height: 1 !important;
    box-sizing: content-box; overflow: hidden; white-space: nowrap;
    direction: ltr; vertical-align: middle; font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 20;
  }
  .pr-card { transition: box-shadow .1s ease-out, border-color .1s ease-out; }
  .pr-card:hover { box-shadow: 0 1px 4px rgba(31,35,40,.12); }
  .pr-card.selected { border-color: #0969DA; box-shadow: 0 0 0 1px #0969DA; }
  @keyframes rise { from { opacity: 0; transform: translateY(8px); } }
  .rise { animation: rise .25s cubic-bezier(.2,0,0,1) backwards; }
  @media (prefers-reduced-motion: reduce) { .rise { animation: none; } }
</style>
</head>
<body class="bg-surface text-on-surface font-body antialiased">

  <!-- Top bar -->
  <header class="sticky top-0 z-20 bg-surface-container-lowest border-b border-outline-variant px-gutter-xl py-gutter-md">
    <div class="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-gutter-md">
      <div class="flex items-center gap-gutter-md">
        <div class="w-9 h-9 rounded-md bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
          <span class="material-symbols-outlined text-headline-md" aria-hidden="true">account_tree</span>
        </div>
        <div>
          <div class="flex items-center gap-gutter-sm">
            <h1 class="font-headline text-headline-md text-on-surface">Stacked PRs Canvas</h1>
            <span role="status" class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm">
              <span class="material-symbols-outlined text-body-sm" aria-hidden="true">smart_toy</span>
              <span>Copilot Canvas</span>
            </span>
          </div>
          <div class="flex items-center gap-gutter-sm mt-0.5 flex-wrap">
            <select id="repoSel" title="Repositorio" class="font-mono text-mono-sm text-on-surface-variant bg-transparent border border-outline-variant rounded px-1.5 py-0.5 max-w-[280px]"></select>
            <span class="text-on-surface-variant" aria-hidden="true">·</span>
            <span class="font-mono text-mono-sm text-on-surface-variant">base: <span id="baseLabel">—</span></span>
            <span class="text-on-surface-variant" aria-hidden="true">·</span>
            <span class="inline-flex items-center gap-1.5 font-label text-label-sm text-primary">
              <span role="status" aria-label="Sesión activa" class="inline-block w-2 h-2 rounded-full bg-primary"></span>
              <span>Sesión activa</span>
            </span>
          </div>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-gutter-sm">
        <div role="tablist" aria-label="Vistas del canvas" class="inline-flex items-center gap-1 p-1 rounded-md bg-surface-container border border-outline-variant">
          <button role="tab" id="tabTree" aria-selected="true" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-surface-container-lowest text-on-surface font-label text-label-lg">
            <span class="material-symbols-outlined text-title-md text-primary" aria-hidden="true">account_tree</span>
            <span>Árbol de Stack</span>
          </button>
          <button role="tab" id="tabOrder" aria-selected="false" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-on-surface-variant font-label text-label-lg hover:text-on-surface">
            <span class="material-symbols-outlined text-title-md" aria-hidden="true">format_list_numbered</span>
            <span>Orden de Merge</span>
          </button>
        </div>
        <select id="stateSel" title="Filtro de estado" class="font-label text-label-lg bg-surface-container-lowest border border-outline-variant rounded px-2 py-1.5">
          <option value="open" selected>Abiertas</option>
          <option value="all">Todas</option>
          <option value="merged">Merged</option>
          <option value="closed">Closed</option>
        </select>
        <button id="refreshBtn" type="button" title="Volver a consultar GitHub" class="inline-flex items-center justify-center w-8 h-8 rounded bg-surface-container-lowest border border-outline-variant text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
          <span class="material-symbols-outlined text-headline-md" aria-hidden="true">refresh</span>
        </button>
      </div>
    </div>
  </header>

  <!-- Main split workspace -->
  <main class="flex-1 max-w-7xl w-full mx-auto px-gutter-xl py-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">

    <!-- Left: tree / merge order -->
    <section class="lg:col-span-7 flex flex-col gap-gutter-lg" aria-label="Árbol de dependencias de Pull Requests">
      <div class="flex flex-wrap items-center justify-between gap-gutter-sm">
        <div id="filterChips" class="flex flex-wrap items-center gap-gutter-xs" role="group" aria-label="Filtrar PRs"></div>
        <span id="syncStatus" class="font-mono text-mono-sm text-on-surface-variant tabular-nums">Cargando…</span>
      </div>
      <div id="rootAnchor" class="hidden items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-md bg-surface-container-lowest border border-outline-variant">
        <span class="material-symbols-outlined text-title-md text-primary" aria-hidden="true">commit</span>
        <span id="rootAnchorBranch" class="font-mono text-mono-md text-on-surface">main</span>
        <span class="text-on-surface-variant" aria-hidden="true">·</span>
        <span id="rootAnchorMeta" class="text-body-sm text-on-surface-variant"></span>
      </div>
      <div id="stackContainer" class="flex flex-col gap-gutter-lg"></div>
    </section>

    <!-- Right: inspector + agent activity -->
    <aside class="lg:col-span-5 lg:sticky lg:top-24 flex flex-col gap-gutter-md" aria-label="Inspector de Pull Request">
      <div id="inspectorPanel" class="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md"></div>
      <div class="bg-surface-container-low border border-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-xs">
        <div class="flex items-center justify-between gap-gutter-sm">
          <div class="flex items-center gap-gutter-xs">
            <span class="material-symbols-outlined text-title-md text-primary" aria-hidden="true">sync_alt</span>
            <span class="font-label text-label-md text-on-surface">Actividad del agente</span>
          </div>
          <span class="font-mono text-mono-sm text-on-surface-variant">gh cli</span>
        </div>
        <p id="agentLog" class="text-body-sm text-on-surface-variant">Esperando datos del repositorio…</p>
      </div>
    </aside>
  </main>

  <!-- Toast -->
  <div id="toastBanner" class="hidden fixed bottom-5 right-5 z-30 bg-inverse-surface text-inverse-on-surface px-4 py-2.5 rounded-md border border-outline-variant items-center gap-2.5" role="status" aria-live="polite" style="display:none">
    <span class="material-symbols-outlined text-title-md text-primary-container" aria-hidden="true">check_circle</span>
    <span id="toastMsg" class="font-label text-label-lg">Acción completada</span>
  </div>

<script src="/app.js"></script>
</body>
</html>`;

export const APP_JS = `(function() {
  var $ = function(id) { return document.getElementById(id); };
  var repoHint = null;
  var current = null;
  var selectedNum = null;
  var viewMode = 'tree';
  var activeFilter = 'all';

  var esc = function(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function(c) {
      if (c === '&') return '&amp;';
      if (c === '<') return '&lt;';
      if (c === '>') return '&gt;';
      if (c === '"') return '&quot;';
      return '&#39;';
    });
  };

  async function getJson(url) { var r = await fetch(url); return r.json(); }

  function nodeByNum(num) {
    var nodes = current ? current.nodes : [];
    for (var i = 0; i < nodes.length; i++) if (nodes[i].number === num) return nodes[i];
    return null;
  }

  function waitingOn(n) {
    var out = [];
    var par = (n.parents || []);
    for (var i = 0; i < par.length; i++) {
      var p = nodeByNum(par[i]);
      if (p && p.state === 'OPEN') out.push(p.number);
    }
    return out;
  }

  function badgeFor(n) {
    if (n.state === 'MERGED') return { cls: 'bg-primary-container text-on-primary-container', icon: 'check_circle', label: 'Merged' };
    if (n.isDraft) return { cls: 'bg-surface-container-high text-on-surface-variant', icon: 'edit_note', label: 'Draft' };
    if (n.state === 'CLOSED') return { cls: 'bg-error-container text-on-error-container', icon: 'cancel', label: 'Cerrada' };
    var wait = waitingOn(n);
    if (wait.length) return { cls: 'bg-warning-container text-on-warning-container', icon: 'sync_problem', label: 'Espera #' + wait.join(', #') };
    if (n.baseUnresolved) return { cls: 'bg-warning-container text-on-warning-container', icon: 'help', label: 'Base sin PR' };
    return { cls: 'bg-secondary-container text-on-secondary-container', icon: 'radio_button_checked', label: 'Abierta' };
  }

  function badgeHtml(n) {
    var b = badgeFor(n);
    return '<span role="status" class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-label text-label-sm ' + b.cls + '">' +
      '<span class="material-symbols-outlined text-body-sm" aria-hidden="true">' + b.icon + '</span>' +
      '<span>' + esc(b.label) + '</span></span>';
  }

  var FILTERS = [
    { key: 'all', label: 'Todas', stat: 'total' },
    { key: 'open', label: 'Abiertas', stat: 'open' },
    { key: 'merged', label: 'Merged', stat: 'merged' },
    { key: 'draft', label: 'Draft', stat: 'draft' },
    { key: 'stacked', label: 'Apiladas', stat: 'stacked' }
  ];

  function matchesFilter(n) {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'open') return n.state === 'OPEN';
    if (activeFilter === 'merged') return n.state === 'MERGED';
    if (activeFilter === 'draft') return n.isDraft && n.state === 'OPEN';
    if (activeFilter === 'stacked') return !n.baseIsDefault;
    return true;
  }

  function renderChips(stats) {
    var html = FILTERS.map(function(f) {
      var count = stats[f.stat] || 0;
      var active = activeFilter === f.key;
      var cls = active
        ? 'bg-inverse-surface text-inverse-on-surface'
        : 'bg-surface-container-lowest border border-outline-variant text-on-surface-variant hover:bg-surface-container-low';
      return '<button type="button" data-filter="' + f.key + '" class="px-2.5 py-1 rounded-full font-label text-label-md transition-colors ' + cls + '">' +
        esc(f.label) + ' (' + count + ')</button>';
    }).join('');
    $('filterChips').innerHTML = html;
  }

  function branchLabel(n) {
    var head = n.head ? esc(n.head) : '?';
    var base = n.baseIsDefault ? esc(current ? current.defaultBranch : 'main') : esc(n.base);
    return head + ' \\u2190 ' + base;
  }

  function cardHtml(n, step) {
    var indent = viewMode === 'tree' ? Math.min(n.depth, 6) * 22 : 0;
    var sel = selectedNum === n.number ? ' selected' : '';
    var stepBadge = viewMode === 'order'
      ? '<span class="inline-flex items-center justify-center w-6 h-6 rounded-full bg-tertiary-container text-on-tertiary-container font-label text-label-sm shrink-0">' + step + '</span>'
      : '';
    var title = esc(n.title);
    var author = n.author ? '<span class="font-label text-label-sm text-on-surface-variant">@' + esc(n.author) + '</span>' : '';
    var created = n.createdAt ? '<span class="font-mono text-mono-sm text-on-surface-variant">' + esc(String(n.createdAt).slice(0, 10)) + '</span>' : '';
    return '<div class="pr-card rise bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-sm cursor-pointer' + sel + '" data-num="' + n.number + '" style="margin-left:' + indent + 'px">' +
      '<div class="flex items-start gap-gutter-sm">' +
        stepBadge +
        '<a href="' + esc(n.url) + '" target="_blank" rel="noopener" class="font-title text-title-md text-on-surface hover:text-secondary no-underline shrink-0">#' + n.number + '</a>' +
        '<a href="' + esc(n.url) + '" target="_blank" rel="noopener" class="font-body text-body-md text-on-surface hover:underline flex-1 min-w-0 truncate">' + title + '</a>' +
        badgeHtml(n) +
      '</div>' +
      '<div class="flex items-center gap-gutter-sm flex-wrap pl-' + (viewMode === 'order' ? '0' : '8') + '">' +
        '<span class="font-mono text-mono-sm text-on-surface-variant">' + branchLabel(n) + '</span>' +
        '<span class="flex-1"></span>' + author + created +
      '</div>' +
    '</div>';
  }

  function stackSectionHtml(comp, idx) {
    var cards = comp.filter(matchesFilter).map(function(n) { return cardHtml(n, n.depth + 1); }).join('');
    if (!cards) return '';
    var base = esc(current.defaultBranch);
    return '<section class="rise bg-surface-container-low/40 border border-outline-variant rounded-lg p-gutter-md" style="animation-delay:' + Math.min(idx * 40, 240) + 'ms">' +
      '<div class="flex items-center gap-gutter-sm mb-gutter-sm">' +
        '<span class="material-symbols-outlined text-title-md text-tertiary" aria-hidden="true">lan</span>' +
        '<span class="font-headline text-body-md text-on-surface">Stack ' + (idx + 1) + ' \\u00B7 ' + comp.length + ' PR' + (comp.length > 1 ? 's' : '') + '</span>' +
        '<span class="flex-1"></span>' +
        '<span class="font-mono text-mono-sm text-on-surface-variant">base: ' + base + '</span>' +
      '</div>' +
      '<div class="flex flex-col gap-gutter-sm">' + cards + '</div>' +
    '</section>';
  }

  function isoSectionHtml(singles) {
    var cards = singles.filter(matchesFilter).map(function(n) { return cardHtml(n, 1); }).join('');
    if (!cards) return '';
    return '<section class="rise">' +
      '<div class="flex items-center gap-gutter-sm mb-gutter-sm">' +
        '<span class="material-symbols-outlined text-title-md text-on-surface-variant" aria-hidden="true">git_branch</span>' +
        '<span class="font-headline text-body-md text-on-surface">PRs sin apilar \\u00B7 ' + singles.length + '</span>' +
      '</div>' +
      '<div class="flex flex-col gap-gutter-sm">' + cards + '</div>' +
    '</section>';
  }

  function renderOrderList() {
    var items = current.mergeOrder.filter(function(m) {
      var n = nodeByNum(m.number);
      return n ? matchesFilter(n) : true;
    });
    if (!items.length) return '<div class="text-body-sm text-on-surface-variant text-center py-section">Nada que mostrar con el filtro actual.</div>';
    var rows = items.map(function(m, i) {
      var n = nodeByNum(m.number) || m;
      var blocked = (m.blockedBy && m.blockedBy.length)
        ? '<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-error-container text-on-error-container font-label text-label-sm"><span class="material-symbols-outlined text-body-sm" aria-hidden="true">block</span>espera #' + m.blockedBy.join(', #') + '</span>'
        : '';
      return '<li class="rise flex items-center gap-gutter-md bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-md" style="animation-delay:' + Math.min(i * 30, 240) + 'ms">' +
        '<span class="inline-flex items-center justify-center w-7 h-7 rounded-full bg-tertiary-container text-on-tertiary-container font-label text-label-md shrink-0">' + (i + 1) + '</span>' +
        '<a href="' + esc(n.url || '#') + '" target="_blank" rel="noopener" class="font-title text-title-md text-on-surface hover:text-secondary no-underline shrink-0">#' + m.number + '</a>' +
        '<span class="font-body text-body-md text-on-surface flex-1 min-w-0 truncate">' + esc(m.title) + '</span>' +
        blocked +
      '</li>';
    }).join('');
    return '<section class="rise bg-surface-container-low/40 border border-outline-variant rounded-lg p-gutter-md">' +
      '<div class="flex items-center gap-gutter-sm mb-gutter-sm">' +
        '<span class="material-symbols-outlined text-title-md text-primary" aria-hidden="true">format_list_numbered</span>' +
        '<span class="font-headline text-body-md text-on-surface">Orden recomendado de merge \\u00B7 ' + items.length + '</span>' +
        '<span class="flex-1"></span>' +
        '<button type="button" id="copyOrder" class="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-outline-variant bg-surface-container-lowest font-label text-label-sm text-on-surface-variant hover:bg-surface-container-low"> <span class="material-symbols-outlined text-body-sm" aria-hidden="true">content_copy</span>Copiar</button>' +
      '</div>' +
      '<ol class="flex flex-col gap-gutter-sm list-none p-0 m-0">' + rows + '</ol>' +
    '</section>';
  }

  function renderTree() {
    var nodesByNum = {};
    for (var i = 0; i < current.nodes.length; i++) nodesByNum[current.nodes[i].number] = current.nodes[i];
    var multi = [], singles = [];
    for (var s = 0; s < current.stacks.length; s++) {
      var comp = current.stacks[s].map(function(num) { return nodesByNum[num]; }).filter(Boolean);
      if (comp.length > 1) multi.push(comp); else singles.push(comp[0]);
    }
    var parts = [];
    for (var m = 0; m < multi.length; m++) parts.push(stackSectionHtml(multi[m], m));
    parts.push(isoSectionHtml(singles));
    $('stackContainer').innerHTML = parts.join('') || '<div class="text-body-sm text-on-surface-variant text-center py-section">Nada que mostrar con el filtro actual.</div>';
  }

  function renderOrder() { $('stackContainer').innerHTML = renderOrderList(); }

  function renderInspector() {
    var panel = $('inspectorPanel');
    var n = selectedNum != null ? nodeByNum(selectedNum) : null;
    if (!n) {
      var s = current ? current.stats : null;
      panel.innerHTML = '<div class="flex flex-col gap-gutter-sm">' +
        '<div class="flex items-center gap-gutter-sm">' +
          '<span class="material-symbols-outlined text-headline-md text-on-surface-variant" aria-hidden="true">touch_app</span>' +
          '<span class="font-headline text-title-md text-on-surface">Inspector</span>' +
        '</div>' +
        '<p class="text-body-sm text-on-surface-variant">Selecciona una PR del \\u00E1rbol para ver su detalle.</p>' +
        (s ? '<div class="grid grid-cols-2 gap-gutter-sm text-body-sm">' +
          '<div class="bg-surface-container-low rounded-md p-gutter-sm"><div class="font-label text-label-sm text-on-surface-variant">PRs</div><div class="font-headline text-headline-md text-on-surface">' + s.total + '</div></div>' +
          '<div class="bg-surface-container-low rounded-md p-gutter-sm"><div class="font-label text-label-sm text-on-surface-variant">Apiladas</div><div class="font-headline text-headline-md text-on-surface">' + s.stacked + '</div></div>' +
        '</div>' : '') +
      '</div>';
      return;
    }
    var wait = waitingOn(n);
    var parentsTxt = (n.parents && n.parents.length) ? n.parents.map(function(p) { return '#' + p; }).join(', ') : '—';
    var rows =
      '<div class="flex flex-col gap-gutter-xs"><span class="font-label text-label-sm text-on-surface-variant">Ramas</span>' +
        '<span class="font-mono text-mono-md text-on-surface">' + branchLabel(n) + '</span></div>' +
      '<div class="flex flex-col gap-gutter-xs"><span class="font-label text-label-sm text-on-surface-variant">Profundidad en el stack</span>' +
        '<span class="font-body text-body-md text-on-surface">' + n.depth + '</span></div>' +
      '<div class="flex flex-col gap-gutter-xs"><span class="font-label text-label-sm text-on-surface-variant">Depende de</span>' +
        '<span class="font-body text-body-md text-on-surface">' + esc(parentsTxt) + '</span></div>' +
      (n.author ? '<div class="flex flex-col gap-gutter-xs"><span class="font-label text-label-sm text-on-surface-variant">Autor</span><span class="font-body text-body-md text-on-surface">@' + esc(n.author) + '</span></div>' : '') +
      (n.createdAt ? '<div class="flex flex-col gap-gutter-xs"><span class="font-label text-label-sm text-on-surface-variant">Creada</span><span class="font-mono text-mono-md text-on-surface">' + esc(String(n.createdAt).slice(0, 10)) + '</span></div>' : '') +
      (wait.length ? '<div class="flex items-center gap-gutter-xs text-on-warning-container"><span class="material-symbols-outlined text-title-md" aria-hidden="true">sync_problem</span><span class="text-body-sm">Espera a que se mergeen: ' + wait.map(function(w) { return '#' + w; }).join(', ') + '</span></div>' : '') +
      (n.baseUnresolved ? '<div class="flex items-center gap-gutter-xs text-on-warning-container"><span class="material-symbols-outlined text-title-md" aria-hidden="true">help</span><span class="text-body-sm">La rama base no corresponde a ninguna PR del repo.</span></div>' : '');
    panel.innerHTML = '<div class="flex flex-col gap-gutter-md">' +
      '<div class="flex items-start justify-between gap-gutter-sm">' +
        '<div class="flex items-center gap-gutter-sm min-w-0">' +
          '<span class="font-title text-title-md text-on-surface-variant shrink-0">#' + n.number + '</span>' +
          '<span class="font-headline text-title-md text-on-surface truncate">' + esc(n.title) + '</span>' +
        '</div>' +
        badgeHtml(n) +
      '</div>' +
      rows +
      '<a href="' + esc(n.url) + '" target="_blank" rel="noopener" class="inline-flex items-center justify-center gap-2 px-3 py-2 rounded-md bg-primary text-on-primary font-label text-label-lg hover:opacity-90 no-underline">' +
        '<span class="material-symbols-outlined text-title-md" aria-hidden="true">open_in_new</span>Abrir en GitHub</a>' +
    '</div>';
  }

  function render() {
    if (current.error) {
      $('syncStatus').textContent = '';
      $('stackContainer').innerHTML = '<div class="err-card rise bg-error-container border border-error rounded-lg p-gutter-lg flex items-start gap-gutter-md">' +
        '<span class="material-symbols-outlined text-headline-md text-on-error-container" aria-hidden="true">error</span>' +
        '<span class="flex-1 text-body-md text-on-error-container">' + esc(current.error) + '</span>' +
        '<button type="button" data-action="retry" class="px-3 py-1.5 rounded-md bg-surface-container-lowest border border-outline-variant font-label text-label-lg">Reintentar</button></div>';
      $('inspectorPanel').innerHTML = '';
      return;
    }
    $('baseLabel').textContent = current.defaultBranch;
    var anchor = $('rootAnchor');
    anchor.classList.remove('hidden');
    anchor.classList.add('flex');
    $('rootAnchorBranch').textContent = current.defaultBranch;
    $('rootAnchorMeta').textContent = current.stats.stacked + ' PRs apiladas \\u00B7 ' + current.mergeOrder.length + ' en el orden de merge';
    renderChips(current.stats);
    if (viewMode === 'tree') renderTree(); else renderOrder();
    renderInspector();
    $('agentLog').innerHTML = 'Agente leyó el grafo de <span class="font-mono text-mono-sm text-on-surface">' + esc(current.repo) + '</span> (' + current.stats.total + ' PRs, ' + current.stats.stacked + ' apiladas).';
  }

  function selectPr(num) {
    selectedNum = selectedNum === num ? null : num;
    render();
  }

  function setViewMode(mode) {
    viewMode = mode;
    var t = $('tabTree'), o = $('tabOrder');
    var on = 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-surface-container-lowest text-on-surface font-label text-label-lg';
    var off = 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-on-surface-variant font-label text-label-lg hover:text-on-surface';
    t.className = mode === 'tree' ? on : off;
    o.className = mode === 'order' ? on : off;
    t.setAttribute('aria-selected', mode === 'tree' ? 'true' : 'false');
    o.setAttribute('aria-selected', mode === 'order' ? 'true' : 'false');
    t.querySelector('.material-symbols-outlined').className = 'material-symbols-outlined text-title-md' + (mode === 'tree' ? ' text-primary' : '');
    o.querySelector('.material-symbols-outlined').className = 'material-symbols-outlined text-title-md' + (mode === 'order' ? ' text-primary' : '');
    render();
  }

  function setFilter(f) { activeFilter = f; render(); }

  var toastTimer = null;
  function showToast(msg) {
    var t = $('toastBanner');
    $('toastMsg').textContent = msg;
    t.style.display = 'flex';
    t.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function() { t.style.display = 'none'; }, 2500);
  }

  async function loadRepos() {
    var sel = $('repoSel');
    var auto = await getJson('/api/repo');
    var scan = await getJson('/api/repos');
    var opts = [];
    if (auto && auto.repo) opts.push({ repo: auto.repo, label: auto.repo + ' (sesión activa)' });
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
    $('syncStatus').textContent = 'Consultando GitHub\\u2026';
    var url = '/api/stacks?repo=' + encodeURIComponent(repo) + '&state=' + encodeURIComponent(state);
    if (force) url += '&force=1';
    try {
      current = await getJson(url);
    } catch (e) {
      current = { error: 'No se pudo consultar GitHub: ' + (e && e.message ? e.message : e) };
    }
    render();
    if (!current.error) {
      $('syncStatus').textContent = 'Sincronizado ' + new Date(current.fetchedAt).toLocaleTimeString();
      if (force) showToast('Stack sincronizado con GitHub');
    }
  }

  $('refreshBtn').addEventListener('click', function() { load(true); });
  $('stateSel').addEventListener('change', function() { load(false); });
  $('repoSel').addEventListener('change', function() { selectedNum = null; load(false); });
  $('tabTree').addEventListener('click', function() { setViewMode('tree'); });
  $('tabOrder').addEventListener('click', function() { setViewMode('order'); });
  $('filterChips').addEventListener('click', function(ev) {
    var b = ev.target.closest('[data-filter]');
    if (b) setFilter(b.dataset.filter);
  });
  $('stackContainer').addEventListener('click', function(ev) {
    if (ev.target.closest('a')) return;
    var copy = ev.target.closest('#copyOrder');
    if (copy && current) {
      var lines = current.mergeOrder.map(function(m) { return '#' + m.number + ' ' + m.title; });
      navigator.clipboard.writeText(lines.join('\\n')).then(function() { showToast('Orden de merge copiado'); }).catch(function() { showToast('No se pudo copiar'); });
      return;
    }
    var card = ev.target.closest('[data-num]');
    if (card) selectPr(parseInt(card.dataset.num, 10));
  });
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
        $('stackContainer').innerHTML = '<div class="text-body-sm text-on-surface-variant text-center py-section">No se encontraron repositorios con GitHub remote en ~/.copilot/repos.</div>';
        $('syncStatus').textContent = '';
        return;
      }
      await load(false);
    }
  })();
})();`;