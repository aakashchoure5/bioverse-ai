import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
const b = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
});
const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
const button = (name) =>
  p.getByRole("button", { name, exact: true }).first().click();
try {
  await p.goto(process.env.BASE_URL || "http://localhost:4173");
  const canvas = p.locator("canvas");
  await canvas.waitFor();
  await p.waitForTimeout(350);
  await p.screenshot({ path: "../screenshots/live.png" });
  const digest = async () =>
    createHash("sha256")
      .update(await canvas.screenshot())
      .digest("hex");
  const h = await digest();
  await button("Zoom in");
  assert.notEqual(await digest(), h);
  await button("Reset view");
  const box = await canvas.boundingBox();
  await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await p.mouse.down();
  await p.mouse.move(box.x + box.width * 0.75, box.y + box.height * 0.6, {
    steps: 3,
  });
  await p.mouse.up();
  assert.notEqual(await digest(), h);
  await button("Reset view");
  await button("Nucleus");
  await p.waitForFunction(
    () => JSON.parse(localStorage.bioverse).current === "nuc",
  );
  await button("Model layers");
  await button("Isolate selection");
  await p.locator("h1").click();
  await p.waitForTimeout(420);
  await p.screenshot({ path: "../screenshots/nucleus.png" });
  console.log("PASS render, zoom, drag, reset, select and isolate nucleus");
  await p.locator(".search input").fill("Sodium–potassium pump");
  await p.locator(".lesson").first().click();
  await p.locator(".outside").waitFor();
  await button("Next step");
  await p.waitForTimeout(380);
  await p.screenshot({ path: "../screenshots/pump.png" });
  await p.locator(".search input").fill("DNA and its types");
  await p.locator(".lesson").first().click();
  await p.waitForTimeout(850);
  await p.screenshot({ path: "../screenshots/dna.png" });
  assert.deepEqual(errors, []);
  console.log("PASS pump and DNA WebGL with no runtime errors");
} finally {
  await b.close();
}
