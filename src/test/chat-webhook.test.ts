import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => ({
    inputValidator: () => ({ handler: (handler: unknown) => handler }),
  }),
}));

import { sendToAdud } from "@/lib/chat.functions";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("Production chat webhook", () => {
  it("posts the session, message and history to the configured production endpoint", async () => {
    const url = "https://adud-ai.app.n8n.cloud/webhook/c9642952-8d34-4688-b50f-2f6847d300c7";
    vi.stubEnv("ADUD_WEBHOOK_URL", url);
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ output: "أهلاً بك" })));
    vi.stubGlobal("fetch", fetchMock);
    const data = { sessionId: "connection-check", message: "مرحباً", history: [] };
    await expect(sendToAdud({ data })).resolves.toEqual({ reply: "أهلاً بك" });
    expect(fetchMock).toHaveBeenCalledWith(url, expect.objectContaining({
      method: "POST",
      body: JSON.stringify(data),
    }));
  });
});