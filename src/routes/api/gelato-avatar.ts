import { createFileRoute } from "@tanstack/react-router";
import { handleGelatoAvatar } from "@/lib/gelato-avatar.server";

export const Route = createFileRoute("/api/gelato-avatar")({
  server: { handlers: { POST: ({ request }) => handleGelatoAvatar(request) } },
});
