import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { createSession, loadSessions } from "@/lib/sessions";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "عَضُد ADUD AI | دعم نفسي مجهول الهوية لضحايا الابتزاز" },
      { name: "description", content: "مساحة دعم نفسي وتوجيه أولي مجهولة الهوية بالكامل لضحايا الابتزاز الإلكتروني والأزمات النفسية." },
      { property: "og:title", content: "عَضُد ADUD AI | دعم نفسي مجهول الهوية" },
      { property: "og:description", content: "مساحة دعم نفسي وتوجيه أولي مجهولة الهوية لضحايا الابتزاز الإلكتروني." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function Index() {
  const navigate = useNavigate();
  useEffect(() => {
    const s = loadSessions()[0] ?? createSession();
    void navigate({ to: "/s/$sessionId", params: { sessionId: s.sessionId }, replace: true });
  }, [navigate]);
  return <div className="flex h-dvh items-center justify-center bg-background text-muted-foreground">جارٍ تجهيز مساحتك الآمنة…</div>;
}
