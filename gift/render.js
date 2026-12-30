// Кусок ролика: node render.js <p|l|r|t> "<пожелание>" <k> <n> <папка>   (все куски собирает film.sh)
const { chromium } = require('playwright'), { spawn } = require('child_process'), { once } = require('events');
(async () => {
  const [f, wish, k, n, dir] = process.argv.slice(2), FPS = 30, TOTAL = 23 * FPS;
  const from = Math.floor(TOTAL * k / n), to = Math.floor(TOTAL * (+k + 1) / n);
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 432, height: 768 }, deviceScaleFactor: 2.5 });
  await p.goto('file://' + __dirname + '/index.html');
  await p.evaluate(([f, w]) => film(f, w), [f, wish]);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', FPS, '-i', '-', '-c:v', 'libx264', '-crf', '23', '-preset', 'fast', '-threads', '1', '-pix_fmt', 'yuv420p', `${dir}/part${k}.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = once(ff, 'close');
  for (let i = from; i < to; i++) {
    await p.evaluate(t => seek(t), i / FPS);
    if (!ff.stdin.write(await p.screenshot({ type: 'jpeg', quality: 95 }))) await once(ff.stdin, 'drain');
  }
  ff.stdin.end(); const [code] = await done; await b.close(); process.exit(code);
})().catch(e => { console.error(e); process.exit(1); });
