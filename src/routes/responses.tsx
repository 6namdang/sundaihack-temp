import { createFileRoute, Link } from "@tanstack/react-router";
import { Download } from "lucide-react";
import { Header } from "@/components/zk/Header";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";
import { SystemPromptEditor } from "@/components/zk/SystemPromptEditor";
import { collectUserResponses, responsesToCsv } from "@/lib/user-responses";

export const Route = createFileRoute("/responses")({
  head: () => ({
    meta: [
      { title: "Your responses — Zikelato" },
      { name: "description", content: "Every answer saved in this browser, in one table." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Your responses — Zikelato" },
      { property: "og:description", content: "Every answer saved in this browser, in one table." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Responses,
});

function Responses() {
  const { order, session, past } = useStore();
  const rows = collectUserResponses({ order, session }, past);
  const download = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([responsesToCsv(rows)], { type: "text/csv" }));
    a.download = "zikelato-responses.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="min-h-screen">
      <Header />
      <main id="main" tabIndex={-1} className="mx-auto max-w-6xl px-5 pb-24 pt-6">
        <p className="eyebrow">For you</p>
        <h1 className="mt-3 text-4xl md:text-5xl">Your responses</h1>
        <p className="mt-4 max-w-3xl text-muted-foreground">
          Every answer from this browser: what brought you in, your idea, guide and voice replies, recap notes, and reflection answers you actually gave. Photos stay out of the table. Nothing here is sent anywhere.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <p className="text-sm text-muted-foreground">{rows.length} response{rows.length === 1 ? "" : "s"}</p>
          <Button variant="plain" className="btn-primary" onClick={download} disabled={!rows.length}>
            <Download className="size-4" /> Download CSV
          </Button>
          <Button asChild variant="plain" className="btn-ghost">
            <Link to="/orders">My ideas</Link>
          </Button>
        </div>
        <SystemPromptEditor />
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[48rem] text-left text-sm">
            <caption className="sr-only">Answers saved in this browser</caption>
            <thead>
              <tr>
                {["When", "Idea", "Kind", "Flavor", "Prompt", "Your response"].map((label) => (
                  <th key={label} scope="col" className="border-b p-2 align-bottom font-medium">
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td className="border-b p-2 align-top whitespace-nowrap">{new Date(row.when).toLocaleString()}</td>
                  <td className="border-b p-2 align-top">{row.idea}</td>
                  <td className="border-b p-2 align-top">{row.kind}</td>
                  <td className="border-b p-2 align-top">{row.flavor || "—"}</td>
                  <td className="border-b p-2 align-top">{row.prompt}</td>
                  <td className="border-b p-2 align-top whitespace-pre-wrap break-words">{row.response}</td>
                </tr>
              ))}
              {!rows.length && (
                <tr>
                  <td colSpan={6} className="p-4 text-muted-foreground">
                    No responses yet. Start an idea and answer a guide question, then come back here.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
