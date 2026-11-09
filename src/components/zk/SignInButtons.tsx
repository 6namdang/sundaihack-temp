import { useState } from "react";
import { lovable } from "@/integrations/lovable/index";
import { markGreeted } from "@/lib/greeting";
import "@lovable.dev/cloud-auth-js/styles.css";

/**
 * The two account buttons, shared by the sign-in-first page and anywhere else
 * people are asked to sign in. Google follows Google's button rules: white
 * background, grey border, dark label, the four-colour mark at 18px.
 */
export function SignInButtons({ onDone }: { onDone?: () => void }) {
  const [error, setError] = useState("");

  const signIn = async (provider: "google" | "lovable") => {
    setError("");
    markGreeted();
    const r = await lovable.auth.signInWithOAuth(provider, { redirect_uri: window.location.origin });
    if (r.error) {
      setError("Sign-in didn’t work. Please try again.");
      return;
    }
    if (r.redirected) return; // full-page OAuth: the browser is already leaving
    onDone?.(); // preview flow: the session is set, so carry on
  };

  return (
    <div>
      <div className="mt-2 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => signIn("google")}
          className="inline-flex min-h-11 items-center gap-2.5 rounded-full border border-[#747775] bg-[#FFFFFF] px-3 text-sm font-medium text-[#1F1F1F]"
        >
          <svg aria-hidden="true" width="18" height="18" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
            <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
            <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
          </svg>
          Continue with Google
        </button>
        <button type="button" className="lovable-auth-button" onClick={() => signIn("lovable")}>
          Continue with Lovable
        </button>
      </div>
      {error && <p className="mt-2 text-sm text-destructive" role="alert">{error}</p>}
    </div>
  );
}
