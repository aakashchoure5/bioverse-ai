import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { validateAction, ask } from "../provider.mjs";
const { rows, units } = JSON.parse(readFileSync("src/catalog.json", "utf8"));
test("CC-12 has 90 hours and 128 individual topics", () => {
  assert.equal(
    units.reduce((n, x) => n + x.hours, 0),
    90,
  );
  assert.equal(rows.length, 128);
  assert.equal(new Set(rows.map((x) => x.id)).size, 128);
  for (const r of rows) {
    assert.ok(
      r.hi.length > 40 && r.en.length > 40 && r.steps.length >= 3 && r.ref,
      r.id,
    );
    assert.ok(!/[ऀ-ॿ]/.test(r.roman), r.id);
  }
});
test("Allowlisted actions accept valid topics and bounds only", () => {
  assert.equal(
    validateAction({ type: "open", target: "golgi" }, rows).target,
    "golgi",
  );
  for (const cmd of [
    { type: "speed", value: -1 },
    { type: "open", target: "unknown" },
    { type: "rotate", custom: true },
    { type: "arbitrary" },
  ])
    assert.equal(validateAction(cmd, rows), undefined);
});
test("Adapter processes streamed, split replies and receives topic context", async (t) => {
  const out = [];
  t.mock.method(globalThis, "fetch", async (url, opts) => {
    assert.ok(JSON.parse(opts.body).messages[1].content.includes("Cis entry"));
    const s = ['{"type":"open",', '"target":"mito"}\n', "ATP"]
      .map(
        (content) =>
          "data: " +
          JSON.stringify({ choices: [{ delta: { content } }] }) +
          "\n\n",
      )
      .join("");
    return new Response(s + "data: [DONE]\n\n");
  });
  await ask(
    { id: "golgi", question: "Which organelle?", step: 0, language: 1 },
    rows,
    (m) => out.push(m),
  );
  assert.deepEqual(out, [
    { action: { type: "open", target: "mito" } },
    { delta: "ATP" },
  ]);
});
