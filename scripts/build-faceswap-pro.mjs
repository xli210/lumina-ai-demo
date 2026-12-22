// Prepares FaceSwap Pro's page files after a change to anything in public/faceswap-pro/.
//   node scripts/build-faceswap-pro.mjs
// 1. landing.css: the tool's styles (faceswap.css) and the introduction's (intro.css) with every rule under .fsp, so on
//    /faceswap-pro they cannot touch the site's navbar and footer, and the site's own styles cannot undo them;
// 2. one version (a hash of the scripts and styles) in app/faceswap-pro/assets.ts and in index.html and batch.html, so a change
//    shows at once although browsers keep these files.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import postcss from "postcss";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = path.join(root, "public/faceswap-pro");
const read = (f) => readFileSync(path.join(dir, f), "utf8").replace(/\r\n/g, "\n");
const write = (f, s) => writeFileSync(f, s);

const css = postcss.parse(read("faceswap.css") + "\n" + read("intro.css"));
css.walkRules((rule) => {
  if (rule.parent?.type === "atrule" && /keyframes$/.test(rule.parent.name)) return;
  rule.selectors = rule.selectors.flatMap((s) => {
    if (s === "html") return [];
    if (s === ":root" || s === "body") return [".fsp"];
    if (s.startsWith(".intro ")) return [".fsp" + s];
    return [".fsp " + s];
  }).filter(Boolean);
  if (!rule.selector) rule.remove();
});
const site = `
/* on the site: under the fixed navbar, and what the site's utility classes of the same names would change */
.fsp { padding-top: 60px; position: relative; } @media (min-width: 640px) { .fsp { padding-top: 69px; } }
.fsp [id] { scroll-margin-top: 90px; } .fsp .grid { display: block; } .fsp .modal { z-index: 60; } .fsp .end-note { margin-top: 26px; }
`;
write(path.join(dir, "landing.css"), "/* Built by scripts/build-faceswap-pro.mjs from faceswap.css and intro.css. Do not edit by hand. */\n" + css.toString().trim() + "\n" + site);

const hash = createHash("sha256");
for (const f of ["faceswap.css", "landing.css", "common.js", "demo.js", "restore.js", "tool.js", "batch.js", "intro.js"]) hash.update(read(f));
const v = hash.digest("hex").slice(0, 10);
write(path.join(root, "app/faceswap-pro/assets.ts"), `// Written by scripts/build-faceswap-pro.mjs. Do not edit by hand.\nexport const FACESWAP_PRO_ASSETS = "${v}";\n`);
for (const f of ["index.html", "batch.html"]) write(path.join(dir, f), read(f).replace(/(\/faceswap-pro\/[\w-]+\.(?:js|css))\?v=[\w]+/g, `$1?v=${v}`));
console.log("landing.css and assets, v=" + v);
