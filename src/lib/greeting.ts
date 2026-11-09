const KEY = "zikelato-greeted-v1";

/** True once the visitor has been shown the sign-in-first screen (or skipped it). */
export function hasBeenGreeted() {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

export function markGreeted() {
  try {
    localStorage.setItem(KEY, "1");
  } catch {
    // Storage may be unavailable in private mode; the app still works, it just asks again.
  }
}
