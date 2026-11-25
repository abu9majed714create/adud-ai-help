import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const Input = z.object({
  sessionId: z.string().max(64),
  message: z.string().min(1).max(4000),
  history: z.array(z.object({ role: z.enum(["user", "bot"]), text: z.string().max(8000) })).max(60),
});

const demo = [
  "شكراً لأنك شاركتني هذا. أنت لست وحدك، وما يحدث ليس خطأك.\n\nخذ نفساً عميقاً. أول خطوات الحماية:\n- **لا تدفع** أي مبلغ ولا تتفاوض مع المبتز.\n- **احفظ الأدلة**: صوّر المحادثات والحساب قبل الحظر.\n- غيّر كلمات المرور وفعّل التحقق الثنائي.\n\nهل تودّ أن نتحدث عن شعورك الآن، أم نبدأ بخطوات التبليغ؟",
  "أفهم أن هذا مرهق جداً. شعورك طبيعي تماماً.\n\nيمكنك التبليغ عن الحساب من داخل المنصة، والتواصل مع الجهة المختصة بالجرائم المعلوماتية في بلدك. إن شعرت بخطر مباشر، تواصل فوراً مع الطوارئ.",
];

export const sendToAdud = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => Input.parse(d))
  .handler(async ({ data }) => {
    const url = process.env["ADUD_WEBHOOK_URL"] || "https://adud-ai.app.n8n.cloud/webhook-test/c9642952-8d34-4688-b50f-2f6847d300c7";
    if (!url) {
      await new Promise((r) => setTimeout(r, 900));
      const n = data.history.filter((h) => h.role === "user").length;
      return { reply: demo[Math.min(n, demo.length - 1)]! };
    }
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
