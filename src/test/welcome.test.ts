import { describe, expect, it } from "vitest";
import { WELCOMES, welcomeFor } from "@/components/ChatApp";
describe("welcome rotation", () => {
  it("uses only the three approved greetings, stable per session", () => {
    expect(WELCOMES).toHaveLength(3);
    const seen = new Set(Array.from({ length: 60 }, (_, i) => welcomeFor("s" + i)));
    for (const w of seen) expect(WELCOMES).toContain(w);
    expect(seen.size).toBe(3);
    expect(welcomeFor("abc")).toBe(welcomeFor("abc"));
  });
});
