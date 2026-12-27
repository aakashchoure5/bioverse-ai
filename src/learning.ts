import catalog from "./catalog.json";
import refs from "./refs.json";
export const { rows, units } = catalog;
export type Lesson = (typeof rows)[number];
export const find = (id: string) => rows.find((r) => r.id === id) || rows[0];
export const tour = [
  "",
  "mem",
  "nuc",
  "rough",
  "golgi",
  "mito",
  "lyso",
  "skel",
];
export const languages = ["Hinglish", "हिन्दी", "English"];
export const modes = [
  "Interactive",
  "Zero to advanced",
  "Visual learning",
  "Professor",
  "Why & how",
  "Exam preparation",
  "Viva",
  "Teach back",
  "Quick revision",
  "Classroom",
];
export const scaleNames = [
  "Human body",
  "Heart",
  "Cardiac tissue",
  "Animal cell",
  "Nucleus",
  "Chromosome",
  "DNA",
  "Nucleotide",
  "Phosphate",
];
export const sizes = [
  "1.7 m",
  "12 cm",
  "100 μm",
  "20 μm",
  "6 μm",
  "5 μm",
  "2 nm wide",
  "0.34 nm rise per pair",
  "~0.3 nm",
];
export const scales = [
  "body",
  "heart",
  "tissue",
  "cell",
  "cell",
  "chrom",
  "dna",
  "nucleotide",
  "molecule",
];
export const labs = [
  "cell",
  "transport",
  "osm",
  "pump",
  "nuc",
  "traffic",
  "mito",
  "gpcr",
  "join",
  "chrom",
  "dna",
  "mitosis",
  "meiosis",
  "co",
  "mendel",
  "pun",
  "construct",
  "sickle",
  "loc",
  "rep",
  "exc",
  "code",
  "cancer",
];
export const tr = (
  lang: number,
  hinglish: string,
  hindi: string,
  english: string,
) => [hinglish, hindi, english][lang];
export function explain(r: Lesson, l: number) {
  return tr(
    l,
    r.roman.replace(/(^|\. )([a-z])/g, (_, a, b) => a + b.toUpperCase()),
    r.hi,
    r.en,
  );
}
export function references(r: Lesson) {
  const all = refs as Record<string, string>;
  const page =
    (
      {
        pump: "5-3-active-transport",
        active: "5-3-active-transport",
        exo: "5-4-bulk-transport",
        endo: "5-4-bulk-transport",
        bulk: "5-4-bulk-transport",
        mito: "7-4-oxidative-phosphorylation",
        skel: "4-5-the-cytoskeleton",
        meiosis: "11-1-the-process-of-meiosis",
        co: "11-1-the-process-of-meiosis",
        bac: "14-4-dna-replication-in-prokaryotes",
        euk: "14-5-dna-replication-in-eukaryotes",
        rep: "14-4-dna-replication-in-prokaryotes",
        trans: "15-3-eukaryotic-transcription",
        translate: "15-5-ribosomes-and-protein-synthesis",
      } as Record<string, string>
    )[r.id] || r.ref;
  return [
    [
      all[r.id]
        ? "MedlinePlus Genetics · " + r.name
        : "OpenStax Biology 2e · " + page.replaceAll("-", " "),
      all[r.id] || "https://openstax.org/books/biology-2e/pages/" + page,
    ],
    r.kind === "history"
      ? ["NCCIH · Ayurveda and evidence", refs.ayurveda]
      : r.unit > 2
        ? ["NHGRI · Glossary of genetic terms", refs.genome]
        : ["Alberts et al. · Molecular Biology of the Cell", refs.alberts],
  ];
}
const special: Record<string, string[]> = {
  rep: [
    "Before one cell becomes two, its genome must be copied.|Cell ke divide hone se pehle genome ki copy chahiye.|Cell के बंटने से पहले genome की copy चाहिए।",
    "In a eukaryotic cell, most DNA is packaged with histones in the nucleus.|Nucleus mein DNA histones par lipta hai. S phase mein iski copy banegi.|Nucleus में DNA histones पर लिपटा है। S phase में इसकी copy बनेगी।",
    "A pairs with T and G with C. Each strand can therefore specify the other.|A ke saamne T aur G ke saamne C hai. Ek strand se doosri ka pata chalta hai.|A के सामने T और G के सामने C है। एक strand से दूसरी का पता चलता है।",
    "Initiator proteins mark origins. Eukaryotic helicases are loaded before S phase and activated in S phase.|Initiator proteins origin pehchante hain. Pehle se lagi helicase S phase mein activate hoti hai.|Initiator proteins origin पहचानते हैं। पहले से लगी helicase S phase में सक्रिय होती है।",
    "ATP powers helicase as it separates base pairs. Single-strand binding proteins keep strands apart. Topoisomerases relieve twisting ahead.|Helicase ATP se dono strands alag karti hai. Binding proteins unhein alag rakhte hain. Topoisomerase aage ka tanaav ghatata hai.|Helicase ATP से दोनों strands अलग करती है। Binding proteins उनको अलग रखते हैं। Topoisomerase आगे का तनाव घटाता है।",
    "Primase builds a short RNA primer. DNA polymerase needs its free 3′-OH to start extension.|Primase chhota RNA primer banata hai. Polymerase ko shuruaat ke liye uska 3′-OH chahiye.|Primase छोटा RNA primer बनाता है। Polymerase को शुरुआत के लिए उसका 3′-OH चाहिए।",
    "A matched dNTP reacts with the primer 3′-OH. A phosphodiester bond forms and pyrophosphate leaves. The leading strand grows toward the fork.|Matching dNTP 3′-OH par judta hai. Phosphodiester bond banta hai aur pyrophosphate nikalta hai. Leading strand fork ki taraf badhti hai.|सही dNTP 3′-OH पर जुड़ता है। Phosphodiester bond बनता है और pyrophosphate निकलता है। Leading strand fork की तरफ बढ़ती है।",
    "The opposite template runs the other way. Repeated priming lets each Okazaki fragment grow 5′ to 3′ away from the fork.|Doosri template ulti hai. Naye primers se chhote Okazaki fragments bhi 5′ se 3′ hi bante hain.|दूसरी template उल्टी है। नए primers से छोटे Okazaki fragments भी 5′ से 3′ ही बनते हैं।",
    "During synthesis a proofreading polymerase removes a mismatched end, then resumes copying. Proofreading occurs on the fly.|Galat base lagte hi polymerase us sire ko kaat kar phir copy banata hai. Yeh synthesis ke saath hi hota hai.|गलत base लगते ही polymerase उसे काटकर फिर copy बनाता है। यह synthesis के साथ ही होता है।",
    "After primers are removed and DNA fills the gaps, ligase seals the remaining backbone nicks.|Primers hatne ke baad DNA khaali jagah bharta hai. Ligase aakhiri nick seal karta hai.|Primers हटने के बाद DNA खाली जगह भरता है। Ligase आखिरी nick जोड़ता है।",
    "Each product contains one old and one new strand. This is semiconservative replication.|Dono copies mein ek purani aur ek nayi strand hai. Ise semiconservative replication kehte hain.|दोनों copies में एक पुरानी और एक नई strand है। इसे semiconservative replication कहते हैं।",
  ],
  pump: [
    "The inward-facing pump binds three Na⁺ from the cytoplasm.|Pump ke andar waale hisse par teen Na⁺ judte hain.|Pump के अंदर वाले हिस्से पर तीन Na⁺ जुड़ते हैं।",
    "ATP phosphorylates an aspartate on the pump. ADP leaves.|ATP pump par phosphate lagata hai aur ADP nikalta hai.|ATP pump पर phosphate लगाता है और ADP निकलता है।",
    "The phosphorylated protein switches to an outward-facing form.|Phosphate lagne se pump ka aakaar badalta hai. Raasta bahar khulta hai.|Phosphate लगने से pump का आकार बदलता है। रास्ता बाहर खुलता है।",
    "Affinity for sodium falls and three Na⁺ leave the cell.|Na⁺ ki pakad kam hui. Teen Na⁺ ab bahar hain.|Na⁺ की पकड़ कम हुई। तीन Na⁺ अब बाहर हैं।",
    "Two external K⁺ bind, promoting phosphate release.|Bahar ke do K⁺ judte hain. Ab phosphate hat sakta hai.|बाहर के दो K⁺ जुड़ते हैं। अब phosphate हट सकता है।",
    "The pump returns to its inward form and releases two K⁺. One net positive charge has moved out.|Pump andar khulkar do K⁺ chhodta hai. Kul ek positive charge bahar gaya.|Pump अंदर खुलकर दो K⁺ छोड़ता है। कुल एक positive charge बाहर गया।",
  ],
};
export function stepText(r: Lesson, l: number, i: number) {
  if (r.id === "cell") return explain(find(tour[i]), l);
  const a = special[r.id]?.[i]?.split("|");
  if (a) return tr(l, a[1], a[2], a[0]);
  const now = r.steps[i],
    next = r.steps[i + 1],
    s = explain(r, l).split(/(?<=[।.])\s+/);
  const phrase =
    s[Math.min(s.length - 1, Math.floor((i * s.length) / r.steps.length))];
  return (
    now +
    " · " +
    phrase +
    (next ? tr(l, " Ab dekho — ", " अब देखो — ", " Next → ") + next : "")
  );
}
export const required = (r: Lesson) =>
  find(
    (
      {
        membrane: "cell",
        cell: "mem",
        traffic: "er",
        signal: "mem",
        join: "mem",
        cancer: "division",
        dna: "nuc",
        division: "chrom",
        cross: "meiosis",
        rep: "dna",
        damage: "rep",
        code: "dna",
        disease: "mendel",
        family: "seg",
        aberration: "chrom",
        history: "cell",
      } as Record<string, string>
    )[r.kind],
  );
export function mcq(r: Lesson, l: number, index = 0) {
  const n = rows.indexOf(r),
    opts = [
      r,
      ...rows
        .filter((t) => t.kind === r.kind && t !== r)
        .sort(
          (a, b) =>
            Math.abs(n - rows.indexOf(a)) - Math.abs(n - rows.indexOf(b)),
        )
        .slice(0, 3),
    ];
  const unique = [...new Set([...opts, ...rows.slice(0, 5)])].slice(0, 4);
  const options = unique.map((x) => (index % 2 ? x.name : explain(x, l)));
  const pos = (n * 7 + index * 3 + 2) % options.length;
  options.splice(pos, 0, options.shift()!);
  return {
    prompt:
      index % 2
        ? r.steps.join(" → ") + "  ?"
        : tr(
            l,
            r.name + " ke baare mein kaunsa statement sahi hai?",
            r.name + " के बारे में कौन सा कथन सही है?",
            "Which statement best describes " + r.name + "?",
          ),
    options,
    correct: pos,
  };
}
