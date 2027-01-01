// Generates Cloudflare `_redirects` and `_headers` from edge.config.json so both hosts share one config.
import fs from 'node:fs';

const toSplat = (p) => p.replace(/:path\*/g, '*').replace(/\/\*$/, '/*');
const dest = (d) => d.replace(/:path\*/g, ':splat');

export function buildRedirects(config) {
    const lines = [];
    for (const r of config.redirects || []) {
        const status = r.permanent ? 301 : 302;
        lines.push(`${toSplat(r.source)} ${dest(r.destination)} ${status}`);
    }
    for (const r of config.rewrites || []) lines.push(`${toSplat(r.source)} ${dest(r.destination)} 200`);
    return lines.join('\n') + '\n';
}

export function buildHeaders(config) {
    const blocks = [];
    for (const h of config.headers || []) {
        const source = h.source.replace(/\(\.\*\)/g, '*');
        if (source.includes('-*.json')) continue; // wildcard mid-path is unsupported; default caching is fine
        blocks.push(`${source}\n${h.headers.map((x) => `  ${x.key}: ${x.value}`).join('\n')}`);
    }
    return blocks.join('\n\n') + '\n';
}

export function writeEdgeConfig(outDir = 'dist') {
    const config = JSON.parse(fs.readFileSync('edge.config.json', 'utf8'));
    fs.writeFileSync(`${outDir}/_redirects`, buildRedirects(config));
    fs.writeFileSync(`${outDir}/_headers`, buildHeaders(config));
}
