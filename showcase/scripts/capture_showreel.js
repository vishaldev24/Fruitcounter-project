const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");
const http = require("http");
const os = require("os");

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const HTML_URL = "file:///C:/Users/visha/.gemini/antigravity/scratch/fruit-counter-video/showreel_enhanced.html";
const OUT_DIR = process.argv.includes("--samples")
  ? "C:\\Users\\visha\\.gemini\\antigravity\\scratch\\fruit-counter-video\\render\\showreel_samples"
  : "C:\\Users\\visha\\.gemini\\antigravity\\scratch\\fruit-counter-video\\render\\showreel_frames";
const FPS = 30;
const DURATION = 56.3;
const TOTAL_FRAMES = Math.round(FPS * DURATION); // 1689 frames
const SAMPLES_MODE = process.argv.includes("--samples");
const getArg = (name, def) => {
  const m = process.argv.find((a) => a.startsWith(`--${name}=`));
  return m ? Number(m.split("=")[1]) : def;
};
const START_FRAME = getArg("start", 0);
const END_FRAME = getArg("end", TOTAL_FRAMES);
const PORT = getArg("port", 9333);
const PROFILE_DIR = path.join(os.tmpdir(), `fc-chrome-cdp-${PORT}-${process.pid}`);

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(PROFILE_DIR, { recursive: true });

function httpGetJson(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = "";
      res.on("data", (c) => (data += c));
      res.on("end", () => {
        try { resolve(JSON.parse(data)); } catch (e) { reject(e); }
      });
    }).on("error", reject);
  });
}

async function waitForPort(timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const list = await httpGetJson(`http://127.0.0.1:${PORT}/json/list`);
      const page = list.find((t) => t.type === "page" && t.webSocketDebuggerUrl);
      if (page) return page.webSocketDebuggerUrl;
    } catch (_) {}
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error("Timed out waiting for Chrome DevTools port");
}

function createCdp(wsUrl) {
  const ws = new WebSocket(wsUrl);
  let nextId = 1;
  const pending = new Map();

  ws.addEventListener("message", (evt) => {
    const msg = JSON.parse(evt.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(JSON.stringify(msg.error)));
      else resolve(msg.result);
    }
  });

  const ready = new Promise((resolve, reject) => {
    ws.addEventListener("open", resolve);
    ws.addEventListener("error", reject);
  });

  function send(method, params = {}) {
    const id = nextId++;
    return new Promise((resolve, reject) => {
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });
  }

  return { ready, send, close: () => ws.close() };
}

(async () => {
  const args = [
    "--headless=new",
    "--disable-gpu-sandbox",
    "--no-sandbox",
    "--hide-scrollbars",
    "--mute-audio",
    "--allow-file-access-from-files",
    "--disable-background-timer-throttling",
    "--disable-renderer-backgrounding",
    "--disable-backgrounding-occluded-windows",
    "--no-first-run",
    "--no-default-browser-check",
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${PROFILE_DIR}`,
    "--window-size=1080,1080",
    "about:blank"
  ];

  const chrome = spawn(CHROME, args, { stdio: "ignore" });
  let cdp;

  try {
    const wsUrl = await waitForPort();
    cdp = createCdp(wsUrl);
    await cdp.ready;

    await cdp.send("Page.enable");
    await cdp.send("Runtime.enable");
    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width: 1080,
      height: 1080,
      deviceScaleFactor: 1,
      mobile: false,
      screenWidth: 1080,
      screenHeight: 1080
    });

    await cdp.send("Page.navigate", { url: HTML_URL });
    await new Promise((r) => setTimeout(r, 2500));

    // Wait robustly for window.__ready to exist and resolve (even under heavy CPU load)
    const readyInfo = await cdp.send("Runtime.evaluate", {
      expression: `(async () => {
        for (let i = 0; i < 60 && !window.__ready; i++) {
          await new Promise(r => setTimeout(r, 250));
        }
        if (!window.__ready) throw new Error("window.__ready never defined");
        return await window.__ready;
      })()`,
      awaitPromise: true,
      returnByValue: true
    });
    console.log("PAGE READY:", JSON.stringify(readyInfo.result.value));

    // Confirm loaded font families
    const fontCheck = await cdp.send("Runtime.evaluate", {
      expression: "Array.from(document.fonts).filter(f => f.status==='loaded').map(f => f.family + ':' + f.weight).slice(0, 16)",
      returnByValue: true
    });
    console.log("LOADED FONTS:", JSON.stringify(fontCheck.result.value));

    const brokenImgs = await cdp.send("Runtime.evaluate", {
      expression: "Array.from(document.querySelectorAll('img')).filter(i => i.naturalWidth === 0).map(i => i.src)",
      returnByValue: true
    });
    console.log("BROKEN IMGS:", JSON.stringify(brokenImgs.result.value));

    // Extra paint settle
    await new Promise((r) => setTimeout(r, 400));

    const t0 = Date.now();
    if (SAMPLES_MODE) {
      const sampleTimes = [
        { name: "s01_type_bezier", t: 1.0 },
        { name: "s03_wordmark_logo", t: 5.2 },
        { name: "s05_real_deck", t: 9.2 },
        { name: "s08_nutrition_card", t: 16.4 },
        { name: "s11_studio_strawberry", t: 23.4 },
        { name: "s11_studio_banana", t: 26.2 },
        { name: "s12_fidelity_ramp", t: 29.4 },
        { name: "s16_glass_elevation", t: 39.8 },
        { name: "s18_bento_wall", t: 49.4 },
        { name: "s20_end_card_logo", t: 55.2 }
      ];
      for (const s of sampleTimes) {
        await cdp.send("Runtime.evaluate", {
          expression: `window.__renderAt(${s.t}); new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))`,
          awaitPromise: true
        });
        const shot = await cdp.send("Page.captureScreenshot", {
          format: "jpeg",
          quality: 94,
          clip: { x: 0, y: 0, width: 1080, height: 1080, scale: 1 }
        });
        const fp = path.join(OUT_DIR, `${s.name}.jpg`);
        fs.writeFileSync(fp, Buffer.from(shot.data, "base64"));
        console.log("SAVED SAMPLE:", s.name, "t=" + s.t);
      }
      console.log(`DONE samples in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
    } else {
      for (let f = START_FRAME; f < END_FRAME; f++) {
        const t = f / FPS;
        await cdp.send("Runtime.evaluate", {
          expression: `window.__renderAt(${t.toFixed(5)}); new Promise(r => requestAnimationFrame(r))`,
          awaitPromise: true
        });
        const shot = await cdp.send("Page.captureScreenshot", {
          format: "jpeg",
          quality: 92,
          optimizeForSpeed: true,
          clip: { x: 0, y: 0, width: 1080, height: 1080, scale: 1 }
        });
        const fp = path.join(OUT_DIR, `frame_${String(f + 1).padStart(5, "0")}.jpg`);
        fs.writeFileSync(fp, Buffer.from(shot.data, "base64"));
        const doneCount = f - START_FRAME + 1;
        const totalMine = END_FRAME - START_FRAME;
        if (doneCount % 100 === 0 || doneCount === 1 || f === END_FRAME - 1) {
          const el = (Date.now() - t0) / 1000;
          const rate = doneCount / el;
          const eta = (totalMine - doneCount) / rate;
          console.log(`[p${PORT}] ${doneCount}/${totalMine} (f=${f + 1}, ${rate.toFixed(2)} fps, elapsed ${el.toFixed(0)}s, ETA ${eta.toFixed(0)}s)`);
        }
      }
      console.log(`[p${PORT}] DONE frames ${START_FRAME + 1}..${END_FRAME} in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
    }
  } finally {
    if (cdp) try { cdp.close(); } catch (_) {}
    chrome.kill();
    try { fs.rmSync(PROFILE_DIR, { recursive: true, force: true }); } catch (_) {}
  }
})();
