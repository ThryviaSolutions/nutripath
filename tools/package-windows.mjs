#!/usr/bin/env node
/**
 * Create the portable Windows proof package:
 *
 *   package/NutriPath/
 *     NutriPath.exe
 *     app/index.html + logo.png
 *     dati/ backup/ log/
 *     LEGGIMI.txt
 *
 * The launcher is written in Go using only the standard library. The
 * resulting program needs no runtime or package manager on the
 * nutritionist's PC and stores data beside the executable.
 */
import { spawnSync } from "node:child_process";
import { copyFile, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildIndexHtml } from "./build.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const packageDir = path.join(root, "package", "NutriPath");
const appDir = path.join(packageDir, "app");
const go = process.env.GO_BINARY || "go";

for (const directory of [
  appDir,
  path.join(packageDir, "dati"),
  path.join(packageDir, "backup"),
  path.join(packageDir, "log"),
]) {
  await mkdir(directory, { recursive: true });
}

await writeFile(path.join(appDir, "index.html"), await buildIndexHtml(), "utf8");
await copyFile(
  path.join(root, "src", "assets", "logo.png"),
  path.join(appDir, "logo.png"),
);
await copyFile(
  path.join(root, "docs", "LEGGIMI-PROVA.txt"),
  path.join(packageDir, "LEGGIMI.txt"),
);

function compile(goos, outfile) {
  const result = spawnSync(
    go,
    [
      "build",
      "-trimpath",
      "-ldflags=-s -w",
      "-o",
      outfile,
      "./desktop",
    ],
    {
      cwd: root,
      stdio: "inherit",
      env: {
        ...process.env,
        CGO_ENABLED: "0",
        GOOS: goos,
        GOARCH: "amd64",
      },
    },
  );
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(`Compilazione ${goos} non riuscita (${result.status}).`);
  }
}

compile("windows", path.join(packageDir, "NutriPath.exe"));

if (process.argv.includes("--linux-test")) {
  compile("linux", path.join(root, "dist", "NutriPath-linux-test"));
}

console.log(`Pacchetto pronto in ${packageDir}`);
