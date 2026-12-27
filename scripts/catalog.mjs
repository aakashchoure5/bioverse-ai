import fs from "node:fs";
const read = (f) =>
  fs.readFileSync(f, "utf8").trim().split("\n").filter(Boolean);
const words = JSON.parse(fs.readFileSync("data/hinglish.json"));
const items = read("data/lessons.txt").map((line) => line.split("|"));
const rows = [],
  units = [];
let group, unit, ref, kind;
for (let line of read("data/tree.txt")) {
  if (line.startsWith("#")) {
    const [name, h] = line.slice(1).split("|");
    units.push({ name, hours: Number(h) });
    unit = units.length;
    continue;
  }
  if (line.startsWith("@")) {
    [group, ref, kind] = line.slice(1).split("|");
    continue;
  }
  const id = line.split(" ")[0],
    name = line.slice(id.length + 1);
  const [, steps, en, hi] = items.find((r) => r[0] === id) || [];
  rows.push({
    id,
    name,
    unit,
    group,
    kind,
    ref,
    steps: steps?.split(">") || [],
    en: en || "",
    hi: hi || "",
    roman:
      hi?.replace(/[ऀ-ह़-ॣ]+/g, (w) => words[w] || w).replaceAll("।", ".") || "",
  });
}
const verified = new Set(
  "sickle iron cf dmd hd ach pku turner down patau kline".split(" "),
);
const dedicated = new Set(
  "cell nuc mito skel pump gpcr dna chrom mitosis meiosis co pun construct rep".split(
    " ",
  ),
);
const coverage = rows.map(({ id, name, unit, group, kind, steps, en, hi }) => ({
  id,
  name,
  unit,
  group,
  kind,
  lessonCompleted: false,
  hindiExplanationCompleted: !!hi,
  hinglishExplanationCompleted: !!hi,
  visualizationCompleted: dedicated.has(id),
  workingMechanismCompleted: ["pump", "rep"].includes(id),
  quizCompleted: true,
  examAnswersCompleted: false,
  referencesVerified: verified.has(id),
  testingCompleted: false,
  routeSmokeTested: JSON.parse(
    fs.readFileSync("data/smoke-tested.json", "utf8"),
  ).includes(id),
  examPracticeGenerated: true,
}));
console.log("Topics:", rows.length, "entries:", items.length);
fs.writeFileSync(
  "SYLLABUS_COVERAGE.json",
  JSON.stringify(
    {
      course: "CC-12 Paper II · Molecular Cell Biology & Genetics",
      units,
      coverage,
    },
    null,
    2,
  ),
);
fs.writeFileSync("src/catalog.json", JSON.stringify({ units, rows }));
