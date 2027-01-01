// Generates all HTML + machine-readable files into dist/ (run after `vite build`).
import fs from 'node:fs';
import path from 'node:path';
import { loadVersion } from './lib/nav.mjs';
import { renderDocPage } from './lib/template-doc.mjs';
import { buildSearchIndex } from './lib/search-index.mjs';
import { llmPageText, llmIndexText, llmsTxt, aiContextJson } from './lib/llm.mjs';
import { sitemapXml, redirectPage } from './lib/seo.mjs';
import { renderStatic } from './lib/static-pages.mjs';
import { writeEdgeConfig } from './lib/edge-config.mjs';

const VERSIONS = ['2.x', '1.x'];
const out = (file, content) => {
    fs.mkdirSync(path.dirname(path.join('dist', file)), { recursive: true });
    fs.writeFileSync(path.join('dist', file), content);
};

const docDir = (v) => (fs.existsSync(`.docs/${v}/docs/documentation.md`) ? `.docs/${v}/docs` : `.docs/${v}`);
const docsDirs = Object.fromEntries(VERSIONS.map((v) => [v, docDir(v)]));
const data = Object.fromEntries(VERSIONS.map((v) => [v, loadVersion(docsDirs[v])]));
const slugMap = Object.fromEntries(VERSIONS.map((v) => [v, data[v].ordered]));
let count = 0;

for (const version of VERSIONS) {
    const editPrefix = docsDirs[version].endsWith('/docs') ? 'docs/' : '';
    for (const page of data[version].pages.values()) {
        out(`docs/${version}/${page.slug}/index.html`, renderDocPage({ version, versions: VERSIONS, slugMap, data: data[version], page, editPrefix }));
        const raw = fs.readFileSync(`${docsDirs[version]}/${page.slug}.md`, 'utf8');
        out(`llm/${version}/${page.slug}`, llmPageText(version, page, raw));
        count++;
    }
    out(`search-index-${version}.json`, buildSearchIndex(data[version]));
    out(`llm-index/${version}.txt`, llmIndexText(version, data[version]));
    out(`docs/${version}/index.html`, redirectPage(`/docs/${version}/installation`));
}

out('docs/index.html', redirectPage('/docs/2.x/installation'));
out('llms.txt', llmsTxt(data['2.x']));
out('api/ai/context.json', aiContextJson(data));
out('site.xml', sitemapXml(data));
for (const name of ['privacy', 'terms']) out(`${name}/index.html`, renderStatic(name));
out('index.html', renderStatic('home'));
out('404.html', renderStatic('404'));
writeEdgeConfig();
console.log(`Built ${count} doc pages, ${VERSIONS.length} search indexes, static pages, llm + sitemap files.`);
