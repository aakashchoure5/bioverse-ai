import { useState } from "react";
import { parse, type Patch, type Profile } from "./state";
export function Backup({ p, patch }: { p: Profile; patch: Patch }) {
  const [code, key] = useState(""),
    [msg, tell] = useState(""),
    [busy, wait] = useState(false);
  async function backup(action: string) {
    const { current, done, minutes, results, saved, recent } = p;
    if (!code.trim()) {
      tell("Enter your private backup code.");
      return;
    }
    if (
      !confirm(
        action === "save"
          ? "Replace your previous cloud backup?"
          : "Replace local study progress with the last backup?",
      )
    )
      return;
    wait(true);
    try {
      const reply = await fetch("/api/backup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Study-Code": code.trim(),
        },
        body: JSON.stringify({
          action,
          data:
            action === "save"
              ? { current, done, minutes, results, saved, recent }
              : undefined,
        }),
      });
      if (!reply.ok)
        throw Error(
          reply.status === 403
            ? "Check your backup code."
            : "Backup service unavailable. Local progress is safe.",
        );
      const data = await reply.json();
      if (action === "restore") {
        if (!data.data) throw Error("No cloud backup yet.");
        const restored = parse(JSON.stringify({ ...p, ...data.data }));
        patch(restored);
        setTimeout(() => location.reload(), 500);
      }
      tell(
        (action === "save" ? "Saved" : "Restored") +
          " · " +
          new Date(data.at).toLocaleString(),
      );
    } catch (e) {
      tell((e as Error).message);
    } finally {
      wait(false);
    }
  }
  return (
    <details>
      <summary>Private cloud backup</summary>
      <p>
        Save progress, quiz results, time and bookmarks. Your name and chat stay
        on this device. Keep your backup code private.
      </p>
      <label>
        Backup code
        <input
          value={code}
          type="password"
          onChange={(e) => key(e.target.value)}
        />
      </label>
      <div className="flex">
        <button className="tag" disabled={busy} onClick={() => backup("save")}>
          Save to Atlas
        </button>
        <button
          className="tag"
          disabled={busy}
          onClick={() => backup("restore")}
        >
          Restore backup
        </button>
      </div>
      {busy ? "Connecting…" : msg}
    </details>
  );
}
