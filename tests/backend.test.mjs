import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
test("health, no-key mode, validation, disabled budget and private backup gate", async (t) => {
  const child = spawn(process.execPath, ["server.mjs"], {
    env: {
      ...process.env,
      PORT: "4379",
      MONGODB_URI: "",
      STUDY_CODE: "test-only-code",
      STUDY_CODE_SHA256: "",
      AI_API_KEY: "",
      AI_MODEL: "",
      APP_ORIGIN: "http://localhost:4379",
    },
  });
  t.after(() => child.kill());
  await Promise.race([
    once(child.stdout, "data"),
    once(child, "exit").then(() => {
      throw Error("Startup failed");
    }),
  ]);
  const url = "http://localhost:4379";
  const post = (path, body, code = "", origin = url) =>
    fetch(url + path, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Study-Code": code,
        Origin: origin,
      },
      body: JSON.stringify(body),
    });
  assert.equal((await (await fetch(url + "/health")).json()).topics, 128);
  assert.equal((await (await fetch(url + "/api/status")).json()).live, false);
  assert.equal((await post("/api/backup", { action: "restore" })).status, 403);
  assert.equal(
    (
      await post(
        "/api/backup",
        { action: "save" },
        "test-only-code",
        "https://example.org",
      )
    ).status,
    403,
  );
  assert.equal(
    (await post("/api/ask", { id: "other" }, "test-only-code")).status,
    400,
  );
  assert.equal(
    (
      await post(
        "/api/ask",
        {
          question: "What is the nucleus?",
          id: "nuc",
          step: 0,
          selection: "",
          language: 2,
          mode: 0,
          weak: [],
          done: [],
          history: [],
          results: [],
        },
        "test-only-code",
      )
    ).status,
    503,
  );
});
