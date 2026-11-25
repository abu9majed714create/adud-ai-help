import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const Input = z.object({
  sessionId: z.string().max(64),
  message: z.string().min(1).max(4000),
  history: z.array(z.object({ role: z.enum(["user", "bot"]), text: z.string().max(8000) })).max(60),
});

export const sendToAdud = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => Input.parse(d))
  .handler(async ({ data }) => {
    const url = process.env["ADUD_WEBHOOK_URL"];
    if (!url) throw new Error("Chat webhook is not configured");
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
      signal: AbortSignal.timeout(30000),
    });
    if (!res.ok) throw new Error(`webhook ${res.status}`);
    const text = await res.text();
    let reply = text;
    try {
      const j = JSON.parse(text);
      const o = Array.isArray(j) ? j[0] : j;
      reply = typeof o === "string" ? o : (o?.reply ?? o?.output ?? o?.text ?? o?.message ?? text);
    } catch {}
    if (!String(reply).trim()) throw new Error("empty reply");
    return { reply: String(reply) };
  });
