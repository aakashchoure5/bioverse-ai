import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BookOpen,
  FlaskConical,
  GraduationCap,
  ChartNoAxesColumn,
  Languages,
  Settings,
  PanelLeftOpen,
  MousePointer2,
  ChevronDown,
  Bookmark,
  Maximize,
  Minimize,
  RotateCcw,
  Tags,
  Plus,
  Minus,
  Layers,
  Box,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Repeat1,
  Mouse,
  Move3d,
  X,
  Menu,
  Check,
  NotebookText,
  Scan,
  Orbit,
  PanelRightOpen,
  ChevronRight,
  AudioLines,
} from "lucide-react";
import {
  explain,
  find,
  languages,
  modes,
  rows,
  stepText,
  tour,
  units,
  required,
  scaleNames,
  scales,
  sizes,
  tr,
} from "./learning";
import { useProfile, useSpeech, type Action, type Status } from "./state";
import { Icon, Orb, Sidebar, Tutor } from "./UI";
import { Lab } from "./Lab";
import { Panel } from "./Panel";
import "@fontsource-variable/inter";
import "@fontsource/noto-sans-devanagari/devanagari-400.css";
import "@fontsource/noto-sans-devanagari/devanagari-700.css";
import "./style.css";
import "./scene.css";
const Scene = lazy(() => import("./Scene"));
const nav = [
  ["Learn", BookOpen],
  ["Virtual Lab", FlaskConical],
  ["Exam Prep", GraduationCap],
  ["My Progress", ChartNoAxesColumn],
] as const;
function App() {
  const [p, patch] = useProfile(),
    r = find(p.current),
    l = p.language,
    id = r.id;
  const [left, showLeft] = useState(innerWidth >= 1060),
    [right, showRight] = useState(innerWidth >= 880);
  const [panel, view] = useState(""),
    [mode, setMode] = useState(0),
    [pop, menu] = useState(""),
    [message, notify] = useState(""),
    [status, server] = useState<Status>({ live: false });
  const [pos, seek] = useState(0),
    [playing, play] = useState(false),
    [rate, speed] = useState(1),
    [voice, narrate] = useState(false),
    [zoom, magnify] = useState(1),
    [turn, rotate] = useState(0),
    [reset, center] = useState(0),
    [labels, label] = useState(true);
  const [hidden, hide] = useState<string[]>([]),
    [simple, simplify] = useState(false),
    [slice, cut] = useState(false),
    [explode, spread] = useState(false),
    [transparent, clear] = useState(true),
    [isolate, solo] = useState(false),
    [full, fill] = useState(false);
  const [scale, setScale] = useState(-1),
    [selection, select] = useState(""),
    [diagram, flat] = useState(false),
    [compare, both] = useState(false),
    [showCC, subs] = useState(false);
  const speech = useSpeech(p, notify),
    n = r.steps.length,
    step = Math.min(n - 1, Math.floor(pos)),
    fraction = pos - step;
  const mobile = () => innerWidth < 880;
  const focus =
    scale === 3
      ? ""
      : scale === 4
        ? "nuc"
        : id === "cell"
          ? tour[step]
          : id === "rep" && step === 1
            ? "nuc"
            : [
                  "mem",
                  "mito",
                  "nuc",
                  "skel",
                  "rough",
                  "smooth",
                  "ribo",
                  "golgi",
                  "lyso",
                  "er",
                ].includes(id)
              ? id === "er"
                ? "rough"
                : id
              : "";
  const stage =
    scale >= 0
      ? scales[scale]
      : id === "rep" && step < 3
        ? step === 2
          ? "dna"
          : "cell"
        : id === "pump"
          ? "pump"
          : id === "chrom"
            ? "chrom"
            : r.kind === "dna"
              ? "dna"
              : id === "cell" || focus
                ? "cell"
                : "";
  const working =
    (playing || pos > 0) &&
    id !== "cell" &&
    id !== "rep" &&
    scale === -1 &&
    stage === "cell";
  const model =
    stage && !diagram && !working && !(p.quality === "2D" && stage === "pump")
      ? stage
      : "";
  const caption =
    (mode === 1
      ? tr(l, "Pehle samjho", "पहले समझो", "First review") +
        " — " +
        required(r).name +
        ". " +
        explain(required(r), l) +
        "\n\n"
      : "") +
    (selection ? selection + " · " : "") +
    (playing || pos > 0 || id === "rep" || id === "pump" || mode === 4
      ? stepText(r, l, step)
      : explain(r, l)) +
    (mode === 4 ? "\n" + r.steps.join(" → ") + "\n" + explain(r, l) : "");
  function check() {
    if (location.protocol === "file:" || import.meta.env.MODE === "portable")
      return;
    fetch("/api/status")
      .then((a) => a.json())
      .then(server)
      .catch(() => server({ live: false }));
  }
  useEffect(check, []);
  useEffect(() => {
    const name =
      new URLSearchParams(location.hash.slice(1)).get("student") ||
      import.meta.env.VITE_STUDENT;
    if (name) {
      patch({ student: name.slice(0, 40) });
      if (location.protocol !== "file:")
        history.replaceState(null, "", location.pathname);
    }
  }, []);
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => notify(""), 3400);
    return () => clearTimeout(t);
  }, [message]);
  function pause() {
    play(false);
    speech.stop();
  }
  function camera() {
    magnify(1);
    rotate(0);
    center((x) => x + 1);
  }
  function change(pos: number, run = false) {
    speech.stop();
    seek(Math.max(0, Math.min(n, pos)));
    play(run);
    select("");
    setScale(-1);
  }
  function open(to: string, run = false) {
    const t = find(to);
    pause();
    view("");
    menu("");
    seek(0);
    select("");
    flat(false);
    both(false);
    camera();
    setScale(-1);
    solo(false);
    hide([]);
    cut(false);
    spread(false);
    patch((d) => ({
      current: t.id,
      recent: [t.id, ...d.recent.filter((x) => x !== t.id)].slice(0, 12),
    }));
    if (innerWidth < 1060) showLeft(false);
    if (mobile()) showRight(false);
    if (run || mode === 3) play(true);
  }
  function popup(s: string) {
    menu("");
    pause();
    view(s);
  }
  function fullscreen() {
    if (document.fullscreenElement)
      document.exitFullscreen().catch(() => fill(false));
    else if (full) fill(false);
    else {
      fill(true);
      document.documentElement.requestFullscreen?.().catch(() => {});
    }
  }
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        view("");
        menu("");
        fill(false);
        if (innerWidth < 1060) showLeft(false);
        if (mobile()) showRight(false);
      }
    };
    const fs = () => fill(!!document.fullscreenElement);
    window.addEventListener("keydown", key);
    document.addEventListener("fullscreenchange", fs);
    return () => {
      window.removeEventListener("keydown", key);
      document.removeEventListener("fullscreenchange", fs);
    };
  }, []);
  function chooseMode(i: number) {
    menu("");
    pause();
    setMode(i);
    narrate(i === 3);
    subs(i === 3);
    if (i === 3) {
      seek(0);
      play(true);
    }
    if (i === 2) {
      showLeft(false);
      showRight(false);
    } else if (!mobile()) {
      showRight(true);
      showLeft(innerWidth >= 1060);
    }
    if (i > 4 && i < 9)
      popup(["Exam Prep", "Viva", "Teach back", "Quick revision"][i - 5]);
    if (i === 9) fullscreen();
  }
  useEffect(() => {
    if (!playing) return;
    if (pos >= n) {
      play(false);
      return;
    }
    const t = setInterval(
      () =>
        seek((x) =>
          Math.min(
            n,
            Math.floor(x) +
              (speech.speaking && (voice || p.continuous) ? 0.998 : 1),
            x + (0.1 * rate) / (id === "cell" ? 8 : 5),
          ),
        ),
      100,
    );
    return () => clearInterval(t);
  }, [playing, rate, id, step, n, speech.speaking, voice, p.continuous]);
  useEffect(() => {
    if (playing && pos < n && (voice || p.continuous)) {
      speech.speak(stepText(r, l, step), rate);
    }
  }, [step, playing, l, voice]);
  useEffect(() => {
    if (pos >= n && playing) {
      play(false);
      notify("Tour complete · Try the quiz to record your progress.");
    }
  }, [pos]);
  function selectPart(key: string) {
    pause();
    if (rows.some((x) => x.id === key)) {
      open(key);
      if (mobile()) showRight(true);
    } else {
      select(
        (
          {
            A: "Adenine · A–T",
            T: "Thymine · T–A",
            G: "Guanine · G–C",
            C: "Cytosine · C–G",
            "Na⁺": "Na⁺ · 3 out per ATP",
            "K⁺": "K⁺ · 2 in per ATP",
            Helicase: "Helicase · ATP → strand separation",
            Primase: "Primase · RNA primer → 3′-OH",
            "DNA polymerase": "DNA polymerase · 5′ → 3′",
          } as Record<string, string>
        )[key] || key,
      );
      if (mobile()) showRight(true);
    }
  }
  function act(a: Action) {
    if (a.target && a.target !== id && rows.some((x) => x.id === a.target))
      open(a.target);
    switch (a.type) {
      case "focus":
      case "highlight":
        if (a.target) selectPart(a.target);
        break;
      case "play":
        play(true);
        break;
      case "pause":
        pause();
        break;
      case "replay":
        change(step, true);
        break;
      case "speed":
        speed(a.value || 0.5);
        play(true);
        break;
      case "rotate":
        rotate((x) => x + 1.5);
        break;
      case "zoom":
        magnify(a.value || 1.6);
        break;
      case "labels":
        label(true);
        break;
      case "compare":
        if (!["mitosis", "meiosis"].includes(a.target || id)) open("mitosis");
        both(true);
        flat(true);
        break;
      case "quiz":
        popup("Quiz");
        break;
      case "exam":
        popup("Exam Prep");
        break;
    }
  }
  const toggle = (s: string) => () => menu(pop === s ? "" : s);
  const saved = p.saved.includes(id),
    isCell = model === "cell",
    sub = stepText(r, l, step);
  const state = {
    p,
    patch,
    open,
    view: popup,
    r,
    speech,
    notify,
    step,
    act,
    check,
    status,
  };
  return (
    <div
      className={
        "app " +
        (p.theme === "Light" ? "light " : "") +
        (full ? "full " : "") +
        (mode === 9 ? "classroom " : "") +
        (p.reduced ? "reduced" : "")
      }
      onClick={(e) => {
        if (!(e.target as Element).closest(".drop")) menu("");
      }}
    >
      <header>
        <button className="brand" onClick={() => open("cell")}>
          <img src="/icon.svg" />
          BioVerse <b>AI</b>
        </button>
        <nav>
          {nav.map(([text, I], i) => (
            <button
              key={text}
              onClick={() => (i ? popup(text) : view(""))}
              className={panel === text || (!panel && i === 0) ? "on" : ""}
            >
              <I />
              {text}
            </button>
          ))}
        </nav>
        <div className="actions row">
          <div className="drop">
            <button className="lang" onClick={toggle("language")}>
              <Languages />
              {languages[l]}
              <ChevronDown />
            </button>
            {pop === "language" && (
              <div className="popover">
                {languages.map((a, i) => (
                  <button
                    key={a}
                    onClick={() => {
                      patch({ language: i });
                      menu("");
                      speech.stop();
                    }}
                  >
                    {a}
                    {l === i && <Check />}
                  </button>
                ))}
              </div>
            )}
          </div>
          <Icon name="Settings" click={() => popup("Settings")}>
            <Settings />
          </Icon>
          <button
            className="avatar"
            aria-label="Student progress"
            onClick={() => popup("My Progress")}
          >
            {p.student ? (
              p.student
                .split(" ")
                .map((x) => x[0])
                .join("")
                .toUpperCase()
                .slice(0, 2)
            ) : (
              <GraduationCap />
            )}
          </button>
        </div>
      </header>
      <main>
        {left && !full && (
          <>
            <button
              className="scrim leftScrim"
              aria-label="Dismiss syllabus"
              onClick={() => showLeft(false)}
            />
            <Sidebar p={p} open={open} close={() => showLeft(false)} />
          </>
        )}
        <section className="workspace">
          <div className="sky">
            {Array.from({ length: 110 }, (_, i) => (
              <i
                key={i}
                style={{
                  left: ((Math.sin(i * 7) * 4625) % 50) + 50 + "%",
                  top: ((Math.cos(i * 3) * 2828) % 50) + 50 + "%",
                  opacity: 0.06 + (i % 9) * 0.041,
                  width: i % 11 === 0 ? 6 : 2,
                  filter: i % 11 === 0 ? "blur(2px)" : "none",
                }}
              />
            ))}
          </div>
          <div className="modelHead row">
            {!full && !left && (
              <Icon name="Open syllabus" click={() => showLeft(true)}>
                <PanelLeftOpen />
              </Icon>
            )}
            <div className="heading">
              <div className="crumb">
                Unit {r.unit}
                <ChevronRight />
                {units[r.unit - 1].name}
              </div>
              <h1>
                {r.name}
                <Icon
                  name={saved ? "Remove bookmark" : "Bookmark lesson"}
                  click={() =>
                    patch({
                      saved: saved
                        ? p.saved.filter((x) => x !== id)
                        : [...p.saved, id],
                    })
                  }
                  active={saved}
                >
                  <Bookmark fill={saved ? "currentColor" : "none"} />
                </Icon>
              </h1>
            </div>
            <span />
            {!full && (
              <div className="drop modes">
                <button className="mode" onClick={toggle("mode")}>
                  <MousePointer2 />
                  {modes[mode]}
                  <ChevronDown />
                </button>
                {pop === "mode" && (
                  <div className="popover">
                    {modes.map((m, i) => (
                      <button key={i} onClick={() => chooseMode(i)}>
                        {m}
                        {i === mode && <Check />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
            {!full && !right && (
              <Icon name="Open BioGuru" click={() => showRight(true)}>
                <PanelRightOpen />
              </Icon>
            )}
          </div>
          <div className="stage">
            {[
              "cell",
              "dna",
              "pump",
              "chrom",
              "molecule",
              "nucleotide",
            ].includes(model) ? (
              <Suspense
                fallback={<div className="loading">Preparing model…</div>}
              >
                <Scene
                  type={model}
                  focus={focus}
                  select={selectPart}
                  labels={labels}
                  hidden={hidden}
                  isolate={isolate}
                  simple={simple}
                  slice={slice}
                  transparent={transparent}
                  explode={explode}
                  zoom={zoom}
                  turn={turn}
                  reset={reset}
                  quality={p.quality}
                  motion={!p.reduced}
                  step={step}
                  fraction={fraction}
                  playing={playing}
                />
              </Suspense>
            ) : (
              <Lab
                go={(i) => change(i)}
                {...{
                  r,
                  step,
                  fraction,
                  zoom,
                  labels,
                  compare,
                  both,
                  scale,
                  select: selectPart,
                  open,
                  notify,
                }}
              />
            )}
          </div>
          <div className="tools">
            <div className="drop">
              <Icon
                name="Model layers"
                click={toggle("layers")}
                active={pop === "layers"}
              >
                <Layers />
              </Icon>
              {pop === "layers" && (
                <div className="popover layers">
                  <strong>Model layers</strong>
                  {stage && (
                    <button
                      onClick={() => {
                        flat(!diagram);
                        menu("");
                      }}
                    >
                      {diagram ? "Show 3D model" : "Working diagram"}
                    </button>
                  )}
                  {isCell && (
                    <>
                      {[
                        ["Transparent membrane", transparent, clear],
                        ["Cross-section", slice, cut],
                        ["Exploded view", explode, spread],
                        ["Simplified", simple, simplify],
                        ["Isolate selection", isolate, solo],
                      ].map(([k, b, f]) => (
                        <button
                          key={String(k)}
                          disabled={k === "Isolate selection" && !focus}
                          onClick={() => typeof f === "function" && f(!b)}
                        >
                          {String(k)}
                          {b && <Check />}
                        </button>
                      ))}
                      <hr />
                      {[
                        "mem",
                        "nuc",
                        "rough",
                        "smooth",
                        "ribo",
                        "mito",
                        "skel",
                        "golgi",
                        "lyso",
                        "traffic",
                      ].map((k) => (
                        <button
                          key={k}
                          onClick={() =>
                            hide(
                              hidden.includes(k)
                                ? hidden.filter((x) => x !== k)
                                : [...hidden, k],
                            )
                          }
                        >
                          {find(k).name}
                          {!hidden.includes(k) && <Check />}
                        </button>
                      ))}
                    </>
                  )}
                  <button
                    onClick={() => {
                      subs(!showCC);
                    }}
                  >
                    Subtitles {showCC && <Check />}
                  </button>
                  <button onClick={() => popup("Lesson notes")}>
                    Lesson notes
                  </button>
                </div>
              )}
            </div>
            <Icon
              name="Toggle labels"
              click={() => label(!labels)}
              active={labels}
            >
              <Tags />
            </Icon>
            <Icon
              name="Zoom in"
              click={() => magnify(Math.min(6, zoom * 1.23))}
            >
              <Plus />
            </Icon>
            <Icon
              name="Zoom out"
              click={() => magnify(Math.max(0.4, zoom / 1.23))}
            >
              <Minus />
            </Icon>
            <Icon
              name="Reset view"
              click={() => {
                camera();
                solo(false);
                hide([]);
                spread(false);
                cut(false);
                setScale(-1);
                flat(false);
              }}
            >
              <RotateCcw />
            </Icon>
            <Icon
              name={full ? "Exit fullscreen" : "Fullscreen"}
              click={fullscreen}
            >
              {full ? <Minimize /> : <Maximize />}
            </Icon>
          </div>
          {stage && (
            <div className="drop scale">
              <button onClick={toggle("scale")}>
                <Box />
                {scale >= 0
                  ? scaleNames[scale]
                  : stage === "cell"
                    ? "Animal cell"
                    : stage === "pump"
                      ? "Ion pump"
                      : stage === "chrom"
                        ? "Chromosome"
                        : "DNA"}
                <ChevronDown />
              </button>
              {pop === "scale" && (
                <div className="popover">
                  <strong>Explore by scale</strong>
                  {scales.map((x, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        pause();
                        camera();
                        setScale(i);
                        flat(false);
                        menu("");
                      }}
                    >
                      {scaleNames[i]}
                      <small>{sizes[i]}</small>
                    </button>
                  ))}
                  <small>Typical sizes · illustrative models</small>
                </div>
              )}
            </div>
          )}
          {focus && id !== "cell" && (
            <button className="back" onClick={() => open("cell")}>
              ← Whole cell
            </button>
          )}
          {(showCC || (playing && (voice || !right))) && (
            <div className="cc">{sub}</div>
          )}
          <div className="under row">
            <button className="notes" onClick={() => popup("Lesson notes")}>
              <NotebookText />
              Lesson notes
            </button>
            <div className="hint">
              {model && p.quality !== "2D" ? (
                <>
                  <Move3d />
                  Drag to rotate <i />
                  <Mouse />
                  Scroll to zoom
                </>
              ) : (
                "Conceptual model · not to scale"
              )}
            </div>
            <button className="quiz" onClick={() => popup("Quiz")}>
              Quick quiz
              <ChevronRight />
            </button>
          </div>
          <div className="player">
            <div className="row status">
              <span>{r.steps[step]}</span>
              <small>
                Step {step + 1} of {n}
              </small>
            </div>
            <div className="row timeline">
              <Icon name="Restart" click={() => change(0)}>
                <RotateCcw />
              </Icon>
              <Icon
                name="Previous step"
                click={() => change(step - 1)}
                disabled={!step}
              >
                <SkipBack fill="currentColor" />
              </Icon>
              <button
                aria-label={playing ? "Pause" : "Play"}
                className="play"
                onClick={() =>
                  playing ? pause() : change(pos >= n ? 0 : pos, true)
                }
              >
                {playing ? (
                  <Pause fill="currentColor" />
                ) : (
                  <Play fill="currentColor" />
                )}
              </button>
              <Icon
                name="Next step"
                click={() =>
                  step === n - 1 ? popup("Quiz") : change(step + 1)
                }
              >
                <SkipForward fill="currentColor" />
              </Icon>
              <input
                type="range"
                aria-label="Animation timeline"
                value={pos}
                max={n}
                min="0"
                step=".01"
                style={
                  { "--pct": (pos / n) * 100 + "%" } as React.CSSProperties
                }
                onChange={(e) => change(+e.target.value)}
              />
              <Icon name="Replay step" click={() => change(step, true)}>
                <Repeat1 />
              </Icon>
              <div className="drop speed">
                <button onClick={toggle("speed")}>
                  {rate}×<ChevronDown />
                </button>
                {pop === "speed" && (
                  <div className="popover">
                    {[0.25, 0.5, 0.75, 1, 1.25, 1.5, 2].map((v) => (
                      <button
                        key={v}
                        onClick={() => {
                          speed(v);
                          menu("");
                        }}
                      >
                        {v}×{v === rate && <Check />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <Icon
                name="Narration"
                click={() => {
                  narrate(!voice);
                  subs(!voice);
                  if (voice) speech.stop();
                  else if (!playing) speech.speak(sub, rate);
                }}
                active={voice}
              >
                {voice ? <Volume2 /> : <VolumeX />}
              </Icon>
            </div>
          </div>
        </section>
        {!full && right && (
          <>
            <button
              className="scrim rightScrim"
              aria-label="Dismiss BioGuru"
              onClick={() => showRight(false)}
            />
            <Tutor
              {...{
                p,
                patch,
                act,
                step,
                caption,
                pause,
                speech,
                status,
                notify,
                selection,
                mode,
              }}
              close={() => showRight(false)}
            />
          </>
        )}
      </main>
      {panel && <Panel key={panel} {...state} panel={panel} />}
      {message && (
        <div className="toast" role="status">
          {message}
        </div>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
if (
  import.meta.env.PROD &&
  import.meta.env.MODE !== "portable" &&
  location.protocol !== "file:" &&
  "serviceWorker" in navigator
)
  navigator.serviceWorker.register("/sw.js");
