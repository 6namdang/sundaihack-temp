import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { TEST_MARKS, clearLog, readLog, toCsv, type TestEntry } from "@/lib/test-log";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/test-log")({
  head: () => ({
    meta: [
      { title: "Zikelato — Test session log" },
      { name: "description", content: "Timing log for comparing the Quick start and full flows in user tests." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Zikelato — Test session log" },
      { property: "og:description", content: "Timing log for user tests." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TestLog,
});

function TestLog() {
  const [log, setLog] = useState<TestEntry[]>([]);
  useEffect(() => setLog(readLog()), []);
  const download = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([toCsv(log)], { type: "text/csv" }));
    a.download = "zk_test_log.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  };
  return (
    <main id="main" className="mx-auto max-w-6xl px-5 py-10">
      <h1 className="text-4xl">Test session log</h1>
      <p className="mt-2 text-muted-foreground">Times are milliseconds since each session started. Stored only in this browser.</p>
      <div className="mt-6 flex gap-2">
        <Button variant="plain" className="btn-primary" onClick={download} disabled={!log.length}>Download CSV</Button>
        <Button variant="plain" className="btn-ghost" onClick={() => { clearLog(); setLog([]); }}>Clear</Button>
      </div>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead><tr>{["flow", ...TEST_MARKS, "last_step_reached", "clicked_start_again"].map((c) => <th key={c} scope="col" className="border-b p-2">{c}</th>)}</tr></thead>
          <tbody>
            {log.map((e) => (
              <tr key={e.id}>
                <td className="border-b p-2">{e.flow}</td>
                {TEST_MARKS.map((m) => <td key={m} className="border-b p-2 tabular-nums">{e[m] ?? "—"}</td>)}
                <td className="border-b p-2">{e.last_step_reached}</td>
                <td className="border-b p-2">{String(e.clicked_start_again)}</td>
              </tr>
            ))}
            {!log.length && <tr><td colSpan={9} className="p-4 text-muted-foreground">No sessions recorded yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </main>
  );
}
