// Frame-by-frame export: node render.mjs [out.mp4] [--fps 30] [--from 0] [--to 175.6] [--workers 3]
// Serves this folder over HTTP, drives index.html?export in headless Chromium,
// pipes JPEG frames into ffmpeg, then muxes the song.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'); // resolved via NODE_PATH / local install
import { spawn } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const out = path.resolve(args[0] && !args[0].startsWith('--') ? args[0] : path.join(dir, 'out', 'qart-na-your-year-lyric-video.mp4'));
const fps = +opt('fps', 30);
const from = +opt('from', 0);
const to = +opt('to', 175.58);
const workers = +opt('workers', 3);
fs.mkdirSync(path.dirname(out), { recursive: true });

const types = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
const server = http.createServer((req, res) => {
  const p = path.join(dir, decodeURIComponent(req.url.split('?')[0]));
  if (!p.startsWith(dir) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
}).listen(0);
const port = server.address().port;

const total = Math.round((to - from) * fps);
const per = Math.ceil(total / workers);
const tmp = fs.mkdtempSync(path.join(path.dirname(out), '.seg-'));
const browser = await chromium.launch();

async function work(w) {
  const a = w * per, b = Math.min(total, a + per);
  if (a >= b) return null;
  const seg = path.join(tmp, `seg${w}.mp4`);
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', String(fps), seg], { stdio: ['pipe', 'inherit', 'inherit'] });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await page.goto(`http://localhost:${port}/index.html?export`);
  await page.waitForFunction(() => window.ready === true);
  for (let f = a; f < b; f++) {
    const t = from + f / fps;
    const b64 = await page.evaluate(t => { window.renderAt(t); return document.getElementById('c').toDataURL('image/jpeg', 0.95).split(',')[1]; }, t);
    if (!ff.stdin.write(Buffer.from(b64, 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
    if (w === 0 && (f - a) % 150 === 0) console.log(`frames ${f - a}/${b - a} (worker 0)`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  await page.close();
  return seg;
}

const segs = (await Promise.all([...Array(workers).keys()].map(work))).filter(Boolean);
await browser.close();
server.close();
const list = path.join(tmp, 'list.txt');
fs.writeFileSync(list, segs.map(s => `file '${s}'`).join('\n'));
await new Promise((res, rej) => spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list,
  '-ss', String(from), '-t', String(to - from), '-i', path.join(dir, 'audio.mp3'),
  '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', out],
  { stdio: 'inherit' }).on('close', c => c ? rej(new Error('ffmpeg ' + c)) : res()));
fs.rmSync(tmp, { recursive: true, force: true });
console.log('wrote', out);
