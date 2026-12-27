import { readdirSync, writeFileSync } from "node:fs";
const assets = [
  "/",
  ...readdirSync("dist", { recursive: true })
    .filter(
      (s) => s !== "assets" && !s.endsWith(".map") && !s.endsWith("sw.js"),
    )
    .map((s) => "/" + s.replaceAll("\\", "/")),
];
writeFileSync(
  "dist/sw.js",
  `const key='bioverse-${Date.now()}';const files=${JSON.stringify(assets)};
self.addEventListener('install',e=>e.waitUntil(caches.open(key).then(c=>c.addAll(files)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('bioverse-')&&k!==key).map(k=>caches.delete(k)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const url=new URL(e.request.url);if(url.origin===location.origin&&files.includes(url.pathname)&&e.request.method==='GET')e.respondWith(caches.match(url.pathname).then(hit=>hit||fetch(e.request)))})`,
);
