import { build } from "esbuild";
import fs from "fs";

await build({
  entryPoints: ["./src/gas/gas.entry.ts"],
  bundle: true,
  platform: "browser",
  format: "iife",
  target: "es2019",
  tsconfig: "./tsconfig.json",
  outfile: "build/Code.js",
  logLevel: "info",
  sourcemap: false,
  minify: false,
  footer: {
    js: `function testRun() {
      return globalThis.testRun && globalThis.testRun()
      }
      function testSyncSampleData() {
        return globalThis.testSyncSampleData && globalThis.testSyncSampleData()
      }
      function testMandateSync() {
        return globalThis.testMandateSync && globalThis.testMandateSync()
      }`
  }
}).then(() => {
  fs.copyFileSync('appsscript.json', 'build/appsscript.json');
  fs.mkdirSync('build/data', { recursive: true });
  fs.copyFileSync('src/gas/data/example.json', 'build/example.html');
  console.log('Copied appsscript.json and example.html to build/');
}).catch((e) => {
  console.error(e);
  process.exit(1);
});
