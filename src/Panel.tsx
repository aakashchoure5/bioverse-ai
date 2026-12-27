import { Backup } from "./Backup";
import { useRef, useState, useEffect } from "react";
import {
  X,
  ChevronRight,
  Mic,
  Volume2,
  Download,
  Bookmark,
  Check,
  BookOpen,
  RotateCcw,
  ArrowRight,
  ChevronLeft,
  Play,
  Square,
  RefreshCw,
} from "lucide-react";
import {
  type Patch,
  type Profile,
  type Speech,
  type Status,
  today,
  weak,
  parse,
} from "./state";
import {
  explain,
  find,
  labs,
  mcq,
  references,
  required,
  rows,
  stepText,
  tr,
  units,
  type Lesson,
} from "./learning";
import { Icon } from "./UI";
import "./panel.css";
type Props = {
  panel: string;
  view: (s: string) => void;
  p: Profile;
  patch: Patch;
  r: Lesson;
  open: (s: string) => void;
  notify: (s: string) => void;
  speech: Speech;
  step: number;
  status: Status;
  check: () => void;
};
const names = [
  "Animal cell explorer",
  "Membrane transport",
  "Diffusion & osmosis",
  "Sodium–potassium pump",
  "Organelle explorer",
  "Protein transport",
  "Mitochondria & ATP",
  "Cell signaling",
  "Cell junctions",
  "Chromosome structure",
  "DNA double helix",
  "Mitosis simulator",
  "Meiosis simulator",
  "Crossing over",
  "Mendelian inheritance",
  "Punnett calculator",
  "Pedigree builder",
  "Genetic disorders",
  "Chromosomal changes",
  "DNA replication",
  "DNA repair",
  "Genetic code game",
  "Cancer & cell cycle",
];
function Settings({ p, patch, status, speech, check }: Props) {
  return (
    <>
      <h3>Learning preferences</h3>
      <label>
        Student name
        <input
          value={p.student}
          placeholder="Your name"
          maxLength={40}
          onChange={(e) => patch({ student: e.target.value })}
        />
      </label>
      {(["theme", "quality"] as const).map((k, i) => (
        <label key={k}>
          {i ? "Graphics" : "Appearance"}
          <select value={p[k]} onChange={(e) => patch({ [k]: e.target.value })}>
            {(i
              ? ["Auto", "Low", "Medium", "High", "2D"]
              : ["Dark", "Light"]
            ).map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
      ))}
      <label>
        Reduce motion
        <input
          type="checkbox"
          checked={p.reduced}
          onChange={() => patch({ reduced: !p.reduced })}
        />
      </label>
      <label>
        Study goal (minutes)
        <input
          type="number"
          min="1"
          max="300"
          value={p.dayGoal}
          onChange={(e) =>
            patch({ dayGoal: Math.min(300, Math.max(1, +e.target.value)) })
          }
        />
      </label>
      <h3>Speech & narration</h3>
      <label>
        Voice
        <select
          value={p.voice}
          onChange={(e) => patch({ voice: e.target.value })}
        >
          <option value="">System language</option>
          {speech.voices.map((v, i) => (
            <option key={i} value={v.name}>
              {v.name} · {v.lang}
            </option>
          ))}
        </select>
      </label>
      {!speech.voices.length && (
        <p>
          System speech unavailable. Lesson text and subtitles are available.
        </p>
      )}
      <label>
        Speech rate · {p.rate}×
        <input
          type="range"
          min=".5"
          max="2"
          step=".1"
          value={p.rate}
          onChange={(e) => patch({ rate: +e.target.value })}
        />
      </label>
      <label>
        Read steps and replies aloud
        <input
          type="checkbox"
          checked={p.continuous}
          onChange={() => patch({ continuous: !p.continuous })}
        />
      </label>
      <h3>BioGuru AI</h3>
      <p>
        {status.live
          ? "Live provider connected. Questions, recent conversation and study context go to the configured service."
          : "Live AI is off. The local guide searches lessons and accepts commands such as “Golgi dikhao”, “slow”, “play”, “exam” and “quiz”."}
      </p>
      {status.live && (
        <>
          <label>
            Study access code
            <input
              type="password"
              placeholder="For this session only"
              defaultValue={sessionStorage.studyCode}
              onChange={(e) => (sessionStorage.studyCode = e.target.value)}
            />
          </label>
          <p>
            Requests today {status.used} / {status.daily} · Monthly reserved
            cost ${status.cost} / ${status.budget}
          </p>
          {Number(status.cost) >= Number(status.budget) * 0.8 && (
            <p>Over 80% of the spending limit is reserved.</p>
          )}
          <button onClick={check}>
            <RefreshCw /> Update usage
          </button>
        </>
      )}
      <p>
        Progress stays in this browser. Export it before clearing site data.
        Browser speech services may send audio to their provider.
      </p>
      <p>
        All structures, sizes and timing are schematic. Medical topics are for
        education only.
      </p>
    </>
  );
}
function Progress({ p, patch, open, notify, status }: Props) {
  const file = useRef<HTMLInputElement>(null);
  const weakIds = weak(p),
    recent = p.results
      .filter((x) => x.ok && Date.now() - x.at > 86400000)
      .map((x) => x.id);
  const recommended = weakIds.length
    ? required(find(weakIds[0]))
    : rows.find((x) => !p.done.includes(x.id) && x.id !== p.current) ||
      find(p.current);
  const list = (title: string, ids: string[]) => (
    <>
      <h3>{title}</h3>
      {ids.length ? (
        <div className="flex">
          {ids.map((id) => (
            <button className="tag" onClick={() => open(id)} key={id}>
              {find(id).name}
            </button>
          ))}
        </div>
      ) : (
        <small>None yet</small>
      )}
    </>
  );
  function download() {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob([JSON.stringify(p)], { type: "application/json" }),
    );
    link.download = "BioVerse-progress.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 5000);
  }
  return (
    <>
      <h2>Welcome back{p.student ? ", " + p.student.split(" ")[0] : ""}.</h2>
      <small>M.Sc. Zoology · Semester 1 · CC-12 · Paper II</small>
      <div className="metrics">
        {[
          [
            Math.round((p.done.length / rows.length) * 100) + "%",
            "Course completed",
          ],
          [rows.length - p.done.length, "Remaining"],
          [
            p.results.length
              ? Math.round(
                  (p.results.filter((x) => x.ok).length / p.results.length) *
                    100,
                ) + "%"
              : "—",
            "Quiz accuracy",
          ],
          [
            Math.round(p.minutes[today()] || 0) + " / " + p.dayGoal,
            "Minutes today",
          ],
        ].map(([n, text]) => (
          <div key={text}>
            <strong>{n}</strong>
            <small>{text}</small>
          </div>
        ))}
      </div>
      <button className="primary" onClick={() => open(p.current)}>
        <Play />
        Continue · Unit {find(p.current).unit} · {find(p.current).name}
      </button>
      {status.cloud && <Backup p={p} patch={patch} />}
      <h3>Recommended next</h3>
      <button className="tag" onClick={() => open(recommended.id)}>
        {recommended.name}
        <ChevronRight />
      </button>
      <h3>Unit progress</h3>
      {units.map((u, i) => {
        const sub = rows.filter((x) => x.unit === i + 1),
          done = sub.filter((x) => p.done.includes(x.id));
        return (
          <details key={u.name}>
            <summary>
              {i + 1}. {u.name} · {done.length}/{sub.length}
            </summary>
            <progress max={sub.length} value={done.length} />
            <div className="flex">
              {sub.map((x) => (
                <button key={x.id} className="tag" onClick={() => open(x.id)}>
                  {p.done.includes(x.id) && <Check />}
                  {x.name}
                </button>
              ))}
            </div>
          </details>
        );
      })}
      {list("Needs practice", weakIds)}
      {list(
        "Revision due after 24 hours",
        [...new Set(recent)].filter(
          (id) =>
            !p.results.some(
              (t) => t.id === id && Date.now() - t.at <= 86400000,
            ),
        ),
      )}
      {list("Bookmarks", p.saved)}
      {list("Recently explored", p.recent)}
      {list("Completed lessons", p.done)}
      <details>
        <summary>BioGuru history · {p.history.length}</summary>
        {p.history
          .slice()
          .reverse()
          .map((m, i) => (
            <div key={i}>
              <b>{m.q}</b>
              <p>{m.a}</p>
            </div>
          ))}
      </details>
      <div className="flex">
        <button className="tag" onClick={download}>
          <Download />
          Export progress
        </button>
        <button className="tag" onClick={() => file.current?.click()}>
          Import progress
        </button>
        <input
          hidden
          ref={file}
          type="file"
          accept=".json"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (f)
              try {
                const next = parse(await f.text());
                if (
                  confirm("Replace this browser’s progress with the import?")
                ) {
                  patch(next);
                  location.hash = "";
                  setTimeout(() => location.reload(), 150);
                }
              } catch {
                notify("Invalid progress file");
              }
          }}
        />
      </div>
    </>
  );
}
function Quiz({ p, patch, r, view }: Props & { r: Lesson }) {
  const [test, start] = useState([r, r]),
    [index, next] = useState(0),
    [picked, pick] = useState(-1),
    [score, count] = useState(0),
    [scope, set] = useState("Lesson");
  const t = test[index],
    q = mcq(t || r, p.language, index);
  function restart(s: string) {
    const pool = rows.filter(
      (x) => s === "All units" || x.unit === Number(s.slice(-1)),
    );
    const shuffled = pool
      .map((x) => ({ x, order: Math.random() }))
      .sort((a, b) => a.order - b.order)
      .map((a) => a.x);
    start(
      s === "Lesson" ? [r, r] : shuffled.slice(0, s === "All units" ? 25 : 10),
    );
    set(s);
    pick(-1);
    count(0);
    next(0);
  }
  function answer(i: number) {
    if (picked !== -1) return;
    pick(i);
    const ok = i === q.correct;
    if (ok) count(score + 1);
    patch((d) => ({
      results: [...d.results, { id: t.id, ok, at: Date.now() }].slice(-2000),
      done:
        scope === "Lesson" && index === 1 && score === 1 && ok
          ? [...new Set([...d.done, t.id])]
          : d.done,
    }));
  }
  return (
    <>
      <label>
        Practice test
        <select
          aria-label="Test scope"
          value={scope}
          onChange={(e) => restart(e.target.value)}
        >
          {[
            "Lesson",
            ...units.map((_, i) => "Unit " + (i + 1)),
            "All units",
          ].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </label>
      {t ? (
        <>
          <small>
            Question {index + 1} of {test.length} · Score {score}
          </small>
          <progress max={test.length} value={index + 1} />
          <h3>{q.prompt}</h3>
          {q.options.map((s, i) => (
            <button
              key={i}
              disabled={picked !== -1}
              className={
                "option " +
                (picked < 0
                  ? ""
                  : q.correct === i
                    ? "right"
                    : i === picked
                      ? "wrong"
                      : "")
              }
              onClick={() => answer(i)}
            >
              <b>{"ABCD"[i]}</b>
              {s}
            </button>
          ))}
          {picked !== -1 && (
            <>
              <h3>
                {picked === q.correct ? "Correct" : "Review this concept"} ·{" "}
                {t.name}
              </h3>
              <p>{explain(t, p.language)}</p>
              <button
                className="primary"
                onClick={() => {
                  next(index + 1);
                  pick(-1);
                }}
              >
                {index + 1 === test.length ? "View result" : "Next question"}
                <ArrowRight />
              </button>
            </>
          )}
        </>
      ) : (
        <>
          <h2>
            {score} / {test.length} correct
          </h2>
          <p>
            {scope === "Lesson"
              ? score === 2
                ? "Lesson complete. Your progress is saved."
                : "Answer both questions correctly to complete the lesson."
              : "See My Progress for topics to revisit."}
          </p>
          <div className="flex">
            <button className="tag" onClick={() => restart(scope)}>
              <RotateCcw />
              Try again
            </button>
            <button className="primary" onClick={() => view("My Progress")}>
              My Progress
            </button>
          </div>
        </>
      )}
    </>
  );
}
function Recall({ panel, p, r, speech, patch, view }: Props) {
  const [answer, set] = useState(""),
    [checked, check] = useState(false),
    [i, index] = useState(0);
  const l = p.language,
    flash = panel === "Quick revision";
  const question =
    panel === "Teach back"
      ? tr(
          l,
          r.name + " ko apne shabdon mein samjhao.",
          r.name + " अपने शब्दों में समझाओ।",
          "Explain " + r.name + " to a classmate.",
        )
      : tr(
          l,
          r.steps[i] + " ke baad kya hota hai?",
          r.steps[i] + " के बाद क्या होता है?",
          "What follows " + r.steps[i] + "?",
        );
  const keys = (panel === "Teach back" ? r.steps : [r.steps[i + 1]])
    .flatMap((s) => s.split(/[^\p{L}\d⁺]+/u))
    .filter((w) => w.length > 2);
  const missing = keys.filter(
    (w) => !answer.toLowerCase().includes(w.toLowerCase()),
  );
  return (
    <>
      <small>{r.name}</small>
      <h2>{question}</h2>
      <button
        onClick={() =>
          speech.speaking ? speech.stop() : speech.speak(question)
        }
      >
        {speech.speaking ? <Square /> : <Volume2 />}{" "}
        {speech.speaking ? "Stop" : "Read aloud"}
      </button>
      {!flash && (
        <>
          <textarea
            rows={5}
            placeholder="Explain in your own words…"
            value={answer}
            onChange={(e) => {
              set(e.target.value);
              check(false);
            }}
          />
          <button onClick={() => speech.mic((s) => set(answer + " " + s))}>
            <Mic />
            {speech.listening ? "Listening…" : "Speak answer"}
          </button>
        </>
      )}
      <button className="primary" onClick={() => check(true)}>
        {flash ? "Flip card" : "Check key terms"}
      </button>
      {checked && (
        <>
          {!flash && (
            <p>
              Keyword check only ·{" "}
              {missing.length
                ? "Review " + missing.join(", ")
                : "Key terms found. Compare your reasoning with the answer."}
            </p>
          )}
          <h3>{r.steps[i + 1]}</h3>
          <p>{stepText(r, l, i)}</p>
          <p>{explain(r, l)}</p>
          <div className="flex">
            <button
              className="tag"
              onClick={() => {
                index((i + 1) % (r.steps.length - 1));
                check(false);
                set("");
              }}
            >
              Next card
            </button>
            <button className="tag" onClick={() => view("Quiz")}>
              Take quiz
            </button>
          </div>
        </>
      )}
    </>
  );
}
function Notes({ r, p, view, open, panel, notify }: Props) {
  const [marks, set] = useState(panel === "Exam Prep" ? 10 : 15),
    [l, lang] = useState(panel === "Exam Prep" ? 1 : p.language);
  const [busy, wait] = useState(false);
  const [idx, change] = useState(rows.indexOf(r)),
    t = rows[idx],
    prev = required(t),
    next = rows[(idx + 1) % rows.length];
  const text = (a: string, b: string, c: string) => tr(l, a, b, c);
  const title = text(
    "Kaise kaam karta hai?",
    "यह कैसे काम करता है?",
    "How does it work?",
  );
  const prompts = [
    text(
      t.name + " ko define karo.",
      t.name + " को परिभाषित कीजिए।",
      "Define " + t.name + ".",
    ),
    text(
      "Diagram banakar stages samjhao.",
      "चित्र बनाकर सभी चरण समझाइए।",
      "Draw and explain the stages.",
    ),
    text(
      "Pehle aur aakhiri stage mein kya antar hai?",
      "पहले और अंतिम चरण में क्या अंतर है?",
      "Compare the initial and final stages.",
    ),
  ];
  const intro =
    t.id === "cell"
      ? text(
          "Cell jeevan ki mool sanrachnatmak aur functional unit hai. Animal cell mein membrane aur alag kaam wale organelles hote hain.",
          "कोशिका जीवन की मूल संरचनात्मक और क्रियात्मक इकाई है। Animal cell में plasma membrane और अलग कार्य करने वाले organelles होते हैं।",
          "The cell is the basic structural and functional unit of life. Animal cells have a plasma membrane and specialised compartments.",
        )
      : explain(t, l);
  const steps = t.steps
    .map((s, i) => stepText(t, l, i))
    .filter((s) => s !== intro && !(t.id === "cell" && s === explain(t, l)));
  const blocks = [
    intro,
    ...(marks >= 5 ? [t.steps.join(" → ")] : []),
    ...(marks >= 10 ? [title, ...steps.map((s, i) => i + 1 + ". " + s)] : []),
    ...(marks === 15
      ? [
          text("Sambandh", "संबंध", "Connection") + " · " + prev.name,
          explain(prev, l),
          ...prompts,
        ]
      : []),
  ];
  async function pdf() {
    wait(true);
    try {
      await document.fonts.load('32px "Noto Sans Devanagari"', "कोशिका");
      const { jsPDF } = await import("jspdf"),
        doc = new jsPDF(),
        el = document.createElement("canvas");
      el.width = 1400;
      el.height = 1980;
      const g = el.getContext("2d")!;
      let y = 0;
      function page() {
        g.fillStyle = "white";
        g.fillRect(0, 0, 1400, 1980);
        g.fillStyle = "#007973";
        g.font = "bold 26px sans-serif";
        g.fillText(
          "BIOVERSE AI     /     CC-12     /     UNIT " +
            t.unit +
            "     /     " +
            marks +
            " MARKS     /     PRACTICE",
          96,
          100,
        );
        g.fillStyle = "#101c33";
        y = 188;
      }
      function commit() {
        doc.addImage(el.toDataURL("image/jpeg", 0.94), "JPEG", 0, 0, 210, 297);
      }
      page();
      for (const [j, s] of [
        t.name,
        ...blocks,
        ...references(t).map((a) => a[0]),
      ].entries()) {
        let line = "";
        const apply = () =>
          (g.font =
            (j === 0 ? "bold 44px" : "32px") +
            ' "Inter Variable", "Noto Sans Devanagari",sans-serif');
        apply();
        const flush = () => {
          if (y > 1860) {
            commit();
            doc.addPage();
            page();
            apply();
          }
          g.fillText(line, 96, y);
          y += 56;
          line = "";
        };
        for (const word of s.split(" ")) {
          if (g.measureText(line + word).width > 1190) flush();
          line += word + " ";
        }
        flush();
        y += 20;
      }
      commit();
      doc.save(t.id + "-" + marks + "-marks.pdf");
    } catch {
      notify("PDF unavailable. Try the browser print command.");
    } finally {
      wait(false);
    }
  }
  return (
    <>
      <label>
        Choose topic
        <select value={idx} onChange={(e) => change(+e.target.value)}>
          {rows.map((x, i) => (
            <option value={i} key={x.id}>
              {x.unit} · {x.name}
            </option>
          ))}
        </select>
      </label>
      <div className="flex">
        {[2, 5, 10, 15].map((k) => (
          <button
            className={"tag " + (marks === k ? "on" : "")}
            onClick={() => set(k)}
            key={k}
          >
            {k} marks
          </button>
        ))}
        <select value={l} onChange={(e) => lang(+e.target.value)}>
          {["Hinglish", "हिन्दी", "English"].map((s, i) => (
            <option key={s} value={i}>
              {s}
            </option>
          ))}
        </select>
        <button className="tag" onClick={pdf} disabled={busy}>
          <Download />
          {busy ? "Formatting…" : "Download PDF"}
        </button>
      </div>
      <small>
        Practice formats · Check your university’s current exam pattern.
      </small>
      <h2>{t.name}</h2>
      <p>{intro}</p>
      {marks >= 5 && (
        <div className="flex">
          {t.steps.map((s, i) => (
            <div key={s} className="tag">
              {i > 0 && <ChevronRight />}
              {s}
            </div>
          ))}
        </div>
      )}
      {marks >= 10 && (
        <>
          <h3>{title}</h3>
          <ol>
            {steps.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ol>
        </>
      )}
      {marks === 15 && (
        <>
          <h3>
            {text("Sambandh", "संबंध", "Connection")} · {prev.name}
          </h3>
          <p>{explain(prev, l)}</p>
          <table>
            <tbody>
              <tr>
                <th>Initial</th>
                <th>Outcome</th>
              </tr>
              <tr>
                <td>{t.steps[0]}</td>
                <td>{t.steps.at(-1)}</td>
              </tr>
            </tbody>
          </table>
        </>
      )}
      <details>
        <summary>Drawing guide & practice questions</summary>
        <p>
          {text("Pehle left par ", "पहले बाईं ओर ", "On the left, draw ")}
          {t.steps[0]} → {t.steps.slice(1).join(" → ")}.{" "}
          {text(
            "Har arrow par badlaav likho.",
            "हर तीर पर बदलाव का नाम लिखो।",
            "Annotate each arrow with the change.",
          )}
        </p>
        {prompts.map((s) => (
          <p key={s}>{s}</p>
        ))}
      </details>
      <h3>Reading</h3>
      {references(t).map(([s, url]) => (
        <a key={s} href={url} target="_blank" rel="noreferrer">
          {s} ↗
        </a>
      ))}
      <div className="flex">
        <button className="primary" onClick={() => open(t.id)}>
          Explore lesson
        </button>
        {t.id === r.id &&
          ["Quiz", "Viva", "Teach back", "Quick revision"].map((s) => (
            <button className="tag" key={s} onClick={() => view(s)}>
              {s}
            </button>
          ))}
        <button className="tag" onClick={() => open(next.id)}>
          Next topic
          <ArrowRight />
        </button>
      </div>
    </>
  );
}
export function Panel(props: Props) {
  const { panel, open, view } = props;
  const modal = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    modal.current?.showModal();
  }, []);
  return (
    <dialog
      ref={modal}
      aria-label={panel}
      onCancel={() => view("")}
      onClick={(e) => {
        if (e.target === modal.current) view("");
      }}
    >
      <article>
        <div className="row panelTitle">
          <h2>{panel}</h2>
          <span />
          <Icon name="Close" click={() => view("")}>
            <X />
          </Icon>
        </div>
        {panel === "Virtual Lab" ? (
          <>
            <p>
              Pick a model or experiment. Use the timeline to inspect each
              stage.
            </p>
            <div className="labs">
              {labs.map((id, i) => (
                <button key={id} onClick={() => open(id)}>
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  {names[i]}
                  <ChevronRight />
                </button>
              ))}
            </div>
          </>
        ) : panel === "Settings" ? (
          <Settings {...props} />
        ) : panel === "My Progress" ? (
          <Progress {...props} />
        ) : panel === "Quiz" ? (
          <Quiz {...props} />
        ) : ["Viva", "Teach back", "Quick revision"].includes(panel) ? (
          <Recall {...props} />
        ) : (
          <Notes {...props} />
        )}
      </article>
    </dialog>
  );
}
