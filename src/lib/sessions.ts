export type Msg = {
  id: string;
  role: "user" | "bot";
  text: string;
  at: number;
  status?: "pending" | "sending" | "sent" | "failed";
};
export type Session = { sessionId: string; createdAt: number; title: string; messages: Msg[] };

const KEY = "adud_sessions";
export const TTL = 24 * 60 * 60 * 1000;

export function isExpired(s: Session, now = Date.now()) {
  return now - s.createdAt >= TTL;
}

export function loadSessions(): Session[] {
  if (typeof window === "undefined") return [];
  try {
    const all = JSON.parse(localStorage.getItem(KEY) || "[]") as Session[];
    const fresh = all.filter((s) => !isExpired(s));
    if (fresh.length !== all.length) localStorage.setItem(KEY, JSON.stringify(fresh));
    return fresh.sort((a, b) => b.createdAt - a.createdAt);
  } catch {
    return [];
  }
}

function saveAll(list: Session[]) {
  localStorage.setItem(KEY, JSON.stringify(list));
  window.dispatchEvent(new Event("adud-sessions"));
}

export function newId() {
  return crypto.randomUUID().replace(/-/g, "").slice(0, 16);
}

export function createSession(): Session {
  const s: Session = { sessionId: newId(), createdAt: Date.now(), title: "جلسة جديدة", messages: [] };
  saveAll([s, ...loadSessions()]);
  return s;
}

export function getSession(id: string) {
  return loadSessions().find((s) => s.sessionId === id) ?? null;
}

export function saveMessages(id: string, messages: Msg[]) {
  const list = loadSessions();
  const s = list.find((x) => x.sessionId === id);
  if (!s) return;
  s.messages = messages;
  const first = messages.find((m) => m.role === "user");
  if (first) s.title = first.text.slice(0, 40);
  saveAll(list);
}

export function deleteSession(id: string) {
  saveAll(loadSessions().filter((s) => s.sessionId !== id));
}
