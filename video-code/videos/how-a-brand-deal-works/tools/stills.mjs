// Render review stills at given seconds with one bundle. Usage: node stills.mjs <outDir> <sec> <sec> ...
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
import fs from "node:fs";

const [outDir, ...secs] = process.argv.slice(2);
const root = path.resolve(import.meta.dirname, "../../../../../..");
fs.mkdirSync(outDir, { recursive: true });
const serveUrl = await bundle({
  entryPoint: path.join(root, "src/index.ts"),
  publicDir: path.join(root, "public"),
  webpackOverride: (c) => ({ ...c, resolve: { ...c.resolve, alias: { ...c.resolve?.alias, "@": path.join(root, "src") }, modules: [...(c.resolve?.modules ?? ["node_modules"]), path.join(root, "node_modules")] } }),
});
const composition = await selectComposition({ serveUrl, id: process.env.COMP ?? "DealDockHowABrandDealWorks" });
for (const s of secs) {
  const frame = Math.round(Number(s) * 30);
  await renderStill({ serveUrl, composition, frame, output: path.join(outDir, `f${String(frame).padStart(4, "0")}.png`), scale: 0.4 });
  console.log("still", s);
}
