import fs from "node:fs";
import { build } from "vite";
const encoded = (f) =>
  "data:" +
  (f.endsWith("svg") ? "image/svg+xml" : "image/webp") +
  ";base64," +
  fs.readFileSync("public/" + f).toString("base64");
const images = Object.fromEntries(
  fs
    .readdirSync("public")
    .filter((x) => x.endsWith(".webp"))
    .map((x) => [x.split(".")[0], encoded(x)]),
);
const result = await build({
  define: { "process.env.NODE_ENV": JSON.stringify("production") },
  configFile: false,
  mode: "portable",
  publicDir: false,
  logLevel: "error",
  plugins: [
    {
      name: "offline-images",
      enforce: "pre",
      transform(code, id) {
        if (id.endsWith("Scene.tsx"))
          return code.replace(
            '"/" + type + ".webp"',
            "(" + JSON.stringify(images) + " as Record<string,string>)[type]",
          );
        if (id.endsWith("main.tsx"))
          return code.replace("/icon.svg", encoded("icon.svg"));
      },
    },
  ],
  build: {
    lib: { entry: "src/main.tsx", name: "BioVerse", formats: ["iife"] },
    write: false,
    minify: "oxc",
    cssCodeSplit: false,
    rolldownOptions: { output: { codeSplitting: false } },
  },
});
const assets = (Array.isArray(result) ? result[0] : result).output;
const js = assets.find((x) => x.type === "chunk").code;
const css = assets.find((x) => x.fileName.endsWith(".css")).source;
const html = fs
  .readFileSync("index.html", "utf8")
  .replace("/icon.svg", encoded("icon.svg"))
  .replace(/<link rel="manifest"[^>]+>/, "")
  .replace("</head>", () => "<style>" + css + "</style></head>")
  .replace(
    /<script[^>]*><\/script>/,
    () => "<script>" + js.replaceAll("</script", "<\\/script") + "</script>",
  );
fs.writeFileSync(process.argv[2] || "BioVerse-Offline.html", html);
console.log("Standalone bytes", html.length);
