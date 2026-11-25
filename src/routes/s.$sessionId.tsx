import { createFileRoute } from "@tanstack/react-router";
import { ChatApp } from "@/components/ChatApp";

export const Route = createFileRoute("/s/$sessionId")({
  head: () => ({
    meta: [
      { title: "جلسة دعم | عَضُد ADUD AI" },
      { name: "description", content: "جلسة دعم نفسي مجهولة الهوية ومؤقتة مع عَضُد." },
      { property: "og:title", content: "جلسة دعم | عَضُد ADUD AI" },
      { property: "og:description", content: "جلسة دعم نفسي مجهولة الهوية ومؤقتة مع عَضُد." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: SessionPage,
});

function SessionPage() {
  const { sessionId } = Route.useParams();
  return <ChatApp key={sessionId} sessionId={sessionId} />;
}
