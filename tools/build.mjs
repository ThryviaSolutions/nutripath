#!/usr/bin/env node
/**
 * Build the single-file web app from the maintainable sources in src/.
 *
 * The legacy app uses global functions and inline event handlers, so the
 * JavaScript modules must be concatenated in this explicit order. Keeping
 * the order here (instead of relying on filenames alone) makes the build
 * deterministic and reviewable.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = path.join(root, "src");

export const JS_MODULES = [
  "00-language.js",
  "01-utils.js",
  "02-auth-and-local-bridge.js",
  "03-food-seed.js",
  "04-state-schema.js",
  "05-demo-data.js",
  "06-codice-fiscale.js",
  "07-nutrition-calculations.js",
  "08-ui-shell.js",
  "09-dashboard.js",
  "10-clients.js",
  "11-meal-plan-editor.js",
  "12-foods-ui.js",
  "13-calculators-ui.js",
  "14-timeline.js",
  "15-custom-modules.js",
  "16-reports.js",
  "17-measurements.js",
  "18-print-editor.js",
  "19-agenda.js",
  "20-library.js",
  "21-invoicing.js",
  "22-faq.js",
  "23-i18n-dictionary.js",
  "24-boot-and-import.js",
];

async function readText(...parts) {
  return readFile(path.join(src, ...parts), "utf8");
}

export async function buildIndexHtml() {
  const [head, css, body, belfiore, logo] = await Promise.all([
    readText("head.html"),
    readText("styles.css"),
    readText("body.html"),
    readText("data", "belfiore.tsv"),
    readFile(path.join(src, "assets", "logo.png")),
  ]);
  const logoDataUri = `data:image/png;base64,${logo.toString("base64")}`;

  const modules = [];
  for (const filename of JS_MODULES) {
    const code = await readText("js", filename);
    modules.push(`\n/* ===== src/js/${filename} ===== */\n${code.trim()}\n`);
  }

  let html = [
    head.trimEnd(),
    "<style>",
    css.trim(),
    "</style>",
    "</head>",
    "<body>",
    body.trim(),
    "<script>",
    modules.join("\n"),
    "</script>",
    "</body>",
    "</html>",
    "",
  ].join("\n");

  html = html.replaceAll("__NUTRIPATH_LOGO_DATA_URI__", logoDataUri);
  html = html.replaceAll(
    "__NUTRIPATH_BELFIORE_JSON__",
    JSON.stringify(belfiore),
  );

  const unresolved = html.match(/__NUTRIPATH_[A-Z_]+__/g);
  if (unresolved) {
    throw new Error(`Unresolved build placeholders: ${unresolved.join(", ")}`);
  }
  return html;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const output = process.argv[2]
    ? path.resolve(process.argv[2])
    : path.join(root, "dist", "index.html");
  const html = await buildIndexHtml();
  await mkdir(path.dirname(output), { recursive: true });
  await writeFile(output, html, "utf8");
  console.log(`Built ${output} (${Buffer.byteLength(html)} bytes)`);
}
