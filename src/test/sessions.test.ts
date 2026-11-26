import { beforeEach, describe, expect, it } from "vitest";

import { deleteSession, loadSessions, type Session } from "@/lib/sessions";

const KEY = "adud_sessions";

function seed() {
  const now = Date.now();
  const rows: Session[] = [
    { sessionId: "aaa", createdAt: now, updatedAt: now, title: "الأولى", messages: [{ id: "m1", role: "user", text: "رسالة الأولى", at: now }] },
    { sessionId: "bbb", createdAt: now, updatedAt: now, title: "الثانية", messages: [{ id: "m2", role: "user", text: "رسالة الثانية", at: now }] },
  ];
  localStorage.setItem(KEY, JSON.stringify(rows));
}

const storedIds = () =>
  (JSON.parse(localStorage.getItem(KEY) || "[]") as Session[]).map((s) => s.sessionId);

describe("Deleting a session from «الجلسات الأخيرة»", () => {
  beforeEach(() => localStorage.clear());

  it("removes only the chosen session from local storage and from the list", () => {
    seed();

    deleteSession("aaa");

    expect(loadSessions().map((s) => s.sessionId)).toEqual(["bbb"]);
    expect(storedIds()).toEqual(["bbb"]);
  });

  it("leaves the other sessions untouched, including their messages", () => {
    seed();

    deleteSession("bbb");

    const left = loadSessions()[0];
    expect(left?.sessionId).toBe("aaa");
    expect(left?.messages.map((m) => m.text)).toEqual(["رسالة الأولى"]);
  });
});
