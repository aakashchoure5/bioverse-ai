import express from "express";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { z } from "zod";
import { MongoClient } from "mongodb";
import { createHash, timingSafeEqual } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { isIP } from "node:net";
import { ask } from "./provider.mjs";
if (process.loadEnvFile) {
  try {
    process.loadEnvFile();
  } catch {}
}
const env = process.env,
  dev = process.argv.includes("--dev"),
  app = express();
const { rows } = JSON.parse(readFileSync("src/catalog.json", "utf8"));
const id = z.enum(rows.map((r) => r.id));
const origin = env.APP_ORIGIN || env.RENDER_EXTERNAL_URL;
if (env.RENDER) app.set("trust proxy", 1);
app.disable("x-powered-by");
if (!dev)
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          "img-src": ["'self'", "data:", "blob:"],
          "upgrade-insecure-requests": null,
        },
      },
      crossOriginEmbedderPolicy: false,
    }),
  );
app.get("/health", (_, res) =>
  res.json({ ok: true, topics: rows.length, version: "1.0" }),
);
app.use(
  "/api",
  rateLimit({ windowMs: 60_000, limit: 35 }),
  express.json({ limit: "256kb" }),
  (req, res, next) => {
    res.set("Cache-Control", "no-store");
    if (
      req.method !== "GET" &&
      req.headers.origin &&
      req.headers.origin !== (origin || req.protocol + "://" + req.headers.host)
    )
      return res.sendStatus(403);
    next();
  },
);
const client = env.MONGODB_URI
  ? new MongoClient(env.MONGODB_URI, {
      maxPoolSize: 4,
      serverSelectionTimeoutMS: 6500,
    })
  : null; // Single student, two parallel functions, bounded retries
const db = client?.db("bioverse");
const digest = (s) => createHash("sha256").update(s).digest();
const key = env.STUDY_CODE_SHA256
  ? Buffer.from(env.STUDY_CODE_SHA256, "hex")
  : env.STUDY_CODE
    ? digest(env.STUDY_CODE)
    : null;
const live = !!(key && env.AI_API_KEY && env.AI_MODEL);
const limit = Number(env.AI_DAILY_USAGE_LIMIT || 10),
  budget = Number(env.AI_MONTHLY_BUDGET_USD || 0),
  estimate = Number(env.AI_MAX_REQUEST_USD || 0);
function authorized(req, res, next) {
  if (
    !key ||
    key.length !== 32 ||
    !timingSafeEqual(digest(req.get("X-Study-Code") || ""), key)
  )
    return res
      .status(403)
      .json({ message: "Enter your study access code in Settings." });
  next();
}
const today = () => new Date().toISOString().slice(0, 10);
let usage = {};
try {
  usage = JSON.parse(readFileSync(".usage.json", "utf8"));
} catch {}
const dayData = () => ({
  used: usage.date === today() ? usage.used : 0,
  cost: usage.date?.slice(0, 7) === today().slice(0, 7) ? usage.cost : 0,
});
app.get("/api/status", (_, res) =>
  res.json({ live, cloud: !!(key && db), daily: limit, budget, ...dayData() }),
);
const profile = z.object({
  done: z.array(id).max(200),
  saved: z.array(id).max(200),
  recent: z.array(id).max(16),
  current: id,
  minutes: z.record(
    z.string().regex(/^[\d-]{8,10}$/),
    z.number().nonnegative(),
  ),
  results: z.array(z.object({ id, ok: z.boolean(), at: z.number() })).max(2000),
});
app.post("/api/backup", authorized, async (req, res) => {
  if (!db) return res.sendStatus(503);
  const collection = db.collection("progress");
  if (req.body?.action === "restore") {
    const record = await collection.findOne({ _id: "student" });
    return res.json({ data: record?.data, at: record?.at });
  }
  const result = profile.safeParse(req.body?.data);
  if (req.body?.action !== "save" || !result.success)
    return res.sendStatus(400);
  const at = new Date();
  await collection.updateOne(
    { _id: "student" },
    { $set: { data: result.data, at } },
    { upsert: true },
  );
  res.json({ at });
});
const request = z.object({
  question: z.string().trim().min(1).max(1400),
  id,
  step: z.number().int().min(0).max(13),
  selection: z.string().max(120),
  language: z.number().int().min(0).max(2),
  mode: z.number().int().min(0).max(9),
  weak: z.array(id).max(200),
  done: z.array(id).max(200),
  results: z.array(z.object({ id, ok: z.boolean() })).max(8),
  history: z
    .array(z.object({ q: z.string().max(1400), a: z.string().max(8000), id }))
    .max(4),
});
app.post(
  "/api/ask",
  rateLimit({ windowMs: 60000, limit: 6 }),
  authorized,
  async (req, res) => {
    const body = request.safeParse(req.body);
    if (
      !body.success ||
      !rows.find((r) => r.id === body.data.id).steps[body.data.step]
    )
      return res.sendStatus(400);
    if (!live) return res.status(503).json({ message: "Live AI is off." });
    const count = dayData();
    if (!(
      count.used < limit &&
      estimate > 0 &&
      count.cost + estimate <= budget + 0.00000001
    ))
      return res
        .status(429)
        .json({
          message: "Study budget reached. Guided lessons remain available.",
        });
    usage = {
      date: today(),
      used: count.used + 1,
      cost: +(count.cost + estimate).toFixed(6),
    };
    writeFileSync(".usage.json", JSON.stringify(usage));
    if (db) {
      const day = today(),
        month = day.slice(0, 7),
        ledger = db.collection("budget");
      const field = "days." + day;
      await ledger.updateOne(
        { _id: month },
        { $setOnInsert: { cost: 0, days: {} } },
        { upsert: true },
      );
      const ledgerEntry = await ledger.findOneAndUpdate(
        {
          _id: month,
          cost: { $lte: budget - estimate + 1e-8 },
          $or: [{ [field]: { $exists: false } }, { [field]: { $lt: limit } }],
        },
        { $inc: { cost: estimate, [field]: 1 } },
        { returnDocument: "after" },
      );
      if (!ledgerEntry)
        return res.status(429).json({ message: "Usage limit reached." });
      usage = {
        date: day,
        used: ledgerEntry.days[day],
        cost: +ledgerEntry.cost.toFixed(6),
      };
    }
    res.set("Content-Type", "application/x-ndjson");
    res.flushHeaders();
    try {
      await ask(body.data, rows, (o) => res.write(JSON.stringify(o) + "\n"));
    } catch {
      res.write('{"error":true}\n');
    }
    res.end();
  },
);
app.use("/api", (_, res) => res.sendStatus(404));
if (dev) {
  const vite = await import("vite");
  app.use(
    (
      await vite.createServer({
        server: { middlewareMode: true },
        appType: "spa",
      })
    ).middlewares,
  );
} else
  app.use(
    express.static("dist", {
      setHeaders(res, path) {
        if (path.endsWith("sw.js") || path.endsWith(".html"))
          res.set("Cache-Control", "no-cache");
      },
    }),
  );
app.use((err, req, res, next) =>
  res
    .status(err.status || 503)
    .json({ message: "Service unavailable. Your local work is safe." }),
);
const port = Number(env.PORT || 3000);
app.listen(port, "0.0.0.0", () => console.log("BioVerse listening on " + port));
if (env.RENDER && env.ATLAS_EGRESS_CHECK === "yes") {
  // Allow the owner to allowlist just this service's observed egress, never a client IP.
  try {
    const ip = (
      await (
        await fetch("https://api.ipify.org", {
          signal: AbortSignal.timeout(8000),
        })
      ).text()
    ).trim();
    if (isIP(ip) === 4) console.log("Atlas outbound IPv4: " + ip);
  } catch {}
}
process.once("SIGTERM", async () => {
  await client?.close();
  process.exit(0);
});
