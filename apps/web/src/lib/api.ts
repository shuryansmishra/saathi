import { API_BASE } from "./constants";

type Method = "GET" | "POST" | "PUT" | "DELETE";

interface FetchOptions {
  method?: Method;
  body?: unknown;
  token?: string;
}

export async function api<T = unknown>(
  path: string,
  { method = "GET", body, token }: FetchOptions = {}
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(error.detail || `API error ${res.status}`);
  }

  return res.json();
}

export const apiClient = {
  // Auth
  loginGoogle: (idToken: string) =>
    api<{ access_token: string; refresh_token: string }>("/auth/google", {
      method: "POST",
      body: { id_token: idToken },
    }),

  getMe: (token: string) => api("/auth/me", { token }),

  // Sessions
  getSessions: (token: string) => api("/sessions", { token }),

  // Gaps
  getGaps: (token: string) => api("/gaps", { token }),

  // Sprints
  startSprint: (token: string) =>
    api("/sprints", { method: "POST", token }),

  // Privacy
  exportData: (token: string) => api("/privacy/export", { token }),
  deleteData: (token: string) =>
    api("/privacy/delete", { method: "DELETE", token }),

  // Materials / Notebook
  uploadMaterial: (token: string, formData: FormData) =>
    fetch(`${API_BASE}/materials/upload`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    }).then((r) => r.json()),

  getMaterials: (token: string) => api("/materials", { token }),
};
