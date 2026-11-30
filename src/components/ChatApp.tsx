import { Link, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import ReactMarkdown from "react-markdown";
import { Check, Copy, Menu, Moon, Pencil, Plus, RotateCw, Send, Sun, Trash2, Wind, X } from "lucide-react";
import logo from "@/assets/adud-logo.png.asset.json";
import { BreathingDialog } from "@/components/BreathingDialog";
import { sendToAdud } from "@/lib/chat.functions";
import { createSession, deleteSession, getSession, loadSessions, newId, renameSession, saveMessages, type Msg, type Session } from "@/lib/sessions";

export const WELCOMES = [
  "أهلاً بك في مساحة «عَضُد» الآمنة والسرية تماماً، دون أي بيانات شخصية. الخطأ ليس عليك فيما تمر به، ولكل مشكلة مخرج — اكتب ما يقلقك متى ما شعرت بالراحة.",
  "مساحة هادئة وسرية لدعمك نفسياً وأمنياً وتقنياً دون طلب أي معلومات تعريفية. خذ نفساً، لست وحدك، ويمكنك البدء بوصف عام لما تواجهه الآن.",
  "أهلاً بك، لست وحدك. «عَضُد» مساحة آمنة وسرية تحفظ خصوصيتك بالكامل، وندعمك فيها بهدوء دون أي بيانات شخصية. اكتب لي ما يقلقك الآن متى ما حبيت.",
];
export function welcomeFor(id: string) {
  let h = 0; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return WELCOMES[h % WELCOMES.length]!;
}
const actionsCls = "flex items-center gap-1 transition-opacity [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:focus-within:opacity-100";
const iconBtn = "rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-40";

function Brand({ size = "h-10 w-10" }: { size?: string }) {
  return <img src={logo.url} alt="شعار عَضُد" className={`${size} shrink-0 rounded-[28%] object-contain ring-1 ring-primary/25`} />;
}

export function ChatApp({ sessionId }: { sessionId: string }) {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [dark, setDark] = useState(true);
  const [side, setSide] = useState(false);
  const [deskOpen, setDeskOpen] = useState(true);
  const [breath, setBreath] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [editVal, setEditVal] = useState("");
  const saveName = () => { if (editId && editVal.trim()) renameSession(editId, editVal); setEditId(null); };
  const busyRef = useRef(false);
  const msgsRef = useRef<Msg[]>([]);
  const endRef = useRef<HTMLDivElement>(null);
  const taRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const s = getSession(sessionId);
    if (!s) { void navigate({ to: "/", replace: true }); return; }
    // interrupted "sending" messages become pending again
    const m = s.messages.map((x) => (x.status === "sending" ? { ...x, status: "pending" as const } : x));
    msgsRef.current = m; setMsgs(m); setLoaded(true);
    const sync = () => setSessions(loadSessions());
    sync();
    window.addEventListener("adud-sessions", sync);
    const t = setInterval(() => { sync(); if (!getSession(sessionId)) void navigate({ to: "/", replace: true }); }, 60000);
    return () => { window.removeEventListener("adud-sessions", sync); clearInterval(t); };
  }, [sessionId, navigate]);

  useEffect(() => {
    const stored = localStorage.getItem("adud_theme");
    setDark(stored !== "light");
  }, []);
  useEffect(() => { if (loaded) taRef.current?.focus(); }, [loaded]);
  useEffect(() => { document.documentElement.classList.toggle("dark", dark); }, [dark]);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, busy]);

  const update = useCallback((fn: (m: Msg[]) => Msg[]) => {
    const next = fn(msgsRef.current);
    msgsRef.current = next;
    setMsgs(next);
    saveMessages(sessionId, next);
  }, [sessionId]);

  // queue processor: sends pending user messages one at a time
  useEffect(() => {
    if (!loaded || busyRef.current) return;
    const next = msgs.find((m) => m.role === "user" && m.status === "pending");
    if (!next) return;
    busyRef.current = true; setBusy(true);
    update((all) => all.map((m) => (m.id === next.id ? { ...m, status: "sending" } : m)));
    const idx = msgsRef.current.findIndex((m) => m.id === next.id);
    const history = msgsRef.current.slice(0, idx).filter((m) => m.role === "bot" || m.status === "sent").slice(-40).map((m) => ({ role: m.role, text: m.text }));
    const payload = { sessionId, message: next.text, history };
    (async () => {
      let reply: string | null = null;
      for (let attempt = 0; attempt < 2 && reply === null; attempt++) {
        try { reply = (await sendToAdud({ data: payload })).reply; } catch { if (attempt === 0) await new Promise((r) => setTimeout(r, 1200)); }
      }
      update((all) => {
        const marked = all.map((m) => (m.id === next.id ? { ...m, status: reply === null ? ("failed" as const) : ("sent" as const) } : m));
        if (reply === null) return marked;
        const pos = marked.findIndex((m) => m.id === next.id);
        const bot: Msg = { id: newId(), role: "bot", text: reply, at: Date.now() };
        return [...marked.slice(0, pos + 1), bot, ...marked.slice(pos + 1)];
      });
      busyRef.current = false; setBusy(false);
    })();
  }, [msgs, loaded, sessionId, update]);

  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    const text = input.trim();
    if (!text) return;
    update((all) => [...all, { id: newId(), role: "user", text: text.slice(0, 4000), at: Date.now(), status: "pending" }]);
    setInput("");
    taRef.current?.focus();
  };

  const [msgEdit, setMsgEdit] = useState<string | null>(null);
  const [msgVal, setMsgVal] = useState("");
  const saveMsg = () => {
    const t = msgVal.trim(); const id = msgEdit; setMsgEdit(null);
    if (!id || !t) return;
    update((all) => {
      const i = all.findIndex((m) => m.id === id);
      if (i < 0) return all;
      const out = all.map((m) => (m.id === id ? { ...m, text: t.slice(0, 4000), status: "pending" as const } : m));
      if (out[i + 1]?.role === "bot") out.splice(i + 1, 1);
      return out;
    });
  };
  const deleteMsg = (id: string) => update((all) => {
    const i = all.findIndex((m) => m.id === id);
    if (i < 0) return all;
    return all.filter((_, j) => j !== i && !(j === i + 1 && all[j]!.role === "bot"));
  });
  const regenerate = (botId: string) => update((all) => {
    const i = all.findIndex((m) => m.id === botId);
    const u = all.slice(0, i).reverse().find((m) => m.role === "user");
    if (i < 0 || !u) return all;
    return all.filter((m) => m.id !== botId).map((m) => (m.id === u.id ? { ...m, status: "pending" as const } : m));
  });
  const retry = (id: string) => update((all) => all.map((m) => (m.id === id ? { ...m, status: "pending" } : m)));
  const removeSession = (id: string) => {
    deleteSession(id);
    setSessions(loadSessions());
    if (id === sessionId) { setSide(false); void navigate({ to: "/" }); }
  };
  const newSession = () => {
    setBreath(false);
    if (!msgsRef.current.some((m) => m.role === "user")) { setSide(false); taRef.current?.focus(); return; }
    const s = createSession(); setSide(false); void navigate({ to: "/s/$sessionId", params: { sessionId: s.sessionId } }); };
  const toggleTheme = () => { const d = !dark; setDark(d); localStorage.setItem("adud_theme", d ? "dark" : "light"); };
  const quickExit = () => window.location.replace("https://www.google.com");

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-background text-foreground">
      {side && <div className="fixed inset-0 z-30 bg-background/80 backdrop-blur-sm md:hidden" onClick={() => setSide(false)} />}
      <aside onPointerDownCapture={() => setBreath(false)} className={`fixed inset-y-0 right-0 z-40 flex w-72 flex-col border-l border-border bg-sidebar text-sidebar-foreground transition-transform md:static md:translate-x-0 ${side ? "translate-x-0" : "translate-x-full"} ${deskOpen ? "" : "md:hidden"}`}>
        <div className="flex items-center gap-3 border-b border-border px-4 py-3">
          <Brand />
          <div className="flex min-w-0 items-baseline gap-2"><span className="text-xl font-extrabold text-primary">عَضُد</span><span className="text-xs font-bold text-muted-foreground" dir="ltr">ADUD AI</span></div>
          <button onClick={() => setSide(false)} className="mr-auto shrink-0 rounded-lg border border-border p-2 hover:bg-muted md:hidden" aria-label="إغلاق القائمة"><X className="h-5 w-5" /></button>
        </div>
        <div className="p-4">
          <button onClick={newSession} className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 font-bold text-primary-foreground transition hover:opacity-90">
            <Plus className="h-5 w-5" /> جلسة جديدة
          </button>
        </div>
        <div className="px-4">
          <p className="mb-2 text-xs font-semibold text-muted-foreground">دعم فوري</p>
          <button onClick={() => setBreath(true)} className="flex w-full items-center gap-2 rounded-xl border border-border bg-sidebar-accent px-4 py-3 font-semibold text-sidebar-accent-foreground transition hover:opacity-90">
            <Wind className="h-5 w-5" /> تمرين تنفس وهدوء
          </button>
        </div>
        <div className="mt-6 flex-1 overflow-y-auto px-4">
          <p className="mb-2 text-xs font-semibold text-muted-foreground">الجلسات الأخيرة</p>
          <ul className="space-y-1">
            {sessions.map((s) => (
              <li key={s.sessionId} className={`group flex items-center rounded-lg ${s.sessionId === sessionId ? "bg-sidebar-accent text-sidebar-accent-foreground" : "hover:bg-muted"}`}>
                {editId === s.sessionId ? (
                  <form className="flex min-w-0 flex-1 items-center" onSubmit={(e) => { e.preventDefault(); saveName(); }}>
                    <input autoFocus onFocus={(e) => e.currentTarget.select()} value={editVal} maxLength={60} onChange={(e) => setEditVal(e.target.value)}
                      onKeyDown={(e) => { if (e.key === "Escape") { e.preventDefault(); setEditId(null); } }}
                      aria-label="اسم الجلسة" className="min-w-0 flex-1 rounded-md border border-input bg-background px-2 py-1.5 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring/40" />
                    <button type="submit" aria-label="حفظ الاسم" className="p-2 text-primary"><Check className="h-4 w-4" /></button>
                    <button type="button" onClick={() => setEditId(null)} aria-label="إلغاء التعديل" className="p-2 text-muted-foreground"><X className="h-4 w-4" /></button>
                  </form>
                ) : (<>
                  <Link to="/s/$sessionId" params={{ sessionId: s.sessionId }} className="min-w-0 flex-1 truncate px-3 py-2 text-sm">{s.title}</Link>
                  <button onClick={() => { setEditId(s.sessionId); setEditVal(s.title); }} aria-label="تعديل اسم الجلسة" className="p-2 text-muted-foreground hover:text-primary"><Pencil className="h-4 w-4" /></button>
                  <button onClick={() => removeSession(s.sessionId)} aria-label="حذف الجلسة" className="p-2 text-muted-foreground hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
                </>)}
              </li>
            ))}
          </ul>
        </div>
        <p className="border-t border-border p-4 text-xs leading-relaxed text-muted-foreground">
          تُحفظ الجلسات محلياً في متصفحك لمدة 24 ساعة لتتمكن من العودة إليها، وتُحذف تلقائياً بعد مرور 24 ساعة.
        </p>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 border-b border-border bg-card/80 px-4 py-3 backdrop-blur">
          <button onClick={() => { setBreath(false); if (window.matchMedia("(min-width: 768px)").matches) setDeskOpen((v) => !v); else setSide(true); }} className={`rounded-lg p-2 hover:bg-muted ${side ? "max-md:hidden" : ""}`} aria-label="فتح أو إغلاق القائمة">
            <Menu className={`h-5 w-5 transition-transform duration-300 rotate-0 ${deskOpen ? "md:rotate-90" : "md:rotate-0"}`} />
          </button>
          <Brand />
          <div className="min-w-0">
            <div className="flex items-baseline gap-2"><span className="text-xl font-extrabold text-primary">عَضُد</span><span className="text-xs font-bold text-muted-foreground" dir="ltr">ADUD AI</span></div>
            <span className="inline-block max-w-full truncate rounded-full bg-accent px-2 py-0.5 text-[11px] font-semibold text-accent-foreground max-md:max-w-[52vw] max-md:bg-accent/50 max-md:px-1.5 max-md:py-0.5 max-md:text-[10px] max-md:font-medium max-md:text-muted-foreground">مجهول الهوية • جلسة مؤقتة</span>
          </div>
          <div className="mr-auto flex items-center gap-2">
            <button onClick={toggleTheme} aria-label="تبديل الوضع" className="rounded-xl border border-border p-2.5 transition hover:bg-muted">
              {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
            <button onClick={quickExit} className="rounded-xl bg-destructive px-4 py-2.5 font-bold text-destructive-foreground shadow-sm transition hover:opacity-90">خروج سريع</button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-3xl space-y-5 px-4 py-6">
            <BotBubble text={welcomeFor(sessionId)} />
            {msgs.map((m) =>
              m.role === "bot" ? <BotBubble key={m.id} text={m.text} actions onRegenerate={() => regenerate(m.id)} disabled={busy} /> : (
                <div key={m.id} className="group flex flex-col items-start">
                  {msgEdit === m.id ? (
                    <form onSubmit={(e) => { e.preventDefault(); saveMsg(); }} className="w-full max-w-[85%] space-y-2">
                      <textarea autoFocus value={msgVal} maxLength={4000} onChange={(e) => setMsgVal(e.target.value)} rows={3}
                        onKeyDown={(e) => { if (e.key === "Escape") setMsgEdit(null); if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); saveMsg(); } }}
                        aria-label="تعديل الرسالة" className="w-full resize-none rounded-xl border border-input bg-card px-3 py-2 text-foreground outline-none focus:ring-2 focus:ring-ring/40" />
                      <div className="flex gap-2">
                        <button type="submit" disabled={!msgVal.trim()} className="rounded-lg bg-primary px-3 py-1.5 text-sm font-bold text-primary-foreground disabled:opacity-40">حفظ</button>
                        <button type="button" onClick={() => setMsgEdit(null)} className="rounded-lg border border-border px-3 py-1.5 text-sm hover:bg-muted">إلغاء</button>
                      </div>
                    </form>
                  ) : (
                    <div className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-tr-sm bg-primary px-4 py-3 leading-relaxed text-primary-foreground">{m.text}</div>
                  )}
                  {m.status === "pending" && <span className="mt-1 text-xs text-muted-foreground">في الانتظار…</span>}
                  {m.status === "failed" && (
                    <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                      تعذّر الوصول إلى «عَضُد» مؤقتاً، رسالتك محفوظة.
                      <button onClick={() => retry(m.id)} className="inline-flex items-center gap-1 rounded-lg border border-border px-2 py-1 font-semibold text-foreground hover:bg-muted"><RotateCw className="h-3 w-3" /> إعادة المحاولة</button>
                    </div>
                  )}
                  {msgEdit !== m.id && m.status !== "sending" && (
                    <div className={`mt-1 ${actionsCls}`}>
                      <button onClick={() => { setMsgEdit(m.id); setMsgVal(m.text); }} aria-label="تعديل الرسالة" className={iconBtn}><Pencil className="h-3.5 w-3.5" /></button>
                      <CopyBtn text={m.text} />
                      <button onClick={() => deleteMsg(m.id)} aria-label="حذف الرسالة" className={iconBtn}><Trash2 className="h-3.5 w-3.5" /></button>
                    </div>
                  )}
                </div>
              ),
            )}
            {busy && (
              <div className="flex items-center gap-3"><Brand size="h-8 w-8" />
                <div className="flex gap-1 rounded-2xl bg-card px-4 py-3">{[0, 1, 2].map((i) => <span key={i} className="h-2 w-2 animate-bounce rounded-full bg-primary" style={{ animationDelay: `${i * 150}ms` }} />)}</div>
              </div>
            )}
            <div ref={endRef} />
          </div>
        </main>

        <footer className="border-t border-border bg-card/60 px-4 pb-3 pt-3">
          <form onSubmit={submit} className="mx-auto flex max-w-3xl items-end gap-2 rounded-2xl border border-input bg-card p-2 focus-within:ring-2 focus-within:ring-ring/40">
            <textarea ref={taRef} rows={1} disabled={!loaded} value={input} maxLength={4000} onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(); } }}
              placeholder="شارك ما يقلقك هنا... أنا معك"
              className="max-h-40 min-h-11 flex-1 resize-none bg-transparent px-3 py-2.5 text-foreground outline-none placeholder:text-muted-foreground max-md:placeholder:whitespace-nowrap" />
            <button type="submit" disabled={!input.trim()} aria-label="إرسال" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground transition hover:opacity-90 disabled:opacity-40">
              <Send className="h-5 w-5 -scale-x-100" />
            </button>
          </form>
          <p className="mx-auto mt-2 max-w-3xl text-center text-[11px] text-muted-foreground">
            عَضُد مساحة دعم نفسي مساندة ولا تغني عن المختصين أو جهات الطوارئ الرسمية في حالات الخطر المباشر.
          </p>
        </footer>
      </div>
      <BreathingDialog open={breath} onOpenChange={setBreath} />
    </div>
  );
}

function BotBubble({ text, actions, onRegenerate, disabled }: { text: string; actions?: boolean; onRegenerate?: () => void; disabled?: boolean }) {
  return (
    <div className="group flex items-start gap-3">
      <Brand size="h-8 w-8" />
      <div className="max-w-[85%]">
        <div className="prose-adud rounded-2xl rounded-tl-sm bg-card px-4 py-3 leading-relaxed text-card-foreground">
          <ReactMarkdown>{text}</ReactMarkdown>
        </div>
        {actions && (
          <div className="mt-1 flex items-center gap-1">
            <button onClick={onRegenerate} disabled={disabled} aria-label="إعادة إنشاء الرد" className={iconBtn}><RotateCw className="h-3.5 w-3.5" /></button>
            <CopyBtn text={text} label="نسخ الرد" />
          </div>
        )}
      </div>
    </div>
  );
}

function CopyBtn({ text, label = "نسخ الرسالة" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => { if (!copied) return; const t = setTimeout(() => setCopied(false), 5500); return () => clearTimeout(t); }, [copied]);
  const copy = async () => { try { await navigator.clipboard.writeText(text); setCopied(true); } catch { /* ignore */ } };
  return <button onClick={copy} aria-label={copied ? "تم النسخ" : label} className={iconBtn}>{copied ? <Check className="h-3.5 w-3.5 text-primary" /> : <Copy className="h-3.5 w-3.5" />}</button>;
}
