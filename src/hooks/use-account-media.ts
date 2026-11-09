import { useCallback, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

export type SavedMedia = { id: string; path: string; name: string; kind: "image" | "video"; url: string };

const BUCKET = "idea-media";

/** Photos/videos saved to the signed-in user's private account storage. */
export function useAccountMedia() {
  const [user, setUser] = useState<User | null>(null);
  const [items, setItems] = useState<SavedMedia[]>([]);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const { data, error: e } = await supabase.from("idea_media").select("id,path,name,kind").order("created_at", { ascending: false });
    if (e) return setError("Couldn’t load your saved photos and videos.");
    const rows = data ?? [];
    if (!rows.length) return setItems([]);
    const { data: signed } = await supabase.storage.from(BUCKET).createSignedUrls(rows.map((r) => r.path), 60 * 60);
    setItems(rows.map((r, i) => ({ ...r, kind: r.kind as "image" | "video", url: signed?.[i]?.signedUrl ?? "" })).filter((r) => r.url));
  }, []);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const { data } = supabase.auth.onAuthStateChange((event, s) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "INITIAL_SESSION") setUser(s?.user ?? null);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => { if (user) void load(); else setItems([]); }, [user, load]);

  const upload = useCallback(async (files: File[]) => {
    if (!user) return;
    setError("");
    for (const f of files) {
      const path = `${user.id}/${crypto.randomUUID()}-${f.name.replace(/[^\w.-]/g, "_")}`;
      const up = await supabase.storage.from(BUCKET).upload(path, f, { contentType: f.type });
      if (up.error) { setError(`Couldn’t save ${f.name} to your account.`); continue; }
      const kind = f.type.startsWith("video/") ? "video" : "image";
      const ins = await supabase.from("idea_media").insert({ path, name: f.name, kind });
      if (ins.error) setError(`Couldn’t save ${f.name} to your account.`);
    }
    await load();
  }, [user, load]);

  const remove = useCallback(async (m: SavedMedia) => {
    await supabase.storage.from(BUCKET).remove([m.path]);
    await supabase.from("idea_media").delete().eq("id", m.id);
    await load();
  }, [load]);

  const signOut = () => supabase.auth.signOut();

  return { user, items, error, upload, remove, signOut };
}
