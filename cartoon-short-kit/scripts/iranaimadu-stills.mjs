// usage: node scripts/iranaimadu-stills.mjs <outPrefix> <frame,frame,...> [scale]
import fs from "node:fs";
import path from "node:path";
const remotionTmp = process.env.REMOTION_TMP || path.resolve(".remotion-tmp");
fs.mkdirSync(remotionTmp, { recursive: true });
process.env.TEMP = process.env.TMP = remotionTmp;
const { bundle } = await import("@remotion/bundler");
const { renderStill, selectComposition } = await import("@remotion/renderer");
const [prefix, frames, scale = "0.5"] = process.argv.slice(2);
if (!prefix || !frames) {
  console.error("Usage: node scripts/iranaimadu-stills.mjs <outPrefix> <frame,frame,...> [scale]");
  process.exit(1);
}
const defaultChrome = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const browserExecutable = process.env.CHROME_EXECUTABLE || (fs.existsSync(defaultChrome) ? defaultChrome : undefined);
const chromiumOptions = { gl: "angle" };
const outDir = path.dirname(path.resolve(`${prefix}0.jpg`));
fs.mkdirSync(outDir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const composition = await selectComposition({ serveUrl, id: "IranaimaduShort", browserExecutable, chromiumOptions });
const onBrowserLog = (l) => { if (l.type === "error" || l.type === "warning") console.log(`[${l.type}]`, l.text.slice(0, 300)); };
for (const f of frames.split(",").map(Number)) {
  const t0 = Date.now();
  await renderStill({
    composition,
    serveUrl,
    frame: f,
    output: `${prefix}${f}.jpg`,
    imageFormat: "jpeg",
    jpegQuality: 88,
    scale: Number(scale),
    browserExecutable,
    chromiumOptions,
    timeoutInMilliseconds: 180000,
    onBrowserLog,
  });
  console.log("still", f, ((Date.now() - t0) / 1000).toFixed(1) + "s");
}
