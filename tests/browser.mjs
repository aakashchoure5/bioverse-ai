import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import fs from "node:fs";
const root = process.env.BASE_URL || "http://127.0.0.1:4173";
const { rows } = JSON.parse(fs.readFileSync("src/catalog.json", "utf8"));
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  args: ["--no-sandbox", "--disable-webgl"],
});
const p = await browser.newPage({ viewport: { width: 1366, height: 850 } });
p.setDefaultTimeout(8000);
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
p.on("console", (m) => {
  if (m.type() === "error") console.log(m.text().slice(0, 100));
});
const click = (name) =>
  p.getByRole("button", { name, exact: true }).first().click();
const shot = async (name) => {
  await p.waitForTimeout(170);
  await p.screenshot({ path: "../screenshots/" + name + ".png" });
};
const goto = async (r) => {
  await p.locator(".search input").fill(r.name);
  await p.getByRole("button", { name: r.name, exact: true }).first().click();
  await p.waitForFunction(
    (id) => JSON.parse(localStorage.bioverse).current === id,
    r.id,
  );
  assert.ok((await p.locator("h1").innerText()).includes(r.name));
};
const visit = (id) => goto(rows.find((x) => x.id === id));
try {
  await p.goto(root + "/#student=Student");
  await p.waitForFunction(() => localStorage.bioverse);
  await p.evaluate(
    () =>
      (localStorage.bioverse = JSON.stringify({
        ...JSON.parse(localStorage.bioverse),
        quality: "2D",
        reduced: true,
      })),
  );
  await p.reload();
  await click("Hinglish");
  await click("हिन्दी");
  await p
    .getByText(/यह एक animal/)
    .first()
    .waitFor();
  await click("Bookmark lesson");
  await click("Play");
  await p.waitForTimeout(450);
  await click("Pause");
  assert.ok(Number(await p.locator(".timeline input").inputValue()) > 0);
  await click("Next step");
  await click("Replay step");
  await click("Pause");
  await click("Previous step");
  await click("Quick quiz");
  await p.locator(".option").nth(2).click();
  await click("Next question");
  await p.locator(".option").nth(1).click();
  await click("View result");
  assert.match(await p.locator("article").innerText(), /2 \/ 2/);
  await p.locator("article").getByText("My Progress").click();
  await shot("progress");
  await click("Close");
  await p.reload();
  await p.waitForSelector(".progress");
  assert.match(await p.locator(".progress").innerText(), /1 of 128/);
  console.log("PASS pause, replay, bookmark, Hindi, quiz and reload");
  await click("Exam Prep");
  const dl = p.waitForEvent("download");
  await click("Download PDF");
  await (await dl).saveAs("../scratch/notes.pdf");
  await shot("exam");
  await click("Close");
  await click("Virtual Lab");
  assert.equal(await p.locator(".labs button").count(), 23);
  await click("Close");
  await visit("pun");
  await p.locator(".lab select").first().selectOption("AA");
  await shot("genetics");
  assert.ok((await p.locator(".lab").innerText()).includes("50%"));
  await visit("construct");
  await click("+ Child");
  await shot("family");
  await visit("rep");
  for (let i = 0; i < 7; i++) await click("Next step");
  await shot("replication");
  await visit("mitosis");
  await click("Compare mitosis & meiosis");
  await shot("division");
  console.log(
    "PASS print PDF, virtual lab, genetic cross, pedigree and replication",
  );
  if (!process.env.QUICK) {
    for (const r of rows) {
      await goto(r);
      await p.locator(".stage .scene, .stage .diagram").first().waitFor();
      await click("Next step");
      await p.locator(".status").filter({ hasText: "Step 2" }).waitFor();
    }
    console.log(
      "PASS " +
        rows.length +
        " lesson routes, visual containers and second steps",
    );
  }
  await p.evaluate(() => navigator.serviceWorker.ready);
  await p.context().setOffline(true);
  await p.reload();
  await p.locator(".sidebar").waitFor();
  await p.context().setOffline(false);
  console.log("PASS offline reload");
  await p.setViewportSize({ width: 390, height: 844 });
  await p.reload();
  await p.locator(".brand").click();
  await p.locator(".still img").waitFor();
  await p.waitForTimeout(450);
  await shot("mobile");
  await click("Open syllabus");
  await p.locator(".search input").fill("GPCR");
  await p.locator(".lesson").first().click();
  await p.locator(".diagram").waitFor();
  await shot("mobile-signaling");
  await click("Open BioGuru");
  await p.locator(".compose textarea").fill("Golgi dikhao");
  await click("Send question");
  await p.waitForFunction(
    () => JSON.parse(localStorage.bioverse).current === "golgi",
  );
  await shot("mobile-guide");
  assert.equal(await p.evaluate(() => document.body.scrollWidth), 390);
  assert.deepEqual(errors, []);
  console.log(
    "PASS mobile navigation, offline guide command. No runtime errors",
  );
} catch (e) {
  await shot("failure");
  console.error(errors);
  throw e;
} finally {
  await browser.close();
}
