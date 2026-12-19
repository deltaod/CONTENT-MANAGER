import path from "node:path";
import { Config } from "@remotion/cli/config";

/*
 * DealDock video studio. Video source is in ../video-code/videos/<slug>/ and runtime assets are in
 * ../video-assets/<slug>/. staticFile("<slug>/file") and staticFile("character/dealdock-logo.svg")
 * resolve inside video-assets because it is the public dir. No links or junctions are used.
 */
// The CLI bundles this file, so __dirname is not reliable. It always runs from this folder (the npm scripts do).
const studio = process.cwd();
const repo = path.resolve(studio, "..");

Config.setPublicDir(path.join(repo, "video-assets"));
Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(92);
Config.setCodec("h264");
Config.setPixelFormat("yuv420p");
Config.setConcurrency(2);
if (process.env.REMOTION_BROWSER_EXECUTABLE) {
  Config.setBrowserExecutable(process.env.REMOTION_BROWSER_EXECUTABLE);
}

// Files in ../video-code import "remotion" and "@remotion/*". Resolve those from this folder's node_modules.
Config.overrideWebpackConfig((config) => ({
  ...config,
  resolve: {
    ...config.resolve,
    modules: [path.join(studio, "node_modules"), ...(config.resolve?.modules ?? ["node_modules"])],
  },
  resolveLoader: {
    ...config.resolveLoader,
    modules: [path.join(studio, "node_modules"), ...(config.resolveLoader?.modules ?? ["node_modules"])],
  },
}));
