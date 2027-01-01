import { escapeHtml as esc, renderMarkdown } from './markdown.mjs';
import { assetTags } from './assets.mjs';

const SITE = 'https://ostrojs.com';
const ARROW = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-arrow-down-circle" viewBox="0 0 16 16" aria-hidden="true"><path fill-rule="evenodd" d="M1 8a7 7 0 1 0 14 0A7 7 0 0 0 1 8zm15 0A8 8 0 1 1 0 8a8 8 0 0 1 16 0zM8.5 4.5a.5.5 0 0 0-1 0v5.793L5.354 8.146a.5.5 0 1 0-.708.708l3 3a.5.5 0 0 0 .708 0l3-3a.5.5 0 0 0-.708-.708L8.5 10.293V4.5z" /></svg>';
const snake = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');

const hasContent = (s) => s.md || s.children.length;

function head(ctx) {
    const { version, page } = ctx;
    const url = `${SITE}/docs/${version}/${page.slug}`;
    const desc = `Learn ${esc(page.meta.title)} in OstroJS ${version} — the full-featured TypeScript &amp; Node.js MVC framework with expressive syntax and modular @ostro/* packages.`;
    return `<meta charset="utf-8" />
    <title>${esc(page.meta.title)} - OstroJS - The Full Featured TypeScript &amp; Node.js MVC Framework</title>
    <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
    <meta name="robots" content="index, follow" />
    <link rel="canonical" href="${url}" />
    <link rel="icon" href="/favicon.ico" />
    <meta name="description" content="${desc}" />
    <meta property="og:type" content="article" />
    <meta property="og:url" content="${url}" />
    <meta property="og:title" content="${esc(page.meta.title)} - OstroJS Documentation" />
    <meta property="og:description" content="${desc}" />
    <meta property="og:image" content="${SITE}/images/og-image.jpg" />
    <meta name="twitter:card" content="summary_large_image" />
    ${assetTags(['src/css/bootstrap.css', 'src/css/document.css', 'src/css/prism.css', 'src/js/document.js'])}`;
}

function sidebar({ version, data, page }) {
    return data.categories.map((cat) => {
        const key = snake(cat.name);
        const open = cat.name === page.category;
        const items = cat.pages.map((p) => `<li${p.slug === page.slug ? ' class="active"' : ''}><a href="/docs/${version}/${p.slug}">${esc(p.name)}</a></li>`).join('\n');
        return `<div class="accordion-item">
    <h2 class="accordion-header" id="${key}"><button class="accordion-button ${open ? '' : 'collapsed'}" type="button" data-bs-toggle="collapse" data-bs-target="#${key}-collapse" aria-expanded="${open}" aria-controls="${key}-collapse">${esc(cat.name)}</button></h2>
    <div id="${key}-collapse" class="accordion-collapse collapse ${open ? 'show' : ''}" aria-labelledby="${key}" data-bs-parent="#accordionExample"><div class="accordion-body"><ul>${items}</ul></div></div>
</div>`;
    }).join('\n');
}

function toc(tree) {
    return tree.filter(hasContent).map((p) => `<ul class="list-unstyled"><li>
<a class="section-list-title parent-title-top" href="#${p.id}">${esc(p.title)}</a>
<ul class="list-unstyled list-child">${p.children.filter((c) => c.level === 2).map((c) => `<li><a class="section-list-title child-title-top" href="#${c.id}">${esc(c.title)}</a></li>`).join('')}</ul>
</li></ul>`).join('\n');
}

function body(tree, version) {
    const out = [];
    const emit = (s) => {
        if (!hasContent(s)) return;
        const tag = `h${s.level + 1}`;
        const cls = ['section-list-parent', 'section-list-child', 'section-list-subchild'][s.level - 1] || 'section-list-subchild';
        out.push(`<${tag} id="${s.id}" class="section-list-item ${cls}"><a class="section-list-title" href="#${s.id}">${esc(s.title)}</a></${tag}>`);
        if (s.md) out.push(`<div class="section-list-content">${renderMarkdown(s.md, version)}</div>`);
        s.children.forEach(emit);
    };
    tree.forEach(emit);
    return out.join('\n');
}

function pager({ version, data, page }) {
    const i = data.ordered.indexOf(page.slug);
    const link = (slug, label, cls) => slug ? `<a class="${cls}" href="/docs/${version}/${slug}">${label}</a>` : '<span></span>';
    const title = (slug) => esc(data.pages.get(slug).name);
    const prev = data.ordered[i - 1];
    const next = data.ordered[i + 1];
    return `<nav class="page-nav" aria-label="Page navigation">${link(prev, prev ? `&larr; ${title(prev)}` : '', 'page-nav-prev')}${link(next, next ? `${title(next)} &rarr;` : '', 'page-nav-next')}</nav>`;
}

export function renderDocPage(ctx) {
    const { version, versions, slugMap, page, editPrefix = '' } = ctx;
    const options = versions.map((v) => `<option value="${v}"${v === version ? ' selected' : ''}>${v}</option>`).join('');
    const banner = version === '2.x' ? '' : `<div class="archive-banner">You are viewing the OstroJS ${version} documentation, which is no longer updated. <a href="/docs/2.x/${slugMap['2.x'].includes(page.slug) ? page.slug : 'installation'}">Switch to 2.x</a> for the latest release.</div>`;
    const edit = version === '2.x' ? `<p class="edit-page"><a href="https://github.com/ostrojs/docs/edit/dev/${editPrefix}${page.slug}.md" rel="noopener">Edit this page on GitHub</a></p>` : '';
    return `<!DOCTYPE html>
<html lang="en">
<head>
    ${head(ctx)}
</head>
<body>
<div class="d-flex" id="wrapper">
    <div class="border-end" id="sidebar-wrapper">
        <div class="sidebar-heading border-bottom"><a class="navbar-brand" href="/" title="OstroJS" style="color: #fff;"><img src="/images/logo.png" alt="ostrojs" style="margin-top:-4px;" /><span>OstroJS</span></a></div>
        <div class="accordion" id="accordionExample">
${sidebar(ctx)}
        </div>
    </div>
    <div id="page-content-wrapper">
        <nav><div class="container-fluid">
            <div class="menu_toggle"><div class="mobile-menu"><a href="/">OstroJS</a><div id="sidebarToggle"><span></span><span></span><span></span><span></span></div></div></div>
            <div class="menuBar"><div class="row">
                <div class="col-md-8 search-box col-lg-8 mb-2"><div class="form-group"><input type="search" id="search" class="form-control" placeholder="Search docs..." aria-label="Search documentation"></div><ul id="search-list"></ul></div>
                <div class="col-md-4"><div class="form-group select_version"><select class="form-control" aria-label="Documentation version" onchange="changeVersion(event)">${options}</select>${ARROW}</div></div>
            </div></div>
        </div></nav>
        <div class="container">${banner}<h1 class="heading-title">${esc(page.meta.title)}</h1><div id="section-toc">${toc(page.tree)}</div></div>
        <div class="container"><div id="section-list">
${body(page.tree, version)}
        </div>${edit}${pager(ctx)}</div>
    </div>
</div>
<script type="text/javascript">
    var OSTRO_SLUGS = ${JSON.stringify(slugMap)};
    function changeVersion(event) {
        var v = event.target.value, slug = ${JSON.stringify(page.slug)};
        var ok = OSTRO_SLUGS[v] && OSTRO_SLUGS[v].indexOf(slug) !== -1;
        document.location = '/docs/' + encodeURIComponent(v) + '/' + (ok ? slug : 'installation');
    }
</script>
</body>
</html>
`;
}
