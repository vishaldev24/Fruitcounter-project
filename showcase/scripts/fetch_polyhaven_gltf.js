const fs = require("fs");
const path = require("path");
const https = require("https");

const OUT_ROOT = "C:\\Users\\visha\\.gemini\\antigravity\\scratch\\fruit-counter-video\\assets";
const ASSETS = [
  "bananas",
  "food_apple_01",
  "food_lime_01",
  "food_pomegranate_01",
  "food_avocado_01",
  "food_kiwi_01",
  "food_lychee_01",
  "food_pears_asian_01",
  "lemon",
];

function getJson(url) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { "User-Agent": "FruitCounter3D/1.0" } }, (res) => {
      let data = "";
      res.on("data", (c) => (data += c));
      res.on("end", () => {
        try { resolve(JSON.parse(data)); } catch (e) { reject(e); }
      });
    }).on("error", reject);
  });
}

function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    if (fs.existsSync(dest) && fs.statSync(dest).size > 1000) return resolve(dest);
    const file = fs.createWriteStream(dest);
    https.get(url, { headers: { "User-Agent": "FruitCounter3D/1.0" } }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        file.close();
        return downloadFile(res.headers.location, dest).then(resolve, reject);
      }
      if (res.statusCode !== 200) {
        file.close();
        return reject(new Error(`HTTP ${res.statusCode} for ${url}`));
      }
      res.pipe(file);
      file.on("finish", () => file.close(() => resolve(dest)));
    }).on("error", (err) => {
      file.close();
      reject(err);
    });
  });
}

(async () => {
  for (const id of ASSETS) {
    try {
      const files = await getJson(`https://api.polyhaven.com/files/${id}`);
      const blendEntry = files.gltf?.["1k"]?.gltf || files.blend?.["1k"]?.blend;
      // Download GLTF 1k directly (Poly Haven GLTF 1k already has JPEG/PNG PBR textures ready for Three.js!!)
      if (files.gltf?.["1k"]?.gltf) {
        const g = files.gltf["1k"].gltf;
        const dir = path.join(OUT_ROOT, id + "_gltf");
        const mainPath = path.join(dir, path.basename(new URL(g.url).pathname));
        await downloadFile(g.url, mainPath);
        if (g.include) {
          for (const [rel, meta] of Object.entries(g.include)) {
            await downloadFile(meta.url, path.join(dir, rel));
          }
        }
        console.log("DOWNLOADED GLTF 1k:", id, "->", mainPath);
      } else if (blendEntry) {
        console.log("ONLY BLEND:", id);
      }
    } catch (e) {
      console.error("FAILED", id, e.message);
    }
  }
})();
