import { tutorRequestSchema } from "./policy.ts";
import { createTutorModels } from "./models.server.ts";
import { runTutorTurn } from "./tutor.server.ts";

const MAX_BODY = 200_000;

export async function handleTutor(request: Request): Promise<Response> {
  const noStore = { "Cache-Control": "no-store" };
  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin)
    return Response.json(
      { message: "Study mode must start from this app." },
      { status: 403, headers: noStore },
    );
  const raw = await request.text();
  if (raw.length > MAX_BODY)
    return Response.json(
      { message: "This conversation is too long. Start a new problem." },
      { status: 413, headers: noStore },
    );
  let parsed;
  try {
    parsed = tutorRequestSchema.safeParse(JSON.parse(raw));
  } catch {
    return Response.json(
      { message: "The message could not be read." },
      { status: 400, headers: noStore },
    );
  }
  if (!parsed.success)
    return Response.json(
      { message: "Describe the problem, write a message and allow AI help." },
      { status: 400, headers: noStore },
    );
  const apiKey = process.env["LOVABLE_API_KEY"];
  if (!apiKey)
    return Response.json(
      { message: "Study mode is not configured yet." },
      { status: 401, headers: noStore },
    );

  try {
    const { problem, level, messages } = parsed.data;
    const result = await runTutorTurn(createTutorModels({ apiKey }), {
      problem,
      level,
      messages,
      abortSignal: request.signal,
    });
    // Only the reply and coarse flags go back; judge reasons stay on the server.
    return Response.json(
      { reply: result.reply, tactics: result.tactics, guarded: result.guarded },
      { headers: noStore },
    );
  } catch (error) {
    if (request.signal.aborted) return new Response(null, { status: 499 });
    console.error("study tutor failed", error instanceof Error ? error.message : error);
    return Response.json(
      { message: "The study guide could not answer right now. Try again in a moment." },
      { status: 503, headers: noStore },
    );
  }
}
