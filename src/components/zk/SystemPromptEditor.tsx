import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { DEFAULT_SYSTEM_PROMPT, SYSTEM_PROMPT_MAX, readSystemPrompt, resetSystemPrompt, writeSystemPrompt } from "@/lib/system-prompt";

export function SystemPromptEditor() {
  const [prompt, setPrompt] = useState(DEFAULT_SYSTEM_PROMPT);
  const [notice, setNotice] = useState("");
  useEffect(() => setPrompt(readSystemPrompt()), []);
  const custom = prompt.trim() !== DEFAULT_SYSTEM_PROMPT.trim();
  const save = () => {
    const stored = writeSystemPrompt(prompt);
    setPrompt(stored.trim() ? stored : DEFAULT_SYSTEM_PROMPT);
    setNotice(stored.trim() ? "Saved in this browser. The next voice-only call uses it." : "That prompt was empty, so the built-in prompt is restored.");
  };
  const reset = () => {
    resetSystemPrompt();
    setPrompt(DEFAULT_SYSTEM_PROMPT);
    setNotice("Restored the built-in prompt.");
  };

  return (
    <section className="mt-8 max-w-3xl" aria-labelledby="system-prompt-heading">
      <h2 id="system-prompt-heading" className="text-2xl">System prompt</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Voice-only calls use this prompt. Placeholders {"{{idea}}"}, {"{{flavors}}"}, {"{{help}}"}, and {"{{questions}}"} are filled from the session when the call starts. Typed replies look up free web sources and do not use this prompt.
      </p>
      <label htmlFor="system-prompt" className="mt-4 block text-sm font-medium">
        Prompt text
        <textarea
          id="system-prompt"
          className="field mt-2 min-h-72 w-full resize-y font-mono text-sm"
          maxLength={SYSTEM_PROMPT_MAX}
          value={prompt}
          onChange={(event) => { setPrompt(event.target.value); setNotice(""); }}
        />
      </label>
      <p className="mt-2 text-xs text-muted-foreground">{prompt.length} / {SYSTEM_PROMPT_MAX} characters{custom ? " · edited" : " · built-in"}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button variant="plain" className="btn-primary" onClick={save}>Save prompt</Button>
        <Button variant="plain" className="btn-ghost" onClick={reset} disabled={!custom && !notice}>Reset</Button>
      </div>
      <p role="status" className="mt-3 min-h-6 text-sm text-muted-foreground">{notice}</p>
    </section>
  );
}
