// Serves dist/ locally using the same redirects/rewrites/headers as edge.config.json.
import fs from 'node:fs';
import { spawn } from 'node:child_process';

const config = JSON.parse(fs.readFileSync('edge.config.json', 'utf8'));
fs.writeFileSync('.serve.json', JSON.stringify(config));
spawn('npx', ['--yes', 'serve', 'dist', '-l', process.env.PORT || '4173', '--no-clipboard', '-c', '../.serve.json'], { stdio: 'inherit' });
