import { createFileRoute, useRouter } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState } from "react";
import { Share2, Trash2, RefreshCw, Mic, ImagePlus, X, Square } from "lucide-react";
import { Header } from "@/components/zk/Header";
import { Button } from "@/components/ui/button";
import { SignInButtons } from "@/components/zk/SignInButtons";
import { useAccountMedia } from "@/hooks/use-account-media";
import { supabase } from "@/integrations/supabase/client";
import { useSpeech } from "@/hooks/use-speech";
import { useStore } from "@/lib/store";
import { communityPostSchema } from "@/lib/community";
import { getCommunityPosts, publishCommunityPost, removeCommunityPost } from "@/lib/community.functions";

const postsOptions = queryOptions({ queryKey: ["community-posts"], queryFn: () => getCommunityPosts() });
export const Route = createFileRoute("/community")({
  head: () => ({ meta: [
    { title: "Zikelato community — Shared ideas" },
    { name: "description", content: "Share an idea with the Zikelato community and discover what others are making." },
    { property: "og:title", content: "Zikelato community — Shared ideas" },
    { property: "og:description", content: "A space for ideas, works in progress and creative discoveries." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(postsOptions),
  component: Community,
  errorComponent: CommunityError,
  notFoundComponent: () => <p>Community page not found.</p>,
});
function CommunityError() {
  const router = useRouter();
  return <div><Header /><main className="mx-auto max-w-3xl px-5 py-10"><p role="alert">Community could not be loaded.</p><Button variant="outline" onClick={() => void router.invalidate()}><RefreshCw />Try again</Button></main></div>;
}
function Community() {
  const { data: posts } = useSuspenseQuery(postsOptions);
  const cache = useQueryClient();
  const { user } = useAccountMedia();
  const { order } = useStore();
  const fileInput = useRef<HTMLInputElement>(null);
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoUrl, setPhotoUrl] = useState("");
  const [photoAlt, setPhotoAlt] = useState("");
  const [uploading, setUploading] = useState(false);
  const [inputError, setInputError] = useState("");
  const [voiceConsent, setVoiceConsent] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const speech = useSpeech((text) => { setBody((current) => `${current}${current ? " " : ""}${text}`.slice(0, 3000)); setPreview(false); });
  useEffect(() => { if (!photo) { setPhotoUrl(""); return; } const url = URL.createObjectURL(photo); setPhotoUrl(url); return () => URL.revokeObjectURL(url); }, [photo]);
  useEffect(() => () => speech.stop(), []);
  const [consent, setConsent] = useState(false);
  const [preview, setPreview] = useState(false);
  const [notice, setNotice] = useState("");
  const [deleting, setDeleting] = useState<string | null>(null);
  const publish = useServerFn(publishCommunityPost);
  const remove = useServerFn(removeCommunityPost);
  const share = useMutation({ mutationFn: publish, onSuccess: async () => { await cache.invalidateQueries({ queryKey: ["community-posts"] }); setTitle(""); setBody(""); setConsent(false); setPreview(false); setPhoto(null); setPhotoAlt(""); setNotice("Your flavour is shared with the community."); } });
  const deletion = useMutation({ mutationFn: remove, onSuccess: async () => { await cache.invalidateQueries({ queryKey: ["community-posts"] }); setDeleting(null); setNotice("Your post was removed."); } });
  const ready = title.trim().length > 0 && (body.trim().length > 0 || photo !== null) && consent;
  const publishStory = async () => {
    if (!user || !ready) return;
    setUploading(true); setInputError(""); speech.stop();
    let path: string | null = null;
    try {
      if (photo) {
        const extension = photo.type === "image/jpeg" ? "jpg" : photo.type === "image/png" ? "png" : "webp";
        path = `${user.id}/${crypto.randomUUID()}.${extension}`;
        const result = await supabase.storage.from("community-photos").upload(path, photo, { contentType: photo.type });
        if (result.error) throw new Error("Your photo could not be uploaded. Please try again.");
      }
      await share.mutateAsync({ data: communityPostSchema.parse({ title, body, consent, photoPath: path, photoAlt }) });
    } catch (error) {
      if (path) await supabase.storage.from("community-photos").remove([path]);
      setInputError(error instanceof Error ? error.message : "Your post could not be shared.");
    } finally { setUploading(false); }
  };
  return <div className="min-h-screen"><Header /><main id="main" className="mx-auto max-w-3xl px-5 pb-24 pt-8">
    <p className="eyebrow">Ideas in good company</p><h1 className="mt-3 text-4xl">Zikelato community</h1>
    <section className="mt-8 border-y py-6"><h2 className="text-2xl">Post your flavour</h2>
      <p className="mt-2 text-sm text-muted-foreground">Posts are public. Only the words and photo you confirm are shared. Your reflections, conversations, other photos and to-dos stay private.</p>
      {<form className="mt-4 space-y-4" onSubmit={(event) => { event.preventDefault(); setPreview(true); }}>
        <label className="block text-sm font-medium">Title<input className="field mt-2" maxLength={120} value={title} onChange={(event) => { setTitle(event.target.value); setPreview(false); }} /></label>
        <label className="block text-sm font-medium">Your idea<textarea className="field mt-2" rows={4} maxLength={3000} value={body} onChange={(event) => { setBody(event.target.value); setPreview(false); }} /></label>
        <div className="flex flex-wrap gap-2"><Button type="button" variant="outline" title="Add a photo" onClick={() => fileInput.current?.click()}><ImagePlus />Photo</Button><Button type="button" variant="outline" title={speech.listening ? "Stop voice input" : "Voice input"} aria-pressed={speech.listening} onClick={() => { if (speech.listening) speech.stop(); else setVoiceConsent(true); }}>{speech.listening ? <Square /> : <Mic />}{speech.listening ? "Stop" : "Voice"}</Button></div>
        <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" aria-label="Post photo" onChange={(event) => { const file = event.target.files?.[0]; event.target.value = ""; if (!file) return; if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 10 * 1024 * 1024) { setInputError("Choose a JPG, PNG or WebP photo smaller than 10 MB."); return; } setInputError(""); setPhoto(file); setPreview(false); }} />
        {photoUrl && <figure className="relative max-w-sm"><img src={photoUrl} alt={photoAlt || "Your selected photo"} className="max-h-96 w-full rounded-lg object-contain bg-muted" /><Button type="button" variant="outline" size="icon" className="absolute right-2 top-2" title="Remove photo" aria-label="Remove photo" onClick={() => { setPhoto(null); setPreview(false); }}><X /></Button><label className="mt-2 block text-sm">Photo description (optional)<input className="field mt-1" maxLength={300} value={photoAlt} onChange={(event) => { setPhotoAlt(event.target.value); setPreview(false); }} /></label></figure>}
        {voiceConsent && <div className="border-l-2 border-primary pl-4"><p className="text-sm">Your browser’s speech service turns your voice into editable words. No audio is posted.</p><div className="mt-2 flex gap-2"><Button type="button" onClick={() => { setVoiceConsent(false); speech.start(); }}>Allow microphone</Button><Button type="button" variant="outline" onClick={() => setVoiceConsent(false)}>Cancel</Button></div></div>}
        {speech.error && <p role="alert" className="text-sm text-destructive">{speech.error}</p>}
        {order.idea && <Button type="button" variant="outline" onClick={() => { setBody(order.idea.slice(0, 3000)); setPreview(false); }}>Use my starting idea</Button>}
        <label className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" checked={consent} onChange={(event) => { setConsent(event.target.checked); setPreview(false); }} />I agree to make this post public.</label>
        {!preview ? <Button type="submit" disabled={!ready}><Share2 />Preview post</Button> : <div className="border-l-2 border-primary pl-4"><h3 className="break-words text-xl">{title}</h3>{photoUrl && <img src={photoUrl} alt={photoAlt || title} className="mt-3 max-h-96 w-full rounded-lg bg-muted object-contain" />}<p className="mt-2 whitespace-pre-wrap break-words">{body}</p><div className="mt-4 flex flex-wrap gap-2"><Button type="button" disabled={!user || uploading || share.isPending} onClick={() => void publishStory()}><Share2 />{uploading || share.isPending ? "Posting…" : "Post your flavour"}</Button><Button type="button" variant="outline" onClick={() => setPreview(false)}>Cancel</Button></div></div>}
        {!user && <div className="border-t pt-4"><p className="text-sm">Sign in with Google to post your flavour.</p><SignInButtons /></div>}
      </form>
    </section>
    <p role="status" className="mt-4 text-sm">{notice}</p>{inputError && <p role="alert" className="text-destructive">{inputError}</p>}{(share.error || deletion.error) && <p role="alert" className="text-destructive">{share.error?.message || deletion.error?.message}</p>}
    <div className="mt-6 flex items-center justify-between gap-3"><h2 className="text-2xl">Shared ideas</h2><Button variant="outline" size="icon" title="Refresh community" aria-label="Refresh community" onClick={() => void cache.invalidateQueries({ queryKey: ["community-posts"] })}><RefreshCw /></Button></div>
    {!posts.length && <p className="mt-5 text-muted-foreground">No shared ideas yet.</p>}
    <ul className="mt-4 divide-y">{posts.map((post) => <li key={post.id} className="py-6"><p className="text-xs text-muted-foreground">{user?.id === post.user_id ? "You" : "Community member"} · {post.created_at.slice(0, 10)}</p><h3 className="mt-2 break-words text-2xl">{post.title}</h3>{post.photoUrl && <img src={post.photoUrl} alt={post.photo_alt || post.title} loading="lazy" className="mt-3 max-h-[32rem] w-full rounded-lg bg-muted object-contain" />}<p className="mt-3 whitespace-pre-wrap break-words">{post.body}</p>{user?.id === post.user_id && <div className="mt-4">{deleting === post.id ? <div className="flex flex-wrap items-center gap-2"><span className="text-sm">Remove this public post?</span><Button variant="outline" disabled={deletion.isPending} onClick={() => deletion.mutate({ data: { id: post.id } })}>Remove post</Button><Button variant="outline" onClick={() => setDeleting(null)}>Cancel</Button></div> : <Button variant="outline" size="icon" title="Remove my post" aria-label="Remove my post" onClick={() => setDeleting(post.id)}><Trash2 /></Button>}</div>}</li>)}</ul>
  </main></div>;
}