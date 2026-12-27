const C = "#40efcf",
  B = "#5aacff",
  P = "#b493ff",
  O = "#ff8d63",
  Y = "#ffd076";
const dna = ["A", "C", "T", "G", "G", "T", "A", "C", "C", "A", "G", "T"];
const pair: Record<string, string> = { A: "T", T: "A", G: "C", C: "G" };
const range = (n: number) => [...Array(n).keys()];
const label = (x: number, y: number, s: string, c = "currentColor") => (
  <text textAnchor="middle" fontSize="17" fill={c} x={x} y={y}>
    {s}
  </text>
);
const line = (x: number, y: number, X: number, Y: number, c: string, w = 6) => (
  <line
    x1={x}
    x2={X}
    y1={y}
    y2={Y}
    stroke={c}
    strokeWidth={w}
    strokeLinecap="round"
  />
);
const bead = (x: number, y: number, c: string, r = 10) => (
  <circle cx={x} cy={y} r={r} fill={c} stroke="#fff7" strokeWidth={2} />
);
export const extra = [
  "nuc",
  "skel",
  "rough",
  "ribo",
  "smooth",
  "lyso",
  "mem",
  "bilayer",
  "mosaic",
  "water",
  "endo",
  "exo",
  "bulk",
  "central",
  "translate",
  "bac",
  "euk",
  "sex",
  "seg",
  "laws",
  "assort",
  "pump",
  "mito",
  "gpcr",
  "plant",
];
export function Mechanism({
  id,
  k,
  f,
  l,
}: {
  id: string;
  k: number;
  f: number;
  l: boolean;
}) {
  const lipids = (y: number) =>
    range(19).map((i) => (
      <g key={i}>
        {[-1, 1].map((j) => (
          <g key={j}>
            {[-4, 4].map((d) => (
              <g key={d}>
                {line(29 + i * 30 + d, y, 29 + i * 30 + d, y + 44 * j, Y, 5)}
              </g>
            ))}
            {bead(29 + i * 30, y + 49 * j, B, 13)}
          </g>
        ))}
      </g>
    ));
  const genome = (y: number) =>
    dna.map((b, i) => (
      <g key={i}>
        {bead(66 + i * 42, y, P, 16)}
        {label(66 + i * 42, y + 6, b, "#171631")}
      </g>
    ));
  const f0 = Math.max(0, (f - 0.2) * 1.25);
  if (id === "nuc")
    return (
      <>
        {[128, 117].map((r) => (
          <circle
            key={r}
            cx="195"
            cy="166"
            r={r}
            stroke={P}
            fill="#61298426"
            strokeWidth="5"
          />
        ))}
        {line(314, 147, 331, 147, C, 12)}
        {line(314, 184, 331, 184, C, 12)}
        <path
          d="M156 72 Q89 108 213 137 T160 252 T192 131 Q286 56 222 104"
          fill="none"
          stroke={B}
          strokeWidth="6"
        />
        {range(6).map((i) => (
          <g key={i}>
            {bead(166 + f0 * 297 + i * 11, 165 + 7 * Math.sin(i), Y, 5)}
          </g>
        ))}
        {l && (
          <>
            {label(178, 21, "Nuclear envelope")}
            {label(199, 217, "DNA", B)}
            {label(361, 130, "Pore", C)}
            {label(477, 197, "mRNA", Y)}
            {label(480, 300, "Cytoplasm")}
          </>
        )}
      </>
    );
  if (id === "skel")
    return (
      <>
        {range(17).map((i) => (
          <g key={i}>
            {bead(54 + 30 * i, 205, P, 15)}
            {bead(54 + 30 * i, 234, B, 15)}
          </g>
        ))}
        <g transform={"translate(" + (86 + 420 * f) + " 0)"}>
          {bead(0, 94, Y, 39)}
          {line(0, 132, 0, 162, C)}
          {[-1, 1].map((d) => (
            <g key={d}>
              {line(0, 158, d * 21 + 12 * Math.sin(f * 55), 187, C, 10)}
            </g>
          ))}
        </g>
        {l && (
          <>
            {label(68, 274, "− end")}
            {label(518, 274, "+ end")}
            {label(295, 317, "Kinesin · ATP → ADP + Pi", C)}
          </>
        )}
      </>
    );
  if (
    id === "rough" ||
    id === "ribo" ||
    id === "translate" ||
    id === "trans" ||
    id === "central"
  )
    return (
      <>
        {["central", "trans"].includes(id) && genome(45)}
        {line(44, 135, 552, 135, B)}
        <g transform={"translate(" + (80 + 397 * f) + " 133)"}>
          <ellipse cy="-35" rx="58" ry="36" fill={P} />
          <ellipse cy="23" rx="44" ry="22" fill="#675aca" />
          {range(1 + Math.floor(12 * f)).map((i) => (
            <g key={i}>{bead(-i * 11, 51 + i * 7 + 6 * Math.cos(i), Y, 7)}</g>
          ))}
        </g>
        {id === "rough" && (
          <>
            {line(12, 193, 545, 193, B, 14)}
            {line(12, 304, 545, 304, B, 14)}
          </>
        )}
        {l && (
          <>
            {label(32, 126, "5′")}
            {label(573, 126, "3′")}
            {label(
              303,
              296,
              id === "trans" ? "RNA synthesis" : "Emerging chain",
              Y,
            )}
          </>
        )}
      </>
    );
  if (
    id === "smooth" ||
    id === "lyso" ||
    id === "endo" ||
    id === "exo" ||
    id === "bulk"
  ) {
    const a = id === "exo" ? 1 - f : f;
    return (
      <>
        {id !== "lyso" && id !== "smooth" && (
          <path
            d={
              a < 0.42
                ? "M5 107 H230 Q232 240 300 237 Q372 237 372 107 H595"
                : "M5 107 H595"
            }
            stroke={B}
            strokeWidth="12"
            fill="none"
          />
        )}
        <g
          transform={
            "translate(300 " +
            (id === "lyso" || id === "smooth" ? 157 : 95 + a * 162) +
            ")"
          }
        >
          {(a >= 0.42 || id === "lyso" || id === "smooth") && (
            <circle
              r={id === "lyso" ? 116 : 71}
              stroke={B}
              strokeWidth="8"
              fill="#62a7fb23"
            />
          )}
          {range(9).map((i) => (
            <g key={i}>
              {bead(
                Math.cos(i * 3.6) * (id === "lyso" ? 26 + 55 * f : 37),
                Math.sin(i * 3.6) * (id === "lyso" ? 26 + 55 * f : 37),
                i % 2 ? C : O,
                id === "lyso" ? 25 - 18 * f : 11,
              )}
            </g>
          ))}
        </g>
        {l &&
          label(
            300,
            33,
            id === "lyso"
              ? "Acid hydrolases · pH ≈ 5"
              : id === "smooth"
                ? "Ca²⁺ store"
                : id === "exo"
                  ? "Secretion ↑"
                  : "Uptake ↓",
            C,
          )}
      </>
    );
  }
  if (["mem", "bilayer", "water", "mosaic", "pump", "gpcr"].includes(id))
    return (
      <>
        {lipids(164)}
        {id === "gpcr" ? (
          <>
            {range(7).map((i) => (
              <g key={i}>
                {line(
                  219 + i * 25,
                  94,
                  219 + i * 25,
                  233,
                  k ? P : "#6758af",
                  19,
                )}
                {i < 6 &&
                  line(
                    219 + i * 25,
                    i % 2 ? 94 : 233,
                    244 + i * 25,
                    i % 2 ? 94 : 233,
                    P,
                    7,
                  )}
              </g>
            ))}
            {bead(294, 30 + Math.min(47, f * 190), O, 20)}
            {bead(264 - 87 * f0, 257, C, 32)}
            {bead(319 + 73 * f0, 257, Y, 25)}
            {bead(356 + 73 * f0, 257, P, 16)}
            {l && (
              <>
                {label(
                  177,
                  320,
                  k < 2 ? "Gα · GDP" : k === 4 ? "Gα · GDP" : "Gα · GTP",
                  C,
                )}
                {label(415, 320, "Gβγ", Y)}
                {label(140, 63, "Ligand", O)}
              </>
            )}
          </>
        ) : id === "active" || id === "pump" ? (
          <>
            {[-1, 1].map((d) => (
              <g key={d}>
                {line(
                  300 + d * (40 + 20 * Math.sin(6 * f)),
                  91,
                  300 + d * (40 - 20 * Math.sin(6 * f)),
                  237,
                  P,
                  42,
                )}
              </g>
            ))}
            {range(5).map((i) => (
              <g key={i}>
                {bead(
                  i < 3 ? 269 + i * 31 : 281 + 35 * (i - 3),
                  i < 3
                    ? 275 - 238 * Math.min(1, f * 1.72)
                    : 35 + 247 * Math.max(0, (f - 0.5) * 2),
                  i < 3 ? O : C,
                  14,
                )}
              </g>
            ))}
            {l && (
              <>
                {label(98, 46, "3 Na⁺ ↑", O)}
                {label(129, 296, "2 K⁺ ↓", C)}
                {label(442, 267, "ATP → ADP + Pi", Y)}
              </>
            )}
          </>
        ) : (
          <>
            {id !== "water" && id !== "bilayer" && (
              <g transform={"translate(" + (123 + f * 323) + " 0)"}>
                {line(0, 99, 0, 229, P, 57)}
              </g>
            )}
            {l && (
              <>
                {label(300, 55, "Hydrophilic heads · water", B)}
                {label(300, 172, "Hydrophobic tails", "#110d25")}
                {label(300, 283, "Cytosol · water", B)}
              </>
            )}
          </>
        )}
      </>
    );
  if (id === "bac" || id === "euk") {
    const ring = id === "bac";
    return (
      <>
        {range(ring ? 1 : 3).map((i) => (
          <g key={i}>
            {ring ? (
              <>
                {[107, 120].map((radius, i) => (
                  <circle
                    key={radius}
                    cx="300"
                    cy="171"
                    r={radius}
                    fill="none"
                    stroke={i ? B : P}
                    strokeWidth={6}
                  />
                ))}
                {[99, 128].map((radius) => (
                  <circle
                    key={radius}
                    cx="300"
                    cy="171"
                    r={radius}
                    transform="rotate(-90 300 171)"
                    stroke={C}
                    strokeDasharray={String(6.283 * radius * f) + " 1000"}
                    strokeWidth={5}
                    fill="none"
                  />
                ))}
                {label(300, 28, "oriC")}
              </>
            ) : (
              <g transform={"translate(" + (114 + 186 * i) + " 168)"}>
                {[-1, 1].map((d) => (
                  <g key={d}>
                    {line(-92, d * 7, 92, d * 7, B)}
                    {line(-90 * f, d * 17, 90 * f, d * 17, C)}
                    {bead(90 * f * d, 0, Y)}
                  </g>
                ))}
                {label(0, -62, "Origin " + (i + 1))}
              </g>
            )}
          </g>
        ))}
        {l &&
          label(
            300,
            332,
            ring
              ? "Circular DNA · fork progression"
              : "Linear DNA · multiple origins",
            C,
          )}
      </>
    );
  }
  if (id === "mito")
    return (
      <>
        <ellipse
          cx="300"
          cy="168"
          rx="258"
          ry="135"
          stroke={O}
          strokeWidth="10"
          fill="#e55f4417"
        />
        <path
          d="M68 154 Q125 60 165 160 T250 160 T334 160 T429 160 T527 154"
          stroke={Y}
          strokeWidth="14"
          fill="none"
        />
        {range(9).map((i) => (
          <g key={i}>
            {bead(198 + i * 18 + f0 * 102, 166 + Math.cos(f * 6.28) * 69, C, 9)}
          </g>
        ))}
        {line(371, 107, 371, 220, P, 21)}
        {bead(371, 215, P, 32)}
        {l && (
          <>
            {label(295, 64, "H⁺ · intermembrane space", C)}
            {label(190, 258, "Matrix")}
            {label(381, 275, k === 3 ? "ATP" : "ADP + Pi", Y)}
          </>
        )}
      </>
    );
  if (id === "assort" || id === "laws" || id === "seg" || id === "sex") {
    const alleles =
      id === "sex"
        ? ["Xᴬ Xᵃ", "Xᴬ Y", "Xᵃ Xᵃ", "Xᵃ Y"]
        : id === "seg"
          ? ["A", "a"]
          : ["AB", "Ab", "aB", "ab"];
    return (
      <>
        {label(
          300,
          48,
          id === "sex" ? "XᴬXᵃ × XᵃY" : id === "seg" ? "Aa" : "AaBb · unlinked",
          P,
        )}
        {alleles.map((s, i) => (
          <g
            key={i}
            transform={
              "translate(" +
              (300 + (i - (alleles.length - 1) / 2) * 135 * (0.3 + 0.7 * f)) +
              " " +
              (115 + 105 * f) +
              ")"
            }
          >
            {bead(0, 0, i % 2 ? B : P, 49)}
            {label(0, 7, s, "#091b30")}
          </g>
        ))}
        {label(
          300,
          310,
          id === "sex" ? "Offspring · ¼ each" : "Gametes · equal probabilities",
          C,
        )}
      </>
    );
  }
  if (id === "plant")
    return (
      <>
        {line(300, 22, 300, 318, Y, 80)}
        {line(226, 170, 376, 170, B, 75)}
        {line(221, 170, 377, 170, "#0d1c31", 55)}
        {line(95, 170, 510, 170, P, 9)}
        {bead(98 + 410 * f, 152, C, 8)}
        {l && label(301, 30, "Cell wall")}
      </>
    );
  return null;
}
