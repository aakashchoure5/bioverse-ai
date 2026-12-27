import { Mechanism, extra } from "./Mechanisms";
import { useState } from "react";
import { type Lesson, rows, find, scaleNames, sizes } from "./learning";
import "./lab.css";
type Props = {
  go: (i: number) => void;
  r: Lesson;
  step: number;
  fraction: number;
  zoom: number;
  labels: boolean;
  compare: boolean;
  both: (v: boolean) => void;
  scale: number;
  open: (id: string) => void;
  select: (id: string) => void;
  notify: (s: string) => void;
};
const C = "#41dfd1",
  P = "#a092ff",
  O = "#ff9768",
  B = "#5aaaff",
  Y = "#ffc869",
  palette = [C, P, O, B, Y];
const series = (n: number) => Array.from({ length: n }, (_, i) => i);
function Frame({
  children,
  zoom,
}: {
  children: React.ReactNode;
  zoom: number;
}) {
  return (
    <svg className="diagram" viewBox="0 0 600 340">
      <defs>
        {palette.map((c, i) => (
          <radialGradient id={"grad" + i} key={c} cx=".36" cy=".32" r=".71">
            <stop stopColor="white" />
            <stop offset=".25" stopColor={c} />
            <stop offset="1" stopColor={c} stopOpacity=".38" />
          </radialGradient>
        ))}
      </defs>
      <g
        transform={
          "translate(300 170) scale(" + zoom + ") translate(-300 -170)"
        }
      >
        {children}
      </g>
    </svg>
  );
}
function dot(x: number, y: number, i: number, r = 13, k = 0) {
  return (
    <circle
      key={k}
      cx={x}
      cy={y}
      r={r}
      fill={"url(#grad" + i + ")"}
      stroke={palette[i]}
    />
  );
}
function txt(
  x: number,
  y: number,
  text: string,
  c = "currentColor",
  size = 16,
) {
  return (
    <text x={x} y={y} fill={c} fontSize={size} textAnchor="middle">
      {text}
    </text>
  );
}
function bar(x: number, y: number, a: number, b: number, c: string, w = 5) {
  return (
    <line
      x1={x}
      y1={y}
      x2={a}
      y2={b}
      stroke={c}
      strokeWidth={w}
      strokeLinecap="round"
    />
  );
}
function Membrane({ y = 150 }: { y?: number }) {
  return (
    <g>
      {series(30).map((i) => (
        <g key={i}>
          {[-1, 1].map((j) => (
            <g key={j}>
              {bar(10 + 20 * i, y, 8 + i * 20, y + 21 * j, "#796bc9")}
              {bar(15 + i * 20, y, 12 + i * 20, y + 21 * j, "#6f86d4")}
              {dot(10 + 20 * i, y + 25 * j, 3, 8)}
            </g>
          ))}
        </g>
      ))}
    </g>
  );
}
function Division({
  meiosis: m,
  step,
  fraction,
  x = 300,
  y = 168,
}: {
  meiosis: boolean;
  step: number;
  fraction: number;
  x?: number;
  y?: number;
}) {
  const k = step,
    sz = k < 4 ? 1 : k === 4 ? 0.77 : 0.57,
    d = m && k >= 6 ? 4 : k >= 4 ? 2 : 1;
  const colors = [P, O];
  return (
    <g transform={"translate(" + x + " " + y + ")"}>
      {series(d).map((j) => (
        <g
          key={j}
          transform={
            "translate(" +
            ((j % 2) * 2 - 1) * (d > 1 ? 100 : 0) +
            " " +
            (d === 4 ? (j < 2 ? -60 : 60) : 0) +
            ") scale(" +
            sz +
            ")"
          }
        >
          <ellipse
            rx={d > 1 ? 109 : 176}
            ry={105}
            fill="#2989cd21"
            stroke="#54b4d9"
            strokeWidth={3}
          />
          {k < 2 && (
            <circle
              r="81"
              stroke={P}
              strokeDasharray={k === 1 ? "5 8" : "none"}
              fill="#ad83ff22"
            />
          )}
          {(k === 2 || k === 3 || (m && k === 5)) &&
            [-1, 1].map((v) => (
              <g key={v}>
                {dot(v * (d > 1 ? 87 : 145), 0, 0, 8)}
                {[-1, 1].map((u) => (
                  <path
                    key={u}
                    d={
                      "M " +
                      v * (d > 1 ? 87 : 145) +
                      " 0 Q " +
                      v * 72 +
                      " " +
                      u * 97 +
                      " 0 " +
                      u * 46
                    }
                    fill="none"
                    stroke={C}
                    opacity=".58"
                    strokeWidth={2}
                  />
                ))}
              </g>
            ))}
          {series(d === 1 ? 2 : m ? 1 : 2).map((i) => {
            let a = d > 1 && m ? j % 2 : i;
            let sep = (!m && k >= 3) || (m && k >= 6);
            return (
              <g key={i}>
                {[-1, 1].map((s) => {
                  const X =
                    k < 2
                      ? (a * 2 - 1) * (m && k === 1 ? 16 : 42)
                      : d > 1
                        ? 0
                        : m
                          ? (a * 2 - 1) * (k === 3 ? 35 + fraction * 75 : 18)
                          : 0;
                  const Y =
                    (k === 1 && m) || (m && k >= 2) ? 0 : (2 * i - 1) * 36;
                  const split =
                    d === 1 && !m && k === 3 ? s * (27 + fraction * 79) : 0;
                  if (sep && d > 1 && s !== (m ? (j < 2 ? -1 : 1) : 2 * j - 1))
                    return null;
                  return (
                    <g
                      key={s}
                      transform={"translate(" + (X + split) + " " + Y + ")"}
                    >
                      {bar(
                        sep ? 0 : s * 13,
                        -24,
                        sep ? 0 : -s * 13,
                        24,
                        colors[a],
                        11,
                      )}
                      {m &&
                        k > 0 &&
                        s === (a ? 1 : -1) &&
                        bar(
                          sep ? 0 : -s * 6,
                          12,
                          sep ? 0 : -s * 13,
                          24,
                          colors[1 - a],
                          11,
                        )}
                    </g>
                  );
                })}
              </g>
            );
          })}
        </g>
      ))}
    </g>
  );
}
function Fork({ r, step: k, fraction: u, labels, select }: Props) {
  const rep = r.id === "rep",
    done = rep ? k === 10 : false;
  const f = rep
      ? Math.min(1, Math.max(0.15, (k - 4 + u) / 5))
      : (k + u) / r.steps.length,
    x = 126 + f * 320;
  const top = done ? 74 : 69,
    bot = done ? 235 : 271;
  return (
    <g>
      {[top, bot].map((y, j) => (
        <g key={j}>
          <path
            d={
              done
                ? "M45 " + y + " H550"
                : "M45 " +
                  y +
                  " H" +
                  (x - 32) +
                  " Q" +
                  x +
                  " " +
                  y +
                  " " +
                  (x + 32) +
                  " " +
                  (157 + j * 28) +
                  " H560"
            }
            fill="none"
            stroke={j ? P : B}
            strokeWidth={8}
            strokeLinecap="round"
          />
          {txt(25, y + 5, j ? "5′" : "3′")}
          {txt(575, (done ? y : 157 + j * 28) + 6, j ? "3′" : "5′")}
          {series(24).map((i) => {
            let xx = i * 21 + 59;
            if (xx > x - 35 && !done) return null;
            return (
              <g key={i}>
                {bar(xx, y, xx, y + (j ? -15 : 15), i % 2 ? Y : O, 5)}
                {(done || (k >= (rep ? (j ? 7 : 6) : 1) && xx < x - 65)) && (
                  <>
                    {bar(
                      xx,
                      y + (j ? -18 : 18),
                      xx,
                      y + (j ? -34 : 34),
                      i % 2 ? C : P,
                      5,
                    )}
                    {(done || j === 0 || i % 4 !== 0) &&
                      bar(
                        xx - 9,
                        y + (j ? -36 : 36),
                        xx + 10,
                        y + (j ? -36 : 36),
                        !done && i % 4 === 1 && j ? Y : C,
                        6,
                      )}
                  </>
                )}
              </g>
            );
          })}
          {labels &&
            txt(
              263,
              j ? 312 : 33,
              done
                ? "Parental + new"
                : j
                  ? "Lagging  ←  5′ to 3′"
                  : "Leading  ·  5′ to 3′  →",
              j ? P : B,
              17,
            )}
        </g>
      ))}
      {!done && (
        <>
          {series(19).map((i) =>
            x + 51 + i * 19 < 553 ? (
              <g key={i}>
                {bar(x + 51 + i * 19, 162, x + 51 + i * 19, 179, i % 2 ? C : Y)}
              </g>
            ) : null,
          )}
          <g onClick={() => select("Helicase")} className="hot">
            {dot(x, 170, 2, 29)}
            {labels && txt(x, 217, "Helicase", O)}
          </g>
          {(k >= 5 || !rep) && (
            <g onClick={() => select("Primase")}>
              {bar(48, 105, 78, 105, Y, 9)}
              {labels && txt(80, 135, "Primer", Y)}
            </g>
          )}
          {(k >= 6 || !rep) && (
            <g className="hot" onClick={() => select("DNA polymerase")}>
              {dot(x - 58, 99, 0, 22)}
              {labels && txt(x - 63, 62, "Pol", C)}
            </g>
          )}
          {k === 8 && dot(112, 108, 2, 11)}
        </>
      )}
      {done && txt(300, 178, "1 duplex  →  2 duplexes", C, 22)}
    </g>
  );
}
function Genetics({ r, step, fraction, zoom, labels }: Props) {
  const [a, A] = useState(r.id === "multi" ? "AO" : "Aa"),
    [b, D] = useState(r.id === "multi" ? "BO" : "Aa"),
    [flip, set] = useState(false);
  const id = r.id,
    options =
      id === "multi"
        ? ["AA", "AB", "AO", "BO", "BB", "OO"]
        : ["AA", "Aa", "aa"];
  const pair = (x: string, y: string) => [x, y].sort().join("");
  const cells = [...a].flatMap((u) => [...b].map((v) => pair(u, v)));
  if (["co", "link"].includes(id))
    return (
      <>
        <Frame zoom={zoom}>
          {[0, 1, 2, 3].map((j) => (
            <g key={j}>
              {bar(99, 70 + j * 65, 290, 70 + j * 65, j > 1 ? P : C, 23)}
              <path
                d={
                  "M290 " +
                  (70 + j * 65) +
                  " L 352 " +
                  (70 + (step === 1 && j > 0 && j < 3 ? 3 - j : j) * 65) +
                  " H505"
                }
                strokeWidth={23}
                strokeLinecap="round"
                fill="none"
                stroke={
                  ((flip || step >= 2) && j > 0 && j < 3 ? 3 - j : j) > 1
                    ? P
                    : C
                }
              />
              {labels &&
                txt(112, 76 + j * 65, j < 2 ? "A" : "a", "#0b1023", 20)}
              {labels &&
                txt(
                  490,
                  76 + j * 65,
                  ((flip || step >= 2) && j > 0 && j < 3 ? 3 - j : j) < 2
                    ? "B"
                    : "b",
                  "#0b1023",
                  20,
                )}
            </g>
          ))}
        </Frame>
        <button className="tag" onClick={() => set(!flip)}>
          Exchange two segments
        </button>
      </>
    );
  return (
    <>
      <div className="flex">
        {[a, b].map((p, i) => (
          <label key={i}>
            Parent {i + 1}{" "}
            <select value={p} onChange={(e) => (i ? D : A)(e.target.value)}>
              {[...new Set([...options, p])].map((g) => (
                <option key={g}>{g}</option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <Frame zoom={zoom}>
        {[...a].map((u, i) => (
          <g key={i}>
            {txt(155, 149 + i * 105, u, C, 27)}
            {txt(260 + i * 120, 62, b[i], P, 27)}
          </g>
        ))}
        {cells.map((g, i) => (
          <g
            key={i}
            transform={
              "translate(" +
              (260 + (i % 2) * 120) +
              " " +
              (140 + Math.floor(i / 2) * 105) +
              ")"
            }
          >
            <rect
              x="-55"
              y="-49"
              width="110"
              height="96"
              stroke={i === step ? Y : "#4e668d"}
              rx={13}
              fill={g === "aa" ? "#8350dc5e" : "#1da4b733"}
            />
            {txt(0, 9, g, "currentColor", 29)}
          </g>
        ))}
      </Frame>
      <div className="flex">
        {[...new Set(cells)].map((g) => (
          <span key={g} className="tag">
            {g} · {cells.filter((x) => x === g).length * 25}%
          </span>
        ))}
      </div>
      <small>One locus · each box represents 25% probability.</small>
    </>
  );
}
function Family({ zoom }: Props) {
  const [people, update] = useState([0, 1, 2, 0, 1]);
  function change(i: number, d: number) {
    update(
      people.map((v, j) =>
        i !== j ? v : d ? (v + 3) % 6 : v % 3 === 2 ? v - 2 : v + 1,
      ),
    );
  }
  const count = people.length - 2;
  return (
    <>
      <Frame zoom={zoom}>
        {bar(197, 73, 403, 73, P, 3)}
        {bar(300, 73, 300, 163, P, 3)}
        {bar(300 - (count - 1) * 43, 163, 300 + (count - 1) * 43, 163, P, 3)}
        {people.map((v, i) => {
          let x = i < 2 ? 197 + 206 * i : 300 + 86 * (i - 2 - (count - 1) / 2),
            y = i < 2 ? 73 : 236;
          return (
            <g key={i} onClick={() => change(i, 1)} className="hot">
              {i > 1 && bar(x, 163, x, y, P, 3)}
              <rect
                x={x - 27}
                y={y - 27}
                width="54"
                height="54"
                rx={v % 3 === 1 ? 27 : 0}
                fill={v > 2 ? C : "#172139"}
                stroke={C}
                strokeWidth="3"
                transform={v % 3 === 2 ? "rotate(45 " + x + " " + y + ")" : ""}
              />
              {txt(
                x,
                y + 56,
                (i < 2 ? "I" : "II") + "-" + (i < 2 ? i + 1 : i - 1),
              )}
            </g>
          );
        })}
      </Frame>
      <small>
        Tap a symbol to toggle the trait. Choose a person to change their
        symbol.
      </small>
      <div className="flex">
        {people.map((v, i) => (
          <button className="tag" key={i} onClick={() => change(i, 0)}>
            {(i < 2 ? "I" : "II") + "-" + (i < 2 ? i + 1 : i - 1)}{" "}
            {["□", "○", "◇"][v % 3]}
          </button>
        ))}
      </div>
      <div className="flex">
        <button
          className="tag"
          disabled={count === 6}
          onClick={() => update([...people, 2])}
        >
          + Child
        </button>
        <button
          disabled={count === 1}
          className="tag"
          onClick={() => update(people.slice(0, -1))}
        >
          Remove child
        </button>
      </div>
    </>
  );
}
function Code({ zoom, step }: Props) {
  const keys = ["AUG", "UUC", "GGU", "UGG", "UAA", "GCU"],
    answers = ["Met", "Phe", "Gly", "Trp", "Stop", "Ala"];
  const [i, index] = useState(0),
    [result, set] = useState("");
  const k = (i + step) % 6;
  return (
    <>
      <Frame zoom={zoom}>
        {bar(43, 180, 560, 180, B, 8)}
        {series(9).map((j) => (
          <g key={j}>
            {dot(94 + 51 * j, 180, j < 3 || j > 5 ? 3 : 0, 21)}
            {txt(
              94 + 51 * j,
              187,
              j < 3 ? "AUG"[j] : j > 5 ? "GCA"[j - 6] : keys[k][j - 3],
              "#0a1631",
              21,
            )}
          </g>
        ))}
        {txt(38, 159, "5′")}
        {txt(562, 159, "3′")}
        {txt(300, 80, "Decode  " + keys[k], C, 27)}
        {txt(300, 271, result || "Which amino acid or signal?", P, 19)}
      </Frame>
      <div className="flex">
        {answers.map((s, j) => (
          <button
            key={s}
            className="tag"
            onClick={() => set(k === j ? "Correct · " + s : "Try again")}
          >
            {s}
          </button>
        ))}
        <button
          className="primary"
          onClick={() => {
            index(i + 1);
            set("");
          }}
        >
          Next codon
        </button>
      </div>
    </>
  );
}
function General(props: Props) {
  const { r, step: k, fraction: u, labels: l, zoom, scale, select } = props,
    id = r.id,
    kind = r.kind;
  const [amount, set] = useState(70),
    [blocked, block] = useState(false);
  const f = Math.min(1, (k + u) / (r.steps.length - 1)),
    mem = kind === "membrane",
    path = kind === "signal",
    transport =
      kind === "traffic" ||
      ["er", "rough", "golgi", "ribo", "lyso", "smooth", "cell"].includes(id);
  const N = r.steps.length;
  let drawing;
  if (scale >= 0 && scale < 3)
    drawing = (
      <>
        {scale === 0 ? (
          <g>
            {dot(300, 49, 3, 34)}
            {bar(300, 107, 300, 202, B, 77)}
            {[-1, 1].map((d) => (
              <g key={d}>
                {bar(300, 114, 300 + 82 * d, 179, B, 24)}
                {bar(300 + 14 * d, 201, 300 + 40 * d, 305, B, 32)}
              </g>
            ))}
            {dot(313, 120, 2, 11)}
          </g>
        ) : scale === 1 ? (
          <g>
            <path
              d="M327 99 C335 8 440 44 404 104 M280 107 V42 M248 113 L202 65"
              fill="none"
              stroke={B}
              strokeWidth="33"
            />
            <path
              d="M300 106 C390 46 462 161 337 285 Q159 220 217 127 Q240 83 300 106"
              fill="#963759"
              stroke={O}
              strokeWidth="5"
            />
            <path
              d="M307 110 L325 239 M303 162 L239 130 M315 182 L392 143"
              fill="none"
              stroke={O}
              strokeWidth="8"
            />
          </g>
        ) : (
          series(5).map((i) => (
            <g key={i} transform={"translate(74 " + (36 + 58 * i) + ")"}>
              <rect width="453" height="53" rx="24" fill="#a64d6a" />
              {series(22).map((j) => (
                <g key={j}>{bar(j * 20 + 15, 6, j * 20 + 15, 48, O, 1.8)}</g>
              ))}
              {dot(222, 25, 1, 16)}
            </g>
          ))
        )}
        {txt(300, 333, scaleNames[scale] + " · " + sizes[scale])}
      </>
    );
  else if (extra.includes(id))
    drawing = <Mechanism id={id} k={k} f={f} l={l} />;
  else if (kind === "rep") drawing = <Fork {...props} />;
  else if (mem || path || kind === "join")
    drawing = (
      <>
        <Membrane />
        {l && txt(86, 35, "Extracellular", B)}
        {l && txt(83, 313, "Cytoplasm", P)}
        {path ? (
          <>
            <path
              d="M267 80 Q300 143 333 80 M300 113 V211"
              stroke={k > 0 ? C : P}
              fill="none"
              strokeWidth="24"
              strokeLinecap="round"
            />
            {dot(300, 29 + Math.min(1, k + u) * 58, 2, 18)}
            {r.steps.slice(1).map((s, i) => (
              <g key={s}>
                {i > 0 &&
                  bar(
                    108 + (i - 1) * 128,
                    262,
                    101 + i * 128,
                    262,
                    i < k ? C : "#425681",
                    3,
                  )}
                {dot(
                  107 + i * 128,
                  262,
                  k > i ? i % 4 : 3,
                  k - 1 === i ? 29 : 18,
                )}
                {l &&
                  txt(
                    103 + i * 128,
                    221 + (i % 2) * 94,
                    s,
                    k - 1 === i ? C : "currentColor",
                    13,
                  )}
              </g>
            ))}
          </>
        ) : kind === "join" ? (
          <>
            <Membrane y={54} />
            {series(id === "gap" ? 1 : 4).map((i) => (
              <g key={i}>
                {bar(
                  164 + i * 96,
                  58,
                  164 + i * 96,
                  76 + f * 71,
                  i % 2 ? C : P,
                  21,
                )}
                {bar(164 + i * 96, 143, 164 + i * 96, 105, B, 21)}
              </g>
            ))}
            {l && txt(300, 245, r.steps[k], C, 20)}
          </>
        ) : (
          <>
            {id !== "diff" &&
              [-1, 1].map((j) => (
                <g key={j}>
                  {bar(300 + j * 43, 105, 300 + j * 43, 193, P, 40)}
                </g>
              ))}
            {series(40).map((i) => {
              const fore = i < (40 * amount) / 100;
              const travel =
                (i < Math.abs(amount - 50) * 0.4 && amount > 50) ||
                (i >= 40 - (50 - amount) * 0.4 && amount < 50);
              let x = 44 + ((i * 67) % 510),
                y = (fore ? 62 : 227) + (i % 5) * 10;
              const shift = travel && !blocked ? (fore ? 1 : -1) * f : 0;
              return dot(
                x + (300 - x) * Math.sin(Math.abs(shift) * Math.PI),
                y + shift * 162,
                id === "osm" ? 3 : 2,
                7,
                i,
              );
            })}
            {l &&
              txt(
                321,
                311,
                blocked
                  ? "Route closed"
                  : amount === 50
                    ? "Zero net flux"
                    : (id === "osm" ? "Water " : "Net flux ") +
                      (amount > 50 ? "↓" : "↑"),
                C,
              )}
          </>
        )}
      </>
    );
  else if (kind === "division" || id === "co")
    drawing = (
      <>
        <Division meiosis={id === "meiosis"} step={k} fraction={u} />
        {l &&
          txt(
            300,
            318,
            (id === "meiosis"
              ? [
                  "2n · 4C",
                  "2n · 4C",
                  "2n · 4C",
                  "2n · 4C",
                  "n · 2C",
                  "n · 2C",
                  "n · 1C",
                ]
              : [
                  "2n · 4C",
                  "2n · 4C",
                  "2n · 4C",
                  "4n count · 4C",
                  "2n · 2C per nucleus",
                  "2n · 2C per cell",
                ])[k],
            C,
            18,
          )}
      </>
    );
  else if (kind === "damage") {
    const repaired = ["photo", "exc", "mmr", "post", "sos"].includes(id),
      loss = ["pur", "pyr", "exc"].includes(id),
      cut = ["ssb", "dsb"].includes(id),
      bad = repaired ? k !== N - 1 : k >= 1;
    drawing = (
      <>
        {[0, 1].map((j) => (
          <g key={j}>
            {series(11).map((i) => {
              let x = 54 + i * 49,
                y = 107 + j * 121,
                err = bad && i === 5 && (!j || id === "dsb");
              return (
                <g key={i}>
                  {!(err && cut) && bar(x - 23, y, x + 23, y, j ? P : B, 9)}
                  {!(err && loss) && (
                    <>
                      {bar(x, y, x, y + (j ? -37 : 37), err ? O : C, 9)}
                      {dot(x, y + (j ? -39 : 39), err ? 2 : 0, 16)}
                      {txt(
                        x,
                        y + (j ? -33 : 45),
                        err
                          ? id === "deam"
                            ? "U"
                            : id === "oxid"
                              ? "G*"
                              : "?"
                          : (i + j) % 2
                            ? "C"
                            : "G",
                        "#11223a",
                      )}
                    </>
                  )}
                </g>
              );
            })}
          </g>
        ))}
        {bad && (
          <circle
            cx={299}
            cy={133}
            r={53 + u * 7}
            stroke={O}
            strokeDasharray="4 5"
            fill="none"
            strokeWidth={2}
          />
        )}
        {l && txt(300, 293, r.steps[k], bad ? O : C, 23)}
      </>
    );
  } else if (kind === "aberration") {
    const segments = (s: string, y: number) =>
      [...s].map((v, i) => (
        <g key={i}>
          {bar(
            95 + 73 * i,
            y,
            154 + 73 * i,
            y,
            palette["ABCDEXYZ".indexOf(v) % 5],
            31,
          )}
          {txt(124 + 73 * i, y + 7, v, "#0b1023", 20)}
        </g>
      ));
    drawing = (
      <>
        {segments("ABCDE", 78)}
        {id === "loc" && (
          <>
            {segments("XYZ", 122)}
            {segments(k < 1 ? "XYZ" : "XDE", 301)}
          </>
        )}
        {txt(300, 169, "↓ " + r.name, P, 24)}
        {id === "ring" ? (
          <ellipse
            cx={300}
            cy={264}
            rx={80}
            ry={45}
            fill="none"
            stroke={C}
            strokeWidth={21}
          />
        ) : (
          segments(
            k < 1
              ? "ABCDE"
              : (
                  {
                    del: "ABDE",
                    dup: "ABCCDE",
                    inv: "ADCBE",
                    loc: "ABCYZ",
                  } as Record<string, string>
                )[id],
            251,
          )
        )}
      </>
    );
  } else if (kind === "disease" || kind === "cancer") {
    const chromosome = ["turner", "down", "patau", "kline"].includes(id),
      cancer = kind === "cancer";
    drawing = (
      <>
        {[0, 1].map((j) => (
          <g key={j} transform={"translate(" + (146 + 308 * j) + " 152)"}>
            {txt(0, -104, j ? "Changed" : "Reference", j ? O : C, 19)}
            {chromosome ? (
              series(!j ? 2 : id === "turner" ? 1 : 3).map((i) => (
                <g key={i}>
                  {bar(i * 56 - 69, -42, i * 56 - 38, 53, i === 2 ? O : P, 16)}
                  {bar(i * 56 - 38, -42, i * 56 - 69, 53, i === 2 ? O : P, 16)}
                </g>
              ))
            ) : id === "sickle" ? (
              j ? (
                <path
                  d="M-85 -38 Q0 120 85 -38 Q0 43 -85 -38"
                  stroke="#ff9664"
                  fill="#e55466"
                  strokeWidth="9"
                />
              ) : (
                <ellipse
                  rx="72"
                  ry="53"
                  fill="#bb395c"
                  stroke="#fb775e"
                  strokeWidth="24"
                />
              )
            ) : cancer ? (
              series(j ? 4 + Math.floor(11 * f) : 4).map((i) =>
                dot(
                  71 * Math.sin(5 * i),
                  60 * Math.cos(4 * i),
                  j ? 2 : 0,
                  24,
                  i,
                ),
              )
            ) : (
              series(10).map((i) =>
                dot(
                  -94 + i * 21,
                  Math.sin(i * (j ? 1.8 : 0.72)) * 41,
                  j && i >= 4 ? 2 : 0,
                  14,
                  i,
                ),
              )
            )}
            {l &&
              txt(
                0,
                115,
                j ? r.steps[Math.max(1, k)] : r.steps[0],
                j ? O : C,
                15,
              )}
          </g>
        ))}
      </>
    );
  } else if (id === "mito")
    drawing = (
      <>
        <ellipse
          cx="300"
          cy="169"
          rx="257"
          ry="132"
          stroke={O}
          strokeWidth="11"
          fill="#d460451a"
        />
        <path
          d="M78 151 Q127 87 161 161 T246 161 T334 161 T427 161 T513 151"
          stroke={Y}
          strokeWidth="13"
          fill="none"
        />
        {series(7).map((i) =>
          dot(
            112 + i * 60,
            116 + 64 * Math.cos(i) * Math.sin(f * 6.28),
            0,
            9,
            i,
          ),
        )}
        {dot(380, 183, 1, 32)}
        {txt(280, 73, "H⁺ · intermembrane space", C)}
        {txt(300, 246, k === 3 ? "ATP" : "ADP + Pi", Y, 24)}
      </>
    );
  else if (transport)
    drawing = (
      <>
        <circle
          cx="111"
          cy="143"
          r="74"
          fill="#4c3796"
          stroke={P}
          strokeWidth={6}
        />
        {series(5).map((i) => (
          <path
            key={i}
            d={"M230 " + (80 + i * 26) + " q45 45 103 0"}
            fill="none"
            stroke={Y}
            strokeWidth="15"
            strokeLinecap="round"
          />
        ))}
        <path
          d="M470 29 Q565 160 470 304"
          stroke={B}
          strokeWidth="12"
          fill="none"
        />
        {dot(95 + 415 * f, 146 + 40 * Math.sin(f * Math.PI * 4), 0, 21)}
        {l && (
          <>
            {txt(115, 265, "ER cargo")}
            {txt(282, 265, "Golgi")}
            {txt(474, 320, "Surface")}
          </>
        )}
      </>
    );
  else
    drawing = (
      <>
        {r.steps.map((s, i) => {
          const a = (i * Math.PI * 2) / N - Math.PI / 2,
            x = 300 + 174 * Math.cos(a),
            y = 170 + 106 * Math.sin(a);
          return (
            <g key={s} onClick={() => select(s)}>
              {bar(300, 166, x, y, i <= k ? C : "#52638c", 2)}
              {dot(x, y, i % 5, i === k ? 29 : 15)}
              {l && txt(x, y + 43, s, "currentColor", 14)}
            </g>
          );
        })}
        {dot(300, 166, k % 5, 38)}
        {txt(300, 173, String(k + 1), "#081122", 24)}
      </>
    );
  return (
    <>
      <Frame zoom={zoom}>{drawing}</Frame>
      {mem && !extra.includes(id) && (
        <div className="flex">
          <label>
            Outside {id === "osm" ? "water" : "particles"} · {amount}%{" "}
            <input
              aria-label="Outside concentration"
              type="range"
              min="10"
              max="90"
              value={amount}
              onChange={(e) => set(+e.target.value)}
            />
          </label>
          <button className="tag" onClick={() => block(!blocked)}>
            {blocked ? "Open route" : "Block route"}
          </button>
        </div>
      )}
    </>
  );
}
export function Lab(props: Props) {
  const { r, step, compare, both, open, scale, zoom, fraction, labels } = props;
  const div = ["mitosis", "meiosis"].includes(r.id);
  return (
    <div className="lab scroll" key={r.id}>
      {div && (
        <button className="tag" onClick={() => both(!compare)}>
          {compare ? "Single view" : "Compare mitosis & meiosis"}
        </button>
      )}
      {div && compare ? (
        <Frame zoom={zoom}>
          {[0, 1].map((j) => (
            <g
              key={j}
              transform={"translate(" + (150 + j * 300) + " 165) scale(.72)"}
            >
              <Division
                x={0}
                y={0}
                meiosis={!!j}
                step={Math.min(
                  j ? 6 : 5,
                  step === r.steps.length - 1 ? 6 : step,
                )}
                fraction={fraction}
              />
              {txt(0, -153, j ? "Meiosis" : "Mitosis", j ? O : C, 24)}
            </g>
          ))}
        </Frame>
      ) : scale >= 0 ? (
        <General {...props} />
      ) : r.kind === "family" ? (
        <Family {...props} />
      ) : r.kind === "cross" && !extra.includes(r.id) ? (
        <Genetics {...props} />
      ) : r.kind === "code" ? (
        <Code {...props} />
      ) : (
        <General {...props} />
      )}
      {r.kind === "disease" && (
        <small>Illustrative comparison · features and severity vary</small>
      )}
      {scale < 0 && labels && (
        <div className="nodes">
          {r.steps.map((s, i) => (
            <button
              key={i}
              onClick={() => props.go(i)}
              className={i === step ? "active" : ""}
            >
              {s}
            </button>
          ))}
        </div>
      )}
      {["disease", "damage", "signal", "aberration"].includes(r.kind) && (
        <select
          aria-label="Related model"
          value={r.id}
          onChange={(e) => open(e.target.value)}
        >
          {rows
            .filter((x) => x.kind === r.kind)
            .map((x) => (
              <option key={x.id} value={x.id}>
                {x.name}
              </option>
            ))}
        </select>
      )}
    </div>
  );
}
