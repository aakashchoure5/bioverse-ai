import { chromium } from "playwright-core";
const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
});
const size = { width: 1280, height: 800 };
const p = await browser.newPage({
  viewport: size,
  recordVideo: { dir: "../scratch/videos", size },
});
const url = process.env.BASE_URL || "http://localhost:4173/";
const wait = (ms) => p.waitForTimeout(ms);
const click = async (e) => {
  const element =
    typeof e === "string"
      ? p.getByRole("button", { name: e, exact: true }).first()
      : e;
  await element.hover();
  await wait(300);
  await element.click();
  await wait(800);
};
const start = Date.now();
try {
  await p.goto(url, { timeout: 90000 });
  await p.waitForSelector(".scene canvas", { timeout: 60000 });
  await p.evaluate(() => {
    const pointer = document.createElement("div");
    pointer.style.cssText =
      "position:fixed;width:21px;height:21px;border-radius:50%;background:#ffd60084;border:2px solid #fff;box-shadow:0 0 12px #ffdd00;pointer-events:none;z-index:100;display:none;transform:translate(-50%,-50%)";
    document.body.appendChild(pointer);
    document.addEventListener("pointermove", (e) => {
      const d = document.querySelector("dialog") || document.body;
      if (pointer.parentNode !== d) d.appendChild(pointer);
      pointer.style.display = "block";
      pointer.style.left = e.clientX + "px";
      pointer.style.top = e.clientY + "px";
    });
  });
  await wait(1100);
  console.log("start", Math.round((Date.now() - start) / 1000));
  await wait(1900);
  await click("Nucleus");
  await wait(1300);
  await click("Hinglish");
  await click("हिन्दी");
  await wait(1400);
  await click("Virtual Lab");
  await click(
    p.locator(".labs button").filter({ hasText: "Punnett calculator" }),
  );
  await p.locator(".lab select").first().selectOption("AA");
  await wait(1750);
  await click("Virtual Lab");
  await click(p.locator(".labs button").filter({ hasText: "Cell signaling" }));
  await click("Play");
  await wait(3000);
  await click("Pause");
  await click("Next step");
  await wait(950);
  await click("Quick quiz");
  await click(p.locator(".option").nth(Number(process.env.CORRECT || 0)));
  await wait(1100);
  await click("Close");
  await click("Exam Prep");
  await wait(1500);
  await click("Download PDF");
  await wait(800);
  await click("Close");
  await click("My Progress");
  await wait(2000);
  console.log("complete", Math.round((Date.now() - start) / 1000));
} finally {
  await p.close();
  console.log(await p.video().path());
  await browser.close();
}
