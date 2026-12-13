// Renderiza o piloto: node render.cjs → piloto-m1-gancho.mp4 (1280×720, 25 fps, sem som)
const { chromium } = require('playwright');
const { execSync } = require('child_process');
const fs = require('fs');
(async () => {
  const FPS = 25, DUR = 30;
  fs.mkdirSync('frames', { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await p.goto('file://' + __dirname + '/cena.html'); await p.waitForTimeout(1500);
  for (let i = 0; i < FPS * DUR; i++) {
    await p.evaluate((t) => window.render(t), i / FPS);
    await p.screenshot({ path: `frames/f${String(i).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 90 });
  }
  await b.close();
  execSync(`ffmpeg -y -loglevel error -framerate ${FPS} -i frames/f%04d.jpg -c:v libx264 -pix_fmt yuv420p -crf 20 -movflags +faststart piloto-m1-gancho.mp4`);
  execSync(`ffmpeg -y -loglevel error -i piloto-m1-gancho.mp4 -vf scale=-2:240 -c:v libx264 -crf 30 -profile:v baseline -movflags +faststart piloto-m1-gancho-240p.mp4`);
  fs.rmSync('frames', { recursive: true });
  console.log('ok');
})();
