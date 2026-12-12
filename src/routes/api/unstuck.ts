import { createFileRoute } from "@tanstack/react-router";
import { handleUnstuck } from "@/lib/unstuck.server";

export const Route = createFileRoute("/api/unstuck")({
  server: { handlers: { POST: ({ request }) => handleUnstuck(request) } },
});
