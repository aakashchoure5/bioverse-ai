import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  BookOpen,
  ChevronDown,
  ChevronRight,
  Search,
  PanelLeftClose,
  Box,
  CircleCheck,
  Check,
  ArrowUpRight,
  Send,
  History,
  Mic,
  Volume2,
  Copy,
  AudioLines,
  Square,
  RotateCcw,
  PanelRightClose,
  ArrowLeft,
  ClipboardCheck,
  BrainCircuit,
  MessageCircleQuestion,
  Focus,
  Play,
  LoaderCircle,
} from "lucide-react";
import {
  rows,
  units,
  find,
  explain,
  tr,
  required,
  type Lesson,
} from "./learning";
import {
  weak,
  type Action,
  type Patch,
  type Profile,
  type Speech,
  type Status,
} from "./state";
export function Icon({
  name,
  click,
  children,
  active = false,
  disabled = false,
}: {
  name: string;
  click: () => void;
  children: ReactNode;
  active?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={name}
      className={"icon " + (active ? "on" : "")}
      title={name}
      disabled={disabled}
      onClick={click}
    >
      {children}
    </button>
  );
}
export function Sidebar({
  p,
  open,
  close,
}: {
  p: Profile;
  open: (id: string) => void;
  close: () => void;
}) {
  const [search, set] = useState(""),
    r = find(p.current),
    [unit, choose] = useState(r.unit),
    [group, setGroup] = useState("");
  useEffect(() => {
    choose(r.unit);
    setGroup(r.group);
    set("");
  }, [r.id]);
  function item(t: Lesson) {
    return (
      <button
        key={t.id}
        className={
          "lesson " +
          (t.id === r.id ? "selected " : "") +
          (t.id === "cell" ? "intro" : "")
        }
        onClick={() => open(t.id)}
      >
        {t.id === "cell" ? (
          <Box />
        ) : p.done.includes(t.id) ? (
          <CircleCheck className="aqua" />
        ) : (
          <i className="circle" />
        )}
        {t.name}
      </button>
    );
  }
  const matching = rows
    .filter((t) =>
      [t.name, t.group, ...t.steps, t.hi, t.id]
        .join(" ")
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
    )
    .sort(
      (a, b) =>
        Number(b.name.toLowerCase().includes(search.toLowerCase())) -
        Number(a.name.toLowerCase().includes(search.toLowerCase())),
    );
  const pct = Math.floor((p.done.length / rows.length) * 100);
  return (
    <aside className="sidebar">
      <div className="row sb title">
        <BookOpen className="aqua" />
        Syllabus
        <span />
        <Icon name="Collapse syllabus" click={close}>
          <PanelLeftClose />
        </Icon>
      </div>
      <div className="search row">
        <Search />
        <input
          placeholder="Search topics..."
          value={search}
          onChange={(e) => set(e.target.value)}
        />
        {search && <button onClick={() => set("")}>Clear</button>}
      </div>
      <div className="syllabus scroll">
        {search ? (
          <>
            <small>{matching.length} topics</small>
            {matching.map(item)}
          </>
        ) : (
          units.map((u, i) => (
            <section className={unit === i + 1 ? "expanded" : ""} key={u.name}>
              <button
                className="unit"
                aria-expanded={unit === i + 1}
                onClick={() => choose(unit === i + 1 ? 0 : i + 1)}
              >
                <div>
                  <small>UNIT {i + 1}</small>
                  <strong>{u.name}</strong>
                </div>
                {unit === i + 1 ? <ChevronDown /> : <ChevronRight />}
              </button>
              {unit === i + 1 &&
                [
                  ...new Set(
                    rows.filter((t) => t.unit === i + 1).map((t) => t.group),
                  ),
                ].map((g) =>
                  g === "Living cell" ? (
                    item(rows[0])
                  ) : (
                    <div key={g}>
                      <button
                        className={"group " + (r.group === g ? "aqua" : "")}
                        onClick={() => setGroup(group === g ? "" : g)}
                      >
                        <i className="circle" />
                        {g}
                        {group === g ? <ChevronDown /> : <ChevronRight />}
                      </button>
                      {group === g && (
                        <div className="indented">
                          {rows.filter((t) => t.group === g).map(item)}
                        </div>
                      )}
                    </div>
                  ),
                )}
            </section>
          ))
        )}
      </div>
      <div className="progress">
        <div className="row">
          Course progress
          <span />
          {pct}%
        </div>
        <progress max={128} value={p.done.length} />
        <div>
          {p.done.length} of {rows.length} topics completed
        </div>
      </div>
    </aside>
  );
}
export function Orb() {
  return (
    <div className="orb">
      <AudioLines />
    </div>
  );
}
export function markedText(str: string) {
  return str
    .split(
      /(animal cell|organelles|ATP synthase|ATP|membrane|DNA|Golgi|Na⁺|K⁺|Nucleus|Cytoplasm|ribosome)/gi,
    )
    .map((s, i) => (i % 2 ? <strong key={i}>{s}</strong> : s));
}
const local = (q: string, r: Lesson): Action => {
  let s = q.toLowerCase();
  const target =
    rows
      .filter((x) => s.includes(x.name.toLowerCase()))
      .sort((a, b) => b.name.length - a.name.length)[0]?.id ||
    Object.entries({
      golgi: "golgi",
      गोल्जी: "golgi",
      mito: "mito",
      माइटो: "mito",
      nucleu: "nuc",
      नाभिक: "nuc",
      lysos: "lyso",
      "rough er": "rough",
      "smooth er": "smooth",
      ribos: "ribo",
      membrane: "mem",
      replication: "rep",
      प्रतिकृति: "rep",
      dna: "dna",
      डीएनए: "dna",
      osmosis: "osm",
      pump: "pump",
      mitosis: "mitosis",
      meiosis: "meiosis",
      chromosome: "chrom",
      punnett: "pun",
      signaling: "signal",
    }).find(([w]) => s.includes(w))?.[1];
  if (/quiz|test|mcq/.test(s)) return { type: "quiz", target };
  if (/exam|notes|उत्तर/.test(s)) return { type: "exam", target };
  if (/slow|धीम/.test(s)) return { type: "speed", value: 0.5 };
  if (/replay|repeat|दोबारा/.test(s)) return { type: "replay" };
  if (/pause|stop|रोक/.test(s)) return { type: "pause" };
  if (/rotate|घुमा/.test(s)) return { type: "rotate" };
  if (/zoom|बड़ा/.test(s)) return { type: "zoom", value: 1.5 };
  if (/compare|comparison|तुलना/.test(s)) return { type: "compare", target };
  if (/label/.test(s)) return { type: "labels" };
  if (/working|play|start|चलाओ/.test(s)) return { type: "play", target };
  if (target) return { type: "open", target };
  return { type: "guide", target: r.id };
};
export function Tutor({
  p,
  patch,
  close,
  act,
  speech,
  step,
  caption,
  pause,
  status,
  notify,
  selection,
  mode,
}: {
  p: Profile;
  patch: Patch;
  close: () => void;
  act: (a: Action) => void;
  speech: Speech;
  step: number;
  caption: string;
  pause: () => void;
  status: Status;
  notify: (s: string) => void;
  selection: string;
  mode: number;
}) {
  const [past, history] = useState(false),
    [q, set] = useState(""),
    [busy, working] = useState(false),
    [answer, stream] = useState(""),
    [thread, setThread] = useState(false);
  const r = find(p.current),
    l = p.language,
    ref = useRef<HTMLDivElement>(null),
    intro = r.id === "cell" && !step;
  useEffect(() => {
    setThread(false);
    stream("");
    if (ref.current) ref.current.scrollTop = 0;
  }, [r.id, l, step]);
  useEffect(() => {
    if ((thread || answer) && ref.current)
      ref.current.scrollTop = ref.current.scrollHeight;
  }, [p.history, answer, thread]);
  const lang = (a: string, b: string, c: string) => tr(l, a, b, c);
  const name = p.student?.split(" ")[0] || "";
  const welcome =
    lang("Namaste", "नमस्ते", "Welcome") + (name ? ", " + name : "") + "!";
  const prompts = intro
    ? ([
        [
          Focus,
          lang(
            "Nucleus kya karta hai?",
            "Nucleus क्या करता है?",
            "What does the nucleus do?",
          ),
        ],
        [
          BrainCircuit,
          lang(
            "Mitochondria dikhao",
            "Mitochondria दिखाओ",
            "Show me mitochondria",
          ),
        ],
        [
          ClipboardCheck,
          lang("Mera quiz lo", "मेरा quiz लो", "Quiz me on the cell"),
        ],
      ] as const)
    : ([
        [
          Play,
          lang(
            "Iska working dikhao",
            "इसका working दिखाओ",
            "Play this mechanism",
          ),
        ],
        [
          MessageCircleQuestion,
          lang("Exam answer dikhao", "Exam उत्तर दिखाओ", "Show exam notes"),
        ],
        [
          ClipboardCheck,
          lang("Quiz shuru karo", "Quiz शुरू करो", "Start a quiz"),
        ],
      ] as const);
  async function send(input: string) {
    if (!input.trim() || busy) return;
    const question = input.trim();
    set("");
    pause();
    speech.stop();
    working(true);
    stream("");
    history(false);
    let a = "",
      live = false,
      action: Action | undefined;
    try {
      if (status.live) {
        const res = await fetch("/api/ask", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Study-Code": sessionStorage.studyCode || "",
          },
          body: JSON.stringify({
            question,
            id: r.id,
            step,
            selection,
            mode,
            language: l,
            history: p.history.slice(-4),
            weak: weak(p),
            done: p.done,
            results: p.results.slice(-8),
          }),
        });
        if (!res.ok)
          throw Error(
            (await res.json()).message || "Live professor unavailable",
          );
        const reader = res
          .body!.pipeThrough(new TextDecoderStream())
          .getReader();
        let buffer = "";
        while (true) {
          const out = await reader.read();
          if (out.done) break;
          buffer += out.value;
          let chunks = buffer.split("\n");
          buffer = chunks.pop() || "";
          for (const chunk of chunks.filter(Boolean)) {
            const obj = JSON.parse(chunk);
            if (obj.error) throw Error("Live professor unavailable");
            if (obj.delta) {
              a += obj.delta;
              stream(a);
            }
            if (obj.action) action = obj.action;
          }
        }
        live = true;
      } else {
        action = local(question, r);
        const t = action.target ? find(action.target) : r;
        a = explain(t, l);
        if (action.type === "guide") {
          a =
            lang(
              "Live AI abhi off hai. Is step ka lesson dekho.",
              "Live AI अभी बंद है। इस step का पाठ देखो।",
              "Live AI is off. Here is the current lesson step.",
            ) +
            "\n" +
            caption +
            "\n" +
            lang("Pehle padho", "पहले पढ़ो", "Review") +
            " — " +
            required(r).name;
        }
      }
      if (action) act(action);
      const message = {
        q: question,
        a,
        id: action?.target || r.id,
        step,
        live,
      };
      patch((d) => ({ history: [...d.history, message].slice(-80) }));
      setThread(true);
      if (p.continuous && action?.type !== "play") speech.speak(a);
    } catch (e) {
      notify((e as Error).message);
    } finally {
      working(false);
      stream("");
    }
  }
  function tools(text: string) {
    return (
      <div className="row voiceTools">
        <button
          onClick={() => (speech.speaking ? speech.stop() : speech.speak(text))}
        >
          {speech.speaking ? <Square /> : <Volume2 />}
          {speech.speaking ? "Stop" : "Listen"}
        </button>
        <Icon name="Repeat explanation" click={() => speech.speak(text)}>
          <RotateCcw />
        </Icon>
        <Icon
          name="Copy explanation"
          click={() =>
            navigator.clipboard
              ?.writeText(text)
              .then(() => notify("Copied to clipboard"))
              .catch(() => notify("Clipboard unavailable"))
          }
        >
          <Copy />
        </Icon>
      </div>
    );
  }
  return (
    <aside className="tutor">
      <div className="row title">
        <Orb />
        <div>
          BioGuru <em>AI</em>
          <small>
            <i />
            {status.live ? "Live professor" : "Guided mode"}
          </small>
        </div>
        <span />
        <Icon name="Conversation history" click={() => history(!past)}>
          {past ? <ArrowLeft /> : <History />}
        </Icon>
        <Icon name="Close BioGuru" click={close}>
          <PanelRightClose />
        </Icon>
      </div>
      <div ref={ref} className="messages scroll">
        {past ? (
          <>
            <h3>Conversation history</h3>
            {!p.history.length && (
              <p>Your questions and lesson references will appear here.</p>
            )}
            {p.history
              .slice()
              .reverse()
              .map((m, i) => (
                <button
                  key={i}
                  className="history"
                  onClick={() => {
                    act({ type: "open", target: m.id });
                    history(false);
                    setTimeout(() => setThread(true), 50);
                  }}
                >
                  <small>
                    {find(m.id).name} · {m.live ? "Live AI" : "Guide"}
                  </small>
                  {m.q}
                  <p>{m.a}</p>
                </button>
              ))}
          </>
        ) : (
          <>
            <div className="explanation">
              <h3>
                {intro ? (
                  <>
                    {welcome} <span>👋</span>
                  </>
                ) : (
                  r.name
                )}
              </h3>
              {(intro
                ? caption.split(/(?<=हैं।|hain\.|surroundings\.) /)
                : [caption]
              ).map((s, i) => (
                <p key={i}>{markedText(s)}</p>
              ))}
              {selection && <div className="selectedName">{selection}</div>}
              {tools(caption)}
            </div>
            {thread &&
              p.history
                .slice(-6)
                .filter((m) => m.id === r.id)
                .map((m, i) => (
                  <div key={i} className="chat">
                    <div>{m.q}</div>
                    <small>{m.live ? "BioGuru AI" : "Lesson guide"}</small>
                    <p>{m.a}</p>
                    {tools(m.a)}
                  </div>
                ))}
            {busy ? (
              <p>{answer || <LoaderCircle className="spin" />}</p>
            ) : (
              <div className="prompts">
                <small>{status.live ? "Ask BioGuru" : "Try asking"}</small>
                {prompts.map(([I, s]) => (
                  <button key={s} onClick={() => send(s)}>
                    <I />
                    {s}
                    <ArrowUpRight />
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
      <div className="compose">
        {!status.live && (
          <div className="offline">Live AI off · Lesson commands available</div>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(q);
          }}
        >
          <textarea
            value={q}
            maxLength={1400}
            placeholder={
              speech.listening ? "Listening…" : "Ask BioGuru anything..."
            }
            onChange={(e) => set(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send(q);
              }
            }}
          />
          <div className="row">
            <Icon
              name="Voice input"
              click={() => speech.mic(set)}
              active={speech.listening}
            >
              <Mic />
            </Icon>
            <span />
            <button className="send" disabled={busy} aria-label="Send question">
              <Send />
            </button>
          </div>
        </form>
      </div>
    </aside>
  );
}
