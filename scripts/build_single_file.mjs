import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

const indexHtml = fs.readFileSync(path.join(rootDir, "index.html"), "utf8");
const stylesCss = fs.readFileSync(path.join(rootDir, "styles.css"), "utf8");
const scriptJs = fs.readFileSync(path.join(rootDir, "script.js"), "utf8");

let bundled = indexHtml.replace(
  '<link rel="stylesheet" href="./styles.css" />',
  () => `<style>\n${stylesCss}\n    </style>`
);

bundled = bundled.replace(
  '<script src="./script.js"></script>',
  () => `<script>\n${scriptJs}\n    </script>`
);

const outFile = path.join(rootDir, "맥신-화장품-분산-시뮬레이터-단일파일.html");
fs.writeFileSync(outFile, bundled, { encoding: "utf8" });

const bytes = fs.statSync(outFile).size;
console.log(`Built standalone HTML: ${outFile} (${bytes} bytes)`);
