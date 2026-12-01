// Tiny typed API client. Token stored in memory + sessionStorage (demo).
// Production: HttpOnly secure cookie set by the API.

const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export function token(): string {
  if (typeof window === "undefined") return "";
  return sessionStorage.getItem("saathi_token") ?? "";
}

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const r = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token()}`,
      ...(init?.headers ?? {}),
    },
  });
  if (!r.ok) throw new Error(`${r.status} ${await r.text()}`);
  return r.json();
}

export type Gap = {
  id: string; concept: string; misconception?: string; correct_idea?: string;
  status: string; next_review_at?: string;
};
