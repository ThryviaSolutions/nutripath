import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { buildIndexHtml } from "../tools/build.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

async function waitForHealth(port, child) {
  const deadline = Date.now() + 30_000;
  let lastError;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) {
      throw new Error(`Server terminato con codice ${child.exitCode}`);
    }
    try {
      const response = await fetch(`http://127.0.0.1:${port}/api/health`);
      if (response.ok) return response.json();
    } catch (error) {
      lastError = error;
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw lastError || new Error("Server non raggiungibile");
}

test("la build assembla i moduli senza segnaposto residui", async () => {
  const html = await buildIndexHtml();
  assert.match(html, /src\/js\/04-state-schema\.js/);
  assert.match(html, /NP_SCHEMA_VERSION=2/);
  assert.doesNotMatch(html, /__NUTRIPATH_[A-Z_]+__/);
  assert.match(html, /Abano Terme/);
  assert.match(html, /food-block/);
  assert.match(html, /foodDragStart/);
  assert.match(html, /dropFoodOnVariant/);
  assert.doesNotMatch(html, /Tieni premuto/);
  assert.doesNotMatch(html, /è un unico gruppo<\/h3>/);
  assert.doesNotMatch(html, /è un unico gruppo<\/h3>/);
  assert.doesNotMatch(html, /Opzione A/);
  assert.doesNotMatch(html, /Usa nei totali/);
  assert.match(html, /Può sostituire con/);
  assert.doesNotMatch(html, /Alimenti del pasto/);
  assert.doesNotMatch(html, /Gruppo 1/);
  assert.match(html, /pasteCopyPayload/);
  assert.match(html, /viewedMealItems/);
});

test("il server locale salva nella directory di installazione e crea backup", async (t) => {
  const home = await mkdtemp(path.join(os.tmpdir(), "nutripath-test-"));
  const port = 18765 + Math.floor(Math.random() * 500);
  const executable = path.join(home, "NutriPath-test");
  const build = spawnSync(
    process.env.GO_BINARY || "go",
    ["build", "-o", executable, "./desktop"],
    { cwd: root, encoding: "utf8" },
  );
  assert.equal(build.status, 0, build.stderr || build.stdout);
  const child = spawn(
    executable,
    [`--home=${home}`, `--port=${port}`, "--no-browser"],
    {
      cwd: root,
      env: {
        ...process.env,
        NUTRIPATH_BACKUP_INTERVAL_SECONDS: "0",
      },
      stdio: ["ignore", "pipe", "pipe"],
    },
  );
  t.after(async () => {
    child.kill("SIGTERM");
    await Promise.race([
      new Promise((resolve) => child.once("exit", resolve)),
      new Promise((resolve) => setTimeout(resolve, 3000)),
    ]);
    await rm(home, { recursive: true, force: true });
  });

  const health = await waitForHealth(port, child);
  assert.equal(health.app, "NutriPath");
  assert.equal(health.dataPath, "dati/nutripath-dati.json");

  const headers = {
    "Content-Type": "application/json",
    "X-NutriPath-Bridge": "1",
  };
  const initial = await fetch(`http://127.0.0.1:${port}/api/data`, {
    headers,
  }).then((response) => response.json());
  assert.equal(initial.revision, "none");
  assert.equal(initial.state, null);

  const state = {
    schemaVersion: 2,
    meta: { createdAt: "2026-12-30T00:00:00.000Z", updatedAt: "2026-12-30T00:00:00.000Z" },
    clients: [{ id: "c1", name: "Cliente Prova" }],
    foods: [],
    plans: [],
  };
  const firstSave = await fetch(`http://127.0.0.1:${port}/api/data`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      format: "nutripath-data",
      version: 2,
      schemaVersion: 2,
      baseRevision: initial.revision,
      state,
      auth: null,
    }),
  });
  assert.equal(firstSave.status, 200);
  const firstResult = await firstSave.json();
  assert.match(firstResult.revision, /^[a-f0-9]{64}$/);

  const saved = JSON.parse(
    await readFile(path.join(home, "dati", "nutripath-dati.json"), "utf8"),
  );
  assert.equal(saved.state.clients[0].name, "Cliente Prova");

  const conflict = await fetch(`http://127.0.0.1:${port}/api/data`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      format: "nutripath-data",
      version: 2,
      baseRevision: "none",
      state,
      auth: null,
    }),
  });
  assert.equal(conflict.status, 409);

  state.clients[0].name = "Cliente Prova Aggiornato";
  const secondSave = await fetch(`http://127.0.0.1:${port}/api/data`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      format: "nutripath-data",
      version: 2,
      schemaVersion: 2,
      baseRevision: firstResult.revision,
      state,
      auth: null,
    }),
  });
  assert.equal(secondSave.status, 200);
  const backups = await readdir(path.join(home, "backup"));
  assert.equal(backups.length, 1);
  const backup = JSON.parse(
    await readFile(path.join(home, "backup", backups[0]), "utf8"),
  );
  assert.equal(backup.state.clients[0].name, "Cliente Prova");

  const invalid = await fetch(`http://127.0.0.1:${port}/api/data`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      format: "nutripath-data",
      version: 2,
      state: { schemaVersion: 99, clients: [] },
      auth: null,
    }),
  });
  assert.equal(invalid.status, 422);

  await writeFile(path.join(home, "app", "index.html"), "<h1>NutriPath test</h1>");
  const page = await fetch(`http://127.0.0.1:${port}/`).then((response) =>
    response.text(),
  );
  assert.match(page, /NutriPath test/);
});
