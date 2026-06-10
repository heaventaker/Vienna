const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

const BROWSER_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const OUT_DIR = path.join(__dirname, 'mockups');

// ── 캡처할 페이지 목록 ──────────────────────────────────────
const PAGES = [
  { slug: 'home',        url: '/',            label: '홈'          },
  { slug: 'community',   url: '/community',   label: '커뮤니티'    },
  { slug: 'projects',    url: '/projects',    label: '프로젝트'    },
  { slug: 'freelancers', url: '/freelancers', label: '프리랜서 찾기'},
  { slug: 'vienna-zone', url: '/vienna-zone', label: '비엔나 존'   },
];

// ── 기기 프리셋 ──────────────────────────────────────────────
const DEVICES = [
  { name: 'desktop', label: '데스크탑', viewport: { width: 1440, height: 900,  deviceScaleFactor: 1 } },
  { name: 'tablet',  label: '태블릿',   viewport: { width: 768,  height: 1024, deviceScaleFactor: 2 } },
  { name: 'mobile',  label: '모바일',   viewport: { width: 390,  height: 844,  deviceScaleFactor: 2 } },
];

// ── 기기 프레임 HTML 생성 ───────────────────────────────────
function frameHtml(deviceName, dataUri) {
  const bg = '#0d0d18';

  if (deviceName === 'desktop') return `<!DOCTYPE html><html><head><meta charset="UTF-8"><style>
    *{box-sizing:border-box;margin:0;padding:0}
    body{background:${bg};display:flex;align-items:center;justify-content:center;width:1100px;height:780px;overflow:hidden}
    .w{position:relative;width:960px}
    .lid{background:linear-gradient(160deg,#3a3a3a,#252525);border-radius:14px 14px 0 0;padding:18px 18px 14px;box-shadow:0 0 0 1px #555 inset,0 -1px 0 #111 inset}
    .cam{width:8px;height:8px;background:#111;border-radius:50%;margin:0 auto 10px;opacity:.7}
    .screen{background:#111;border-radius:5px;overflow:hidden;aspect-ratio:16/10;box-shadow:0 0 0 1px #111 inset}
    .screen img{width:100%;height:100%;object-fit:cover;object-position:top center;display:block}
    .hinge{height:5px;background:linear-gradient(#444,#2a2a2a);border-radius:0 0 3px 3px}
    .base{background:linear-gradient(160deg,#c8c8c8,#b0b0b0);height:20px;border-radius:0 0 6px 6px;box-shadow:0 4px 16px rgba(0,0,0,.4)}
    .base::after{content:'';display:block;width:64px;height:5px;background:rgba(0,0,0,.15);border-radius:3px;margin:7px auto}
    .foot{background:linear-gradient(160deg,#a0a0a0,#888);height:12px;margin:0 100px;border-radius:0 0 10px 10px;box-shadow:0 4px 8px rgba(0,0,0,.25)}
  </style></head><body><div class="w">
    <div class="lid"><div class="cam"></div><div class="screen"><img src="${dataUri}"/></div></div>
    <div class="hinge"></div><div class="base"></div><div class="foot"></div>
  </div></body></html>`;

  if (deviceName === 'tablet') return `<!DOCTYPE html><html><head><meta charset="UTF-8"><style>
    *{box-sizing:border-box;margin:0;padding:0}
    body{background:${bg};display:flex;align-items:center;justify-content:center;width:560px;height:820px;overflow:hidden}
    .w{width:460px;background:linear-gradient(160deg,#2e2e2e,#1c1c1c);border-radius:28px;padding:22px 14px 20px;box-shadow:0 0 0 1px #505050,0 0 0 3px #111,0 28px 70px rgba(0,0,0,.65)}
    .cam{width:7px;height:7px;background:#111;border-radius:50%;margin:0 auto 12px;opacity:.6}
    .screen{background:#000;border-radius:12px;overflow:hidden;aspect-ratio:3/4}
    .screen img{width:100%;height:100%;object-fit:cover;object-position:top;display:block}
    .home{width:40px;height:40px;background:linear-gradient(145deg,#2e2e2e,#1a1a1a);border-radius:50%;margin:14px auto 0;border:2px solid #444;box-shadow:0 2px 6px rgba(0,0,0,.4)}
  </style></head><body><div class="w">
    <div class="cam"></div>
    <div class="screen"><img src="${dataUri}"/></div>
    <div class="home"></div>
  </div></body></html>`;

  if (deviceName === 'mobile') return `<!DOCTYPE html><html><head><meta charset="UTF-8"><style>
    *{box-sizing:border-box;margin:0;padding:0}
    body{background:${bg};display:flex;align-items:center;justify-content:center;width:380px;height:820px;overflow:hidden}
    .outer{width:288px;background:#111;border-radius:50px;padding:5px;box-shadow:0 0 0 1px #333,0 30px 80px rgba(0,0,0,.75)}
    .w{position:relative;background:linear-gradient(160deg,#2e2e2e,#1c1c1c);border-radius:46px;padding:14px 10px}
    .notch{position:absolute;top:14px;left:50%;transform:translateX(-50%);width:100px;height:26px;background:#111;border-radius:0 0 18px 18px;z-index:10}
    .sb{position:absolute;right:-3px;top:90px;width:4px;height:32px;background:#333;border-radius:0 3px 3px 0}
    .sb2{position:absolute;left:-3px;top:80px;width:4px;height:24px;background:#333;border-radius:3px 0 0 3px}
    .sb3{position:absolute;left:-3px;top:116px;width:4px;height:24px;background:#333;border-radius:3px 0 0 3px}
    .screen{background:#000;border-radius:36px;overflow:hidden;aspect-ratio:390/844}
    .screen img{width:100%;height:100%;object-fit:cover;object-position:top;display:block}
    .chin{height:6px;margin-top:6px;display:flex;align-items:center;justify-content:center}
    .pill{width:40px;height:4px;background:#333;border-radius:2px}
  </style></head><body><div class="outer"><div class="w">
    <div class="notch"></div><div class="sb"></div><div class="sb2"></div><div class="sb3"></div>
    <div class="screen"><img src="${dataUri}"/></div>
    <div class="chin"><div class="pill"></div></div>
  </div></div></body></html>`;
}

const FRAME_SIZE = {
  desktop: { w: 1100, h: 780 },
  tablet:  { w: 560,  h: 820 },
  mobile:  { w: 380,  h: 820 },
};

// ── 메인 ────────────────────────────────────────────────────
async function main() {
  if (!fs.existsSync(BROWSER_PATH)) {
    console.error('Chrome을 찾을 수 없습니다:', BROWSER_PATH);
    process.exit(1);
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });

  const browser = await puppeteer.launch({
    executablePath: BROWSER_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
  });

  const total = DEVICES.length * PAGES.length;
  let count = 0;

  for (const dev of DEVICES) {
    console.log(`\n▸ ${dev.label} (${dev.viewport.width}×${dev.viewport.height})`);

    for (const pg of PAGES) {
      count++;
      process.stdout.write(`  [${count}/${total}] ${pg.label} ... `);

      // 1) 실제 페이지 캡처
      const sitePage = await browser.newPage();
      await sitePage.setViewport(dev.viewport);
      await sitePage.goto(`http://localhost:3000${pg.url}`, {
        waitUntil: 'networkidle2',
        timeout: 20000,
      });
      await new Promise(r => setTimeout(r, 1600));
      const raw = await sitePage.screenshot({ encoding: 'base64', fullPage: false });
      await sitePage.close();

      // 2) 기기 프레임에 삽입 후 캡처
      const framePage = await browser.newPage();
      const fs2 = FRAME_SIZE[dev.name];
      await framePage.setViewport({ width: fs2.w, height: fs2.h, deviceScaleFactor: 2 });
      await framePage.setContent(frameHtml(dev.name, `data:image/png;base64,${raw}`), {
        waitUntil: 'networkidle0',
      });
      await new Promise(r => setTimeout(r, 300));

      const outFile = path.join(OUT_DIR, `${dev.name}-${pg.slug}.png`);
      await framePage.screenshot({ path: outFile, fullPage: false });
      await framePage.close();

      console.log(`저장 → mockups/${dev.name}-${pg.slug}.png`);
    }
  }

  await browser.close();

  // 결과 요약
  console.log('\n──────────────────────────────');
  console.log(`✓ 총 ${total}개 파일이 mockups/ 폴더에 저장됐습니다.`);
  const files = fs.readdirSync(OUT_DIR).filter(f => f.endsWith('.png'));
  files.forEach(f => {
    const size = fs.statSync(path.join(OUT_DIR, f)).size;
    console.log(`  ${f.padEnd(36)} ${(size / 1024).toFixed(0)}KB`);
  });
}

main().catch(err => {
  console.error('\n오류:', err.message);
  process.exit(1);
});
