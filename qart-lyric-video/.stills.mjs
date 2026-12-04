import { chromium } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const dir = '/home/user/awards/qart-lyric-video';
const ts = process.argv[2].split(',').map(Number); const outd = process.argv[3];
const server = http.createServer((q, r) => { const p = path.join(dir, q.url.split('?')[0]); if (!fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.end(fs.readFileSync(p)); }).listen(0);
const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1920, height: 1080 } });
pg.on('console', m => console.log('console:', m.text())); pg.on('pageerror', e => console.log('err:', e.message));
await pg.goto(`http://localhost:${server.address().port}/index.html?export`);
await pg.waitForFunction(() => window.ready === true, null, { timeout: 15000 });
for (const t of ts) { const d = await pg.evaluate(t => { renderAt(t); return document.getElementById('c').toDataURL('image/jpeg', .85).split(',')[1]; }, t); fs.writeFileSync(`${outd}/s_${t}.jpg`, Buffer.from(d, 'base64')); }
await b.close(); server.close();
