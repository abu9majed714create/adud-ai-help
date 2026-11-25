import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Logo } from "@/components/Logo";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "عَضُد | دعم نفسي وإرشاد أمني لضحايا الابتزاز" },
      { name: "description", content: "احصل على خطة حماية ودعم فورية ومجهولة الهوية لمواجهة الابتزاز الإلكتروني." },
      { property: "og:title", content: "عَضُد | دعم نفسي وإرشاد أمني" },
      { property: "og:description", content: "خطة حماية ودعم فورية ومجهولة الهوية لضحايا الابتزاز الإلكتروني." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const threats = ["تهديد بنشر صور/مقاطع", "اختراق حساب", "ابتزاز مالي", "أخرى"];
const moods = ["هادئ نسبياً", "قلق ومتوتر", "خائف جداً"];

type Plan = { calm: string[]; secure: string[]; report: string[] };

function demoPlan(platform: string): Plan {
  return {
    calm: [
      "أنت لست وحدك، وما حدث ليس خطأك. خذ نفساً عميقاً.",
      "المبتز يعتمد على خوفك، والهدوء هو أول خطوة لاستعادة السيطرة.",
      "تحدث مع شخص تثق به إن استطعت.",
    ],
    secure: [
      "لا تدفع أي مبلغ ولا تحذف المحادثات.",
      `التقط صوراً للشاشة لكل الرسائل وحساب المبتز على ${platform || "المنصة"}.`,
      "غيّر كلمات المرور وفعّل التحقق الثنائي، ثم احظر المبتز بعد حفظ الأدلة.",
    ],
    report: [
      "بلّغ عن الحساب من داخل المنصة نفسها.",
      "تواصل مع الجهة المختصة بالجرائم المعلوماتية في بلدك (مثل تطبيق «كلنا أمن» في السعودية).",
      "احتفظ برقم البلاغ وتابع الحالة دون التواصل مع المبتز.",
    ],
  };
}

const field = "w-full rounded-xl border border-input bg-card px-4 py-3 text-foreground outline-none focus:ring-2 focus:ring-ring/30";

function Index() {
  const [platform, setPlatform] = useState("");
  const [threat, setThreat] = useState(threats[0]!);
  const [desc, setDesc] = useState("");
  const [mood, setMood] = useState(moods[1]!);
  const [plan, setPlan] = useState<Plan | null>(null);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    // TODO: استبدال البيانات التجريبية بطلب إلى Webhook لاحقاً
    setPlan(demoPlan(platform.trim().slice(0, 50)));
    setTimeout(() => document.getElementById("plan")?.scrollIntoView({ behavior: "smooth" }), 50);
  };

  const cards = plan
    ? [
        { t: "الاحتواء النفسي والطمأنة", items: plan.calm, cls: "bg-accent text-accent-foreground" },
        { t: "تأمين الحساب وحفظ الأدلة", items: plan.secure, cls: "bg-secondary text-secondary-foreground" },
        { t: "خطوات التبليغ والجهات المختصة", items: plan.report, cls: "bg-muted text-foreground" },
      ]
    : [];

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 border-b border-border bg-card/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-3">
          <div className="flex items-center gap-3">
            <Logo />
            <span className="text-2xl font-extrabold text-primary">عَضُد</span>
          </div>
          <button
            onClick={() => window.location.replace("https://www.google.com")}
            className="rounded-xl bg-destructive px-5 py-2.5 font-bold text-destructive-foreground shadow-sm transition hover:opacity-90"
          >
            خروج سريع
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-10">
        <section className="mb-8 text-center">
          <h1 className="text-3xl font-extrabold text-foreground md:text-4xl">نحن هنا لنسندك</h1>
          <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
            مساحة آمنة ومجهولة الهوية. لا نطلب اسمك ولا رقمك. أخبرنا بما يحدث لنقدّم لك خطة حماية ودعم فورية.
          </p>
        </section>

        <form onSubmit={submit} className="mx-auto max-w-2xl space-y-5 rounded-xl border border-border bg-card p-6 shadow-sm md:p-8">
          <div>
            <label className="mb-2 block font-semibold">منصة الابتزاز</label>
            <input name="platform" required maxLength={50} value={platform} onChange={(e) => setPlatform(e.target.value)} placeholder="مثال: واتساب، إنستغرام، تليجرام" className={field} />
          </div>
          <div>
            <label className="mb-2 block font-semibold">نوع التهديد</label>
            <select value={threat} onChange={(e) => setThreat(e.target.value)} className={field}>
              {threats.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-2 block font-semibold">وصف مختصر للحالة</label>
            <textarea required rows={4} maxLength={1000} value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="اكتب ما حدث باختصار..." className={field} />
          </div>
          <div>
            <span className="mb-2 block font-semibold">الحالة النفسية</span>
            <div className="grid gap-3 sm:grid-cols-3">
              {moods.map((m) => (
                <label key={m} className={`cursor-pointer rounded-xl border px-4 py-3 text-center transition ${mood === m ? "border-primary bg-secondary font-bold text-primary" : "border-border hover:bg-muted"}`}>
                  <input type="radio" name="mood" className="sr-only" checked={mood === m} onChange={() => setMood(m)} />
                  {m}
                </label>
              ))}
            </div>
          </div>
          <button type="submit" className="w-full rounded-xl bg-primary py-4 text-lg font-bold text-primary-foreground shadow-sm transition hover:opacity-90">
            احصل على خطة الحماية والدعم الآن
          </button>
        </form>

        {plan && (
          <section id="plan" className="mt-12">
            <h2 className="mb-6 text-center text-2xl font-bold">خطة الاستجابة الفورية</h2>
            <div className="grid gap-5 md:grid-cols-3">
              {cards.map((c, i) => (
                <article key={c.t} className="rounded-xl border border-border bg-card p-6 shadow-sm">
                  <div className={`mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl font-bold ${c.cls}`}>{i + 1}</div>
                  <h3 className="mb-3 text-lg font-bold text-primary">{c.t}</h3>
                  <ul className="space-y-2 text-muted-foreground">
                    {c.items.map((x) => <li key={x} className="flex gap-2"><span className="text-teal">•</span>{x}</li>)}
                  </ul>
                </article>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
