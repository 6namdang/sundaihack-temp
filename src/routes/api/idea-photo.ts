import { createFileRoute } from "@tanstack/react-router";
import { handleIdeaPhoto } from "@/lib/idea-photo.server";

export const Route = createFileRoute("/api/idea-photo")({
  server: { handlers: { POST: ({ request }) => handleIdeaPhoto(request) } },
});
