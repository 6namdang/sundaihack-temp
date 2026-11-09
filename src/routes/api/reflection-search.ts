import { createFileRoute } from "@tanstack/react-router";
import { handleReflectionSearch } from "@/lib/reflection-search.server";

export const Route = createFileRoute("/api/reflection-search")({
  server: { handlers: { POST: ({ request }) => handleReflectionSearch(request) } },
});