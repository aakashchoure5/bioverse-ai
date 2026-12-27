import { useEffect, useState } from "react";
import { find, rows } from "./learning";
export type Message = {
  q: string;
  a: string;
  id: string;
  step: number;
  live: boolean;
};
export const defaults = {
  student: "",
  current: "cell",
  language: 0,
  done: [] as string[],
  saved: [] as string[],
  recent: ["cell"],
  results: [] as { id: string; ok: boolean; at: number }[],
  history: [] as Message[],
  minutes: {} as Record<string, number>,
  theme: "Dark",
  quality: "Auto",
  reduced: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  voice: "",
  rate: 1,
  continuous: false,
  dayGoal: 30,
};
export type Profile = typeof defaults;
export type Patch = (
  p: Partial<Profile> | ((d: Profile) => Partial<Profile>),
) => void;
export function parse(data: string) {
  const p: Profile = JSON.parse(data);
  if (
    !p ||
    !Number.isInteger(p.language) ||
    p.language < 0 ||
    p.language > 2 ||
    !["saved", "recent", "done"].every(
      (k) =>
        Array.isArray((p as any)[k]) &&
        (p as any)[k].every((id: string) => rows.some((r) => r.id === id)),
    ) ||
    !Array.isArray(p.results) ||
    !Array.isArray(p.history) ||
    !p.history.every(
      (x) => ["string"].includes(typeof x.a) && typeof x.q === "string",
    ) ||
    !p.minutes ||
    !Object.values(p.minutes).every((n) => typeof n === "number") ||
    !p.results.every(
      (x) =>
        typeof x.id === "string" &&
        typeof x.ok === "boolean" &&
        Number.isFinite(x.at),
    )
  )
    throw Error();
  return { ...defaults, ...p, current: find(p.current).id };
}
export const today = () => new Date().toLocaleDateString("en-CA");
export function useProfile() {
  const [p, set] = useState(() => {
    try {
      return parse(localStorage.bioverse);
    } catch {
      return defaults;
    }
  });
  const change: Patch = (data) =>
    set((d) => ({ ...d, ...(typeof data === "function" ? data(d) : data) }));
  useEffect(() => {
    try {
      localStorage.bioverse = JSON.stringify(p);
    } catch {}
  }, [p]);
  useEffect(() => {
    const t = setInterval(() => {
      if (!document.hidden)
        change((d) => ({
          minutes: {
            ...d.minutes,
            [today()]: (d.minutes[today()] || 0) + 0.25,
          },
        }));
    }, 15000);
    return () => clearInterval(t);
  }, []);
  return [p, change] as const;
}
export function useSpeech(p: Profile, notify: (s: string) => void) {
  const [speaking, set] = useState(false),
    [listening, listen] = useState(false),
    [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const synth = window.speechSynthesis;
  useEffect(() => {
    if (!synth) return;
    const update = () => setVoices(synth.getVoices());
    update();
    synth.addEventListener("voiceschanged", update);
    return () => synth.removeEventListener("voiceschanged", update);
  }, []);
  function stop() {
    synth?.cancel();
    set(false);
  }
  function speak(text: string, rate = 1) {
    if (!text || !synth || !voices.length) {
      notify("No system voice available. Read the on-screen explanation.");
      return false;
    }
    stop();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = p.language === 2 ? "en-IN" : "hi-IN";
    u.voice =
      voices.find((v) => v.name === p.voice) ||
      voices.find((v) => v.lang === u.lang) ||
      null;
    u.rate = Math.min(2, Math.max(0.35, p.rate * rate));
    u.onend = () => set(false);
    u.onerror = (e) => {
      if (!["canceled", "interrupted"].includes(e.error)) {
        set(false);
        notify("Speech unavailable. Subtitles are enabled.");
      }
    };
    set(true);
    synth.speak(u);
    return true;
  }
  function mic(cb: (s: string) => void) {
    const Recognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;
    if (!Recognition) {
      notify(
        "Speech recognition is unavailable in this browser. Type instead.",
      );
      return;
    }
    stop();
    const rec = new Recognition();
    rec.lang =
      p.language === 2 ? "en-IN" : p.language === 0 ? "en-IN" : "hi-IN";
    rec.onend = () => listen(false);
    rec.onerror = () => {
      listen(false);
      notify("Could not hear you. Check microphone access or use text.");
    };
    rec.onresult = (e: any) => cb(e.results[0][0].transcript);
    try {
      rec.start();
      listen(true);
    } catch {
      listen(false);
      notify("Microphone unavailable.");
    }
  }
  return { speaking, listening, voices, stop, speak, mic };
}
export type Speech = ReturnType<typeof useSpeech>;
export const weak = (p: Profile) =>
  [...new Set(p.results.map((x) => x.id))].filter(
    (id) => p.results.filter((x) => x.id === id).at(-1)?.ok === false,
  );
export type Action = { type: string; target?: string; value?: number };
export type Status = {
  cloud?: boolean;
  live: boolean;
  locked?: boolean;
  used?: number;
  daily?: number;
  cost?: number;
  budget?: number;
};
