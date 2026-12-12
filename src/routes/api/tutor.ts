import { createFileRoute } from "@tanstack/react-router";
import { handleTutor } from "@/lib/tutor/handler.server";

export const Route = createFileRoute("/api/tutor")({
  server: { handlers: { POST: ({ request }) => handleTutor(request) } },
});
