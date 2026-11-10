import { createFileRoute, useRouter } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery, useQueryClient, useMutation, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState } from "react";
import { Share2, Trash2, RefreshCw, Mic, ImagePlus, X, Square } from "lucide-react";
import { Header } from "@/components/zk/Header";
import { CommunityProfileEditor, CommunityReplies, MemberIdentity, PublicProfileDialog } from "@/components/zk/CommunityMembers";
import { CommunityExamples } from "@/components/zk/CommunityExamples";
import { Button } from "@/components/ui/button";
import { SignInButtons } from "@/components/zk/SignInButtons";
import { useAccountMedia } from "@/hooks/use-account-media";
import { supabase } from "@/integrations/supabase/client";
import { useSpeech } from "@/hooks/use-speech";
import { useStore } from "@/lib/store";
import { communityPostSchema, orderStory, COMMUNITY_TOPICS } from "@/lib/community";
import { GelatoCup } from "@/components/zk/GelatoCup";
import { FLAVORS, FLAVOR_IDS, flavorPercentages, type FlavorId } from "@/lib/zikelato";
import { getCommunityPosts, publishCommunityPost, removeCommunityPost, getMyCommunityProfile, getMyCommunityPostIds } from "@/lib/community.functions";

const postsOptions = queryOptions({ queryKey: ["community-posts"], queryFn: () => getCommunityPosts() });
export const Route = createFileRoute("/community")({
  head: () => ({ meta: [
    { title: "Zikelato community — Shared ideas" },
    { name: "description", content: "Share an idea with the Zikelato community and discover what others are making." },
    { property: "og:title", content: "Zikelato community — Shared ideas" },
    { property: "og:description", content: "A space for ideas, works in progress and creative discoveries." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  validateSearch: (search: Record<string, unknown>): { order?: string } => typeof search["order"] === "string" ? { order: search["order"] } : {},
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
  const { order, past } = useStore();
  const search = Route.useSearch();
  const [flavours, setFlavours] = useState<FlavorId[]>([]);
  const [topic, setTopic] = useState<(typeof COMMUNITY_TOPICS)[number]>("Creative stories");
  const [tip, setTip] = useState("");
  const appliedOrder = useRef("");
  const fileInput = useRef<HTMLInputElement>(null);
  const [tab, setTab] = useState<"feed" | "post" | "profile">(search.order ? "post" : "feed");
  const [anonymous, setAnonymous] = useState<boolean | null>(null);
  const [openProfile, setOpenProfile] = useState<string | null>(null);
  const getProfile = useServerFn(getMyCommunityProfile);
  const getMine = useServerFn(getMyCommunityPostIds);
  const myProfile = useQuery({ queryKey: ["community-profile", user?.id], queryFn: () => getProfile(), enabled: !!user });
  const mine = useQuery({ queryKey: ["community-my-posts", user?.id], queryFn: () => getMine(), enabled: !!user });
  const profileReady = !!myProfile.data?.is_public;
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoUrl, setPhotoUrl] = useState("");
  const [photoAlt, setPhotoAlt] = useState("");
  const [uploading, setUploading] = useState(false);
  const [inputError, setInputError] = useState("");
  const [voiceConsent, setVoiceConsent] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  useEffect(() => { if (!search.order || appliedOrder.current === search.order) return; const entry = past.find((item) => item.session.id === search.order); if (!entry) return; const draft = orderStory(entry); setTitle(draft.title); setFlavours(draft.flavours); appliedOrder.current = search.order; }, [search.order, past]);
  const speech = useSpeech((text) => { setBody((current) => `${current}${current ? " " : ""}${text}`.slice(0, 3000)); setPreview(false); });
  useEffect(() => { if (!photo) { setPhotoUrl(""); return; } const url = URL.createObjectURL(photo); setPhotoUrl(url); return () => URL.revokeObjectURL(url); }, [photo]);
  useEffect(() => () => speech.stop(), []);
  const [consent, setConsent] = useState(false);
  const [preview, setPreview] = useState(false);
  const [notice, setNotice] = useState("");
  const [deleting, setDeleting] = useState<string | null>(null);
  const publish = useServerFn(publishCommunityPost);
  const remove = useServerFn(removeCommunityPost);
  const share = useMutation({ mutationFn: publish, onSuccess: async () => { await cache.invalidateQueries({ queryKey: ["community-posts"] }); setTitle(""); setBody(""); setConsent(false); setPreview(false); setPhoto(null); setPhotoAlt(""); setFlavours([]); setTip(""); setAnonymous(null); await cache.invalidateQueries({ queryKey: ["community-my-posts"] }); setNotice("Your flavour is shared with the community."); setTab("feed"); } });
  const deletion = useMutation({ mutationFn: remove, onSuccess: async () => { await cache.invalidateQueries({ queryKey: ["community-posts"] }); await cache.invalidateQueries({ queryKey: ["community-my-posts"] }); setDeleting(null); setNotice("Your post was removed."); } });
  const ready = title.trim().length > 0 && (body.trim().length > 0 || photo !== null) && consent && anonymous !== null && (anonymous || profileReady);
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
      await share.mutateAsync({ data: communityPostSchema.parse({ title, body, consent, anonymous: !!anonymous, photoPath: path, photoAlt, flavours, topic, tip }) });
    } catch (error) {
      if (path) await supabase.storage.from("community-photos").remove([path]);
      setInputError(error instanceof Error ? error.message : "Your post could not be shared.");
    } finally { setUploading(false); }
  };
  return <div className="min-h-screen"><Header /><main id="main" className="mx-auto max-w-6xl px-5 pb-24 pt-8">
    <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="eyebrow">Ideas in good company</p><h1 className="mt-3 text-4xl">Zikelato community</h1></div>
      <div role="tablist" aria-label="Community sections" className="flex flex-wrap gap-2">{([["feed", "Shared ideas"], ["post", "Post your flavour"], ["profile", "Your community profile"]] as const).map(([id, label]) => <Button key={id} role="tab" id={`tab-${id}`} aria-selected={tab === id} aria-controls={`panel-${id}`} variant={tab === id ? "default" : "outline"} onClick={() => setTab(id)}>{label}</Button>)}</div></div>
    {tab === "profile" && <section role="tabpanel" id="panel-profile" aria-labelledby="tab-profile" className="mt-8 border-t pt-6">{user ? <CommunityProfileEditor key={user.id} user={user} /> : <div><p className="text-sm">Sign in with Google to set up a public profile. Your Google name, photo and email are never shown automatically.</p><SignInButtons /></div>}</section>}
    <section role="tabpanel" id="panel-post" aria-labelledby="tab-post" hidden={tab !== "post"} className="mt-8 border-t pt-6"><div className="max-w-3xl">
      <p className="mt-2 text-sm text-muted-foreground">Posts are public. Only the words and photo you confirm are shared. Your reflections, conversations, other photos and to-dos stay private.</p>
      <form className="mt-4 space-y-4" onSubmit={(event) => { event.preventDefault(); setPreview(true); }}>
        <div className="flex flex-wrap items-center gap-6"><GelatoCup flavors={flavours} capacity={Math.max(flavours.length, 1)} size={120} label="Your creative flavour mix" /><fieldset className="min-w-0 flex-1"><legend className="text-sm font-medium">Your creative flavour</legend><div className="mt-3 flex flex-wrap gap-2">{FLAVOR_IDS.map((id) => <Button key={id} type="button" variant="outline" aria-pressed={flavours.includes(id)} className={flavours.includes(id) ? FLAVORS[id].bg : ""} onClick={() => { setFlavours((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]); setPreview(false); }}><span className={`size-3 rounded-full ${FLAVORS[id].dot}`} />{FLAVORS[id].label}</Button>)}</div><p className="mt-2 text-sm text-muted-foreground">{flavorPercentages(flavours).map((part) => `${FLAVORS[part.flavor].label} ${part.percent}%`).join(" · ")}</p></fieldset></div>
        <label className="block text-sm font-medium">Community<select className="field mt-2" value={topic} onChange={(event) => { setTopic(event.target.value as (typeof COMMUNITY_TOPICS)[number]); setPreview(false); }}>{COMMUNITY_TOPICS.map((item) => <option key={item}>{item}</option>)}</select></label>
        <label className="block text-sm font-medium">Title<input className="field mt-2" maxLength={120} value={title} onChange={(event) => { setTitle(event.target.value); setPreview(false); }} /></label>
        <label className="block text-sm font-medium">Your creative story<textarea className="field mt-2" rows={4} maxLength={3000} value={body} onChange={(event) => { setBody(event.target.value); setPreview(false); }} /></label>
        <div className="flex flex-wrap gap-2"><Button type="button" variant="outline" title="Add a photo" onClick={() => fileInput.current?.click()}><ImagePlus />Photo</Button><Button type="button" variant="outline" title={speech.listening ? "Stop voice input" : "Voice input"} aria-pressed={speech.listening} onClick={() => { if (speech.listening) speech.stop(); else setVoiceConsent(true); }}>{speech.listening ? <Square /> : <Mic />}{speech.listening ? "Stop" : "Voice"}</Button></div>
        <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" aria-label="Post photo" onChange={(event) => { const file = event.target.files?.[0]; event.target.value = ""; if (!file) return; if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 10 * 1024 * 1024) { setInputError("Choose a JPG, PNG or WebP photo smaller than 10 MB."); return; } setInputError(""); setPhoto(file); setPreview(false); }} />
        {photoUrl && <figure className="relative max-w-sm"><img src={photoUrl} alt={photoAlt || "Your selected photo"} className="max-h-96 w-full rounded-lg object-contain bg-muted" /><Button type="button" variant="outline" size="icon" className="absolute right-2 top-2" title="Remove photo" aria-label="Remove photo" onClick={() => { setPhoto(null); setPreview(false); }}><X /></Button><label className="mt-2 block text-sm">Photo description (optional)<input className="field mt-1" maxLength={300} value={photoAlt} onChange={(event) => { setPhotoAlt(event.target.value); setPreview(false); }} /></label></figure>}
        {voiceConsent && <div className="border-l-2 border-primary pl-4"><p className="text-sm">Your browser’s speech service turns your voice into editable words. No audio is posted.</p><div className="mt-2 flex gap-2"><Button type="button" onClick={() => { setVoiceConsent(false); speech.start(); }}>Allow microphone</Button><Button type="button" variant="outline" onClick={() => setVoiceConsent(false)}>Cancel</Button></div></div>}
        {speech.error && <p role="alert" className="text-sm text-destructive">{speech.error}</p>}
        <label className="block text-sm font-medium">A suggestion for someone feeling stuck (optional)<textarea className="field mt-2" rows={2} maxLength={600} value={tip} onChange={(event) => { setTip(event.target.value); setPreview(false); }} /></label>
        {order.idea && <Button type="button" variant="outline" onClick={() => { setBody(order.idea.slice(0, 3000)); setPreview(false); }}>Use my starting idea</Button>}
        {user && <fieldset className="space-y-3"><legend className="text-sm font-medium">How should your name appear?</legend>
          <div className="flex flex-wrap gap-2"><Button type="button" variant="outline" aria-pressed={anonymous === false} className={anonymous === false ? "bg-accent" : ""} onClick={() => { setAnonymous(false); setPreview(false); }}>Post with my profile</Button><Button type="button" variant="outline" aria-pressed={anonymous === true} className={anonymous === true ? "bg-accent" : ""} onClick={() => { setAnonymous(true); setPreview(false); }}>Post anonymously</Button></div>
          {anonymous === false && !profileReady && <p className="text-sm">Set up your public name first. <Button type="button" variant="link" className="h-auto p-0" onClick={() => setTab("profile")}>Open your community profile</Button></p>}
          {anonymous !== null && (anonymous || profileReady) && <div className="rounded-lg border p-4"><p className="mb-3 text-xs text-muted-foreground">Author preview</p><MemberIdentity anonymous={anonymous} profile={anonymous ? null : myProfile.data ?? null} showBio={false} /></div>}
          <p className="text-xs text-muted-foreground">Your Google name, photo and email are never published.</p>
        </fieldset>}
        <label className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" checked={consent} onChange={(event) => { setConsent(event.target.checked); setPreview(false); }} />I agree to make this post public.</label>
        {!preview ? <Button type="submit" disabled={!ready}><Share2 />Preview post</Button> : <div className="border-l-2 border-primary pl-4"><MemberIdentity anonymous={!!anonymous} profile={anonymous ? null : myProfile.data ?? null} showBio={false} /><p className="mt-3 text-sm text-muted-foreground">{topic}</p><GelatoCup flavors={flavours} capacity={Math.max(flavours.length,1)} size={90} /><h3 className="break-words text-xl">{title}</h3>{photoUrl && <img src={photoUrl} alt={photoAlt || title} className="mt-3 max-h-96 w-full rounded-lg bg-muted object-contain" />}<p className="mt-2 whitespace-pre-wrap break-words">{body}</p>{tip && <p className="mt-3 border-l-2 border-primary pl-3">{tip}</p>}<div className="mt-4 flex flex-wrap gap-2"><Button type="button" disabled={!user || uploading || share.isPending} onClick={() => void publishStory()}><Share2 />{uploading || share.isPending ? "Posting…" : "Post your flavour"}</Button><Button type="button" variant="outline" onClick={() => setPreview(false)}>Cancel</Button></div></div>}
        {!user && <div className="border-t pt-4"><p className="text-sm">Sign in with Google to post your flavour.</p><SignInButtons /></div>}
      </form>
    </div></section>
    <p role="status" className="mt-4 text-sm">{notice}</p>{inputError && <p role="alert" className="text-destructive">{inputError}</p>}{(share.error || deletion.error) && <p role="alert" className="text-destructive">{share.error?.message || deletion.error?.message}</p>}
    {tab === "feed" && <section role="tabpanel" id="panel-feed" aria-labelledby="tab-feed"><div id="shared-ideas" className="mt-6 flex scroll-mt-6 items-center justify-between gap-3"><h2 className="text-2xl">Shared ideas</h2><Button variant="outline" size="icon" title="Refresh community" aria-label="Refresh community" onClick={() => void cache.invalidateQueries({ queryKey: ["community-posts"] })}><RefreshCw /></Button></div>
    {!posts.length && <p className="mt-5 text-muted-foreground">Be the first to share your flavour. Explore the example stories below.</p>}
    <ul className="mt-4 divide-y">{posts.map((post) => <li key={post.id} className="py-6"><MemberIdentity anonymous={post.is_anonymous} profile={post.profile} yours={!!mine.data?.includes(post.id)} onOpen={setOpenProfile} /><p className="mt-2 text-xs text-muted-foreground">{post.created_at.slice(0, 10)}</p><div className="mt-3 flex items-center gap-4"><GelatoCup flavors={post.flavours.filter((item): item is FlavorId => FLAVOR_IDS.includes(item as FlavorId))} capacity={Math.max(post.flavours.length,1)} size={80} /><div className="min-w-0"><p className="text-xs text-muted-foreground">{post.topic}</p><h3 className="mt-2 break-words text-2xl">{post.title}</h3><p className="mt-1 text-sm">{post.flavours.map((item) => FLAVORS[item as FlavorId]?.label).filter(Boolean).join(" · ")}</p></div></div>{post.photoUrl && <img src={post.photoUrl} alt={post.photo_alt || post.title} loading="lazy" className="mt-3 max-h-[32rem] w-full rounded-lg bg-muted object-contain" />}<p className="mt-3 whitespace-pre-wrap break-words">{post.body}</p>{post.tip && <blockquote className="mt-4 border-l-2 border-primary pl-4"><p className="text-xs text-muted-foreground">For a creative block</p>{post.tip}</blockquote>}{mine.data?.includes(post.id) && <div className="mt-4">{deleting === post.id ? <div className="flex flex-wrap items-center gap-2"><span className="text-sm">Remove this public post?</span><Button variant="outline" disabled={deletion.isPending} onClick={() => deletion.mutate({ data: { id: post.id } })}>Remove post</Button><Button variant="outline" onClick={() => setDeleting(null)}>Cancel</Button></div> : <Button variant="outline" size="icon" title="Remove my post" aria-label="Remove my post" onClick={() => setDeleting(post.id)}><Trash2 /></Button>}</div>}<CommunityReplies postId={post.id} replies={post.replies} user={user} onOpenProfile={setOpenProfile} /></li>)}</ul>
    <CommunityExamples /></section>}
    <PublicProfileDialog id={openProfile} onClose={() => setOpenProfile(null)} />
  </main></div>;
}