"use client";
// PRIVACY: consent, what is stored, export and delete. Plain language.
import { useState } from "react";
import { api } from "@/lib/api";

export default function Privacy() {
  const [consent, setConsent] = useState(false);
  const [msg, setMsg] = useState("");

  return (
    <main className="mx-auto max-w-md space-y-6 p-6">
      <h1 className="font-display text-2xl">tumhara data</h1>
      <p className="text-ink/80 leading-relaxed">
        Hum <strong>raw audio nahi rakhte</strong> — sirf likha hua transcript,
        jo 90 din baad apne aap mit jaata hai. Delete karo toh sach mein delete.
      </p>
      <label className="flex items-start gap-3">
        <input type="checkbox" className="big-touch mt-1" checked={consent}
               onChange={e => setConsent(e.target.checked)} />
        <span>mujhe pata hai transcript save hota hai, aur mujhe ye theek hai.</span>
      </label>
      {!consent && <p className="text-sm text-accent">voice shuru karne se pehle ye zaroori hai.</p>}
      <div className="flex gap-3">
        <button disabled={!consent} onClick={async () => {
          const data = await api<Record<string, unknown>>("/api/export");
          const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
          const a = document.createElement("a");
          a.href = URL.createObjectURL(blob); a.download = "saathi-data.json"; a.click();
        }} className="big-touch rounded-full border border-ink/20 px-5 disabled:opacity-40">
          download my data
        </button>
        <button onClick={async () => {
          if (!confirm("pakka? sab kuch mit jayega.")) return;
          await api("/api/me", { method: "DELETE" });
          setMsg("sab delete ho gaya. alvida!");
        }} className="big-touch rounded-full bg-accent px-5 text-paper">
          delete everything
        </button>
      </div>
      {msg && <p>{msg}</p>}
    </main>
  );
}
