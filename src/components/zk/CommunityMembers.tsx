import { useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { streamImage } from "@/lib/stream-image";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Send, Trash2, Save, UserRound, Shuffle, Sparkles, ImagePlus, X, Wand2, Check } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { GelatoCup } from "@/components/zk/GelatoCup";
import { useStore } from "@/lib/store";
import { FLAVORS, FLAVOR_IDS, type FlavorId } from "@/lib/zikelato";
import type { User } from "@supabase/supabase-js";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { ANONYMOUS_NAME, gelatoAvatar, parseGelatoAvatar, type CommunityProfile } from "@/lib/community";
import { getPublicProfile, getMyCommunityProfile, saveCommunityProfile, publishCommunityReply, removeCommunityReply } from "@/lib/community.functions";
import { SignInButtons } from "@/components/zk/SignInButtons";

export function GelatoAvatar({ flavours, size = 48, label }: { flavours: FlavorId[]; size?: number; label?: string }) {
  const scoops = flavours.length ? flavours : (["tinker"] as FlavorId[]);
  return <svg viewBox="0 0 48 48" width={size} height={size} role="img" aria-label={label ?? `Gelato avatar: ${scoops.map((id) => FLAVORS[id].label).join(", ")}`} className="shrink-0 rounded-full bg-muted">
    {scoops.map((id, index) => { const cx = scoops.length === 1 ? 24 : 14 + (index * 20) / (scoops.length - 1); const cy = 22 - (index % 2) * 4; return <g key={`${id}-${index}`}><circle cx={cx} cy={cy} r={scoops.length > 2 ? 9 : 11} fill={FLAVORS[id].fill} /><circle cx={cx - 3} cy={cy - 3} r={2} fill="var(--card)" opacity="0.55" /></g>; })}
    <path d="M13 27 L35 27 L28 43 Q27 45 24 45 Q21 45 20 43 Z" fill="var(--cup)" stroke="var(--border)" strokeWidth="1" />
  </svg>;
}
export function GenericAvatar({ size = 48, label = "Generic avatar" }: { size?: number; label?: string }) {
  return <span role="img" aria-label={label} className="flex shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground" style={{ width: size, height: size }}><UserRound className="size-1/2" aria-hidden /></span>;
}
export function ProfileAvatar({ profile, size = 48 }: { profile: CommunityProfile | null; size?: number }) {
  const name = profile?.display_name || "Community member";
  const pattern = parseGelatoAvatar(profile?.avatar_url);
  if (pattern) return <GelatoAvatar flavours={pattern} size={size} label={`${name}'s gelato avatar`} />;
  if (!profile?.avatar_url) return <GenericAvatar size={size} label={`${name}'s avatar`} />;
  return <Avatar style={{ width: size, height: size }}><AvatarImage src={profile.avatar_url} alt={`${name}'s profile photo`} className="object-cover" referrerPolicy="no-referrer" /><AvatarFallback>{name.slice(0, 1).toUpperCase()}</AvatarFallback></Avatar>;
}

/** Author line. Anonymous authors never link; profile authors open their public profile when `onOpen` is given. */
export function MemberIdentity({ profile, yours = false, anonymous = false, onOpen, showBio = true }: { profile: CommunityProfile | null; yours?: boolean; anonymous?: boolean; onOpen?: ((id: string) => void) | undefined; showBio?: boolean }) {
  if (anonymous) return <div className="flex items-start gap-3"><GenericAvatar label="Anonymous creator's avatar" /><div className="min-w-0"><p className="font-medium">{ANONYMOUS_NAME}{yours ? " · You" : ""}</p></div></div>;
  const name = profile?.display_name || "Community member";
  const body = <><ProfileAvatar profile={profile} /><div className="min-w-0 text-left"><p className="break-words font-medium">{name}{yours ? " · You" : ""}</p>{showBio && profile?.bio && <p className="mt-1 break-words text-sm text-muted-foreground">{profile.bio}</p>}</div></>;
  if (profile && onOpen) return <button type="button" className="flex min-h-11 items-start gap-3 rounded-md hover:underline focus-visible:outline-2 focus-visible:outline-ring" aria-label={`Open ${name}'s public profile`} onClick={() => onOpen(profile.id)}>{body}</button>;
  return <div className="flex items-start gap-3">{body}</div>;
}

export function PublicProfileDialog({ id, onClose }: { id: string | null; onClose: () => void }) {
  const getProfile = useServerFn(getPublicProfile);
  const { data, error, isLoading } = useQuery({ queryKey: ["public-profile", id], queryFn: () => getProfile({ data: { id: id! } }), enabled: !!id });
  return <Dialog open={!!id} onOpenChange={(open) => { if (!open) onClose(); }}><DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto">
    <DialogHeader><DialogTitle>Public profile</DialogTitle><DialogDescription>Only the name, avatar, bio and posts this creator chose to share.</DialogDescription></DialogHeader>
    {isLoading && <p>Loading…</p>}{error && <p role="alert" className="text-destructive">{error.message}</p>}
    {data === null && <p>This profile is not public.</p>}
    {data && <div><div className="flex items-start gap-4"><ProfileAvatar profile={data.profile} size={72} /><div className="min-w-0"><p className="break-words text-xl font-medium">{data.profile.display_name}</p>{data.profile.bio && <p className="mt-1 break-words text-muted-foreground">{data.profile.bio}</p>}</div></div>
      <h3 className="mt-6 font-medium">Published posts · {data.posts.length}</h3>
      <ul className="mt-3 divide-y">{data.posts.map((post) => <li key={post.id} className="py-4"><p className="text-xs text-muted-foreground">{post.topic} · {post.created_at.slice(0, 10)}</p><div className="mt-2 flex items-center gap-3"><GelatoCup flavors={post.flavours.filter((item): item is FlavorId => FLAVOR_IDS.includes(item as FlavorId))} capacity={Math.max(post.flavours.length, 1)} size={56} /><p className="break-words text-lg">{post.title}</p></div>{post.photoUrl && <img src={post.photoUrl} alt={post.photo_alt || post.title} loading="lazy" className="mt-3 max-h-72 w-full rounded-lg bg-muted object-contain" />}{post.body && <p className="mt-2 whitespace-pre-wrap break-words text-sm">{post.body}</p>}</li>)}</ul>
      {!data.posts.length && <p className="text-sm text-muted-foreground">No profile posts yet.</p>}
    </div>}
  </DialogContent></Dialog>;
}

export function CommunityProfileEditor({ user }: { user: User }) {
  const cache = useQueryClient();
  const getProfile = useServerFn(getMyCommunityProfile);
  const saveProfile = useServerFn(saveCommunityProfile);
  const { past } = useStore();
  const { data, error } = useQuery({ queryKey: ["community-profile", user.id], queryFn: () => getProfile() });
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [avatar, setAvatar] = useState("");
  const [storedPreview, setStoredPreview] = useState("");
  const [aiNote, setAiNote] = useState("");
  const [aiPhoto, setAiPhoto] = useState<File | null>(null);
  const [aiImage, setAiImage] = useState("");
  const [aiFinal, setAiFinal] = useState(false);
  const [aiBusy, setAiBusy] = useState(false);
  const [aiError, setAiError] = useState("");
  const aiPhotoInput = useRef<HTMLInputElement>(null);
  const generate = async () => {
    setAiBusy(true); setAiError(""); setAiImage(""); setAiFinal(false);
    try {
      const { data: session } = await supabase.auth.getSession();
      const form = new FormData();
      form.set("flavours", (pattern.length ? pattern : [...new Set(past.flatMap((entry) => entry.order.flavors))]).join(","));
      form.set("note", aiNote);
      if (aiPhoto) form.set("photo", aiPhoto);
      await streamImage("/api/gelato-avatar", form, (url, final) => { setAiImage(url); setAiFinal(final); }, undefined, { Authorization: `Bearer ${session.session?.access_token ?? ""}` });
    } catch (e) { setAiError(e instanceof Error ? e.message.replace(/^Image generation failed: \d+ ?/, "") || "The avatar could not be made. Please try again." : "The avatar could not be made."); }
    finally { setAiBusy(false); }
  };
  const keepAi = async () => {
    setAiBusy(true); setAiError("");
    try {
      const blob = await (await fetch(aiImage)).blob();
      const path = `${user.id}/avatar-${crypto.randomUUID()}.png`;
      const up = await supabase.storage.from("community-photos").upload(path, blob, { contentType: "image/png" });
      if (up.error) throw new Error("Your avatar could not be saved. Please try again.");
      setPattern([]); setAvatar(`avatar:${path}`); setStoredPreview(aiImage); setAiImage("");
    } catch (e) { setAiError(e instanceof Error ? e.message : "Your avatar could not be saved."); }
    finally { setAiBusy(false); }
  };
  const [pattern, setPattern] = useState<FlavorId[]>([]);
  useEffect(() => { if (data) { setName(data.is_public ? data.display_name : ""); setBio(data.is_public ? data.bio : ""); setAvatar(data.is_public ? data.avatar_url : ""); setStoredPreview(data.avatar_display); setPattern(parseGelatoAvatar(data.avatar_url) ?? []); } }, [data]);
  const save = useMutation({ mutationFn: saveProfile, onSuccess: async () => { await cache.invalidateQueries({ queryKey: ["community-profile", user.id] }); await cache.invalidateQueries({ queryKey: ["community-posts"] }); } });
  const myPattern = [...new Set(past.flatMap((entry) => entry.order.flavors))] as FlavorId[];
  const applyPattern = (next: FlavorId[]) => { setPattern(next); setAvatar(next.length ? gelatoAvatar(next) : ""); };
  const shuffle = () => { const pool = [...FLAVOR_IDS].sort(() => Math.random() - 0.5); applyPattern(pool.slice(0, 1 + Math.floor(Math.random() * 4))); };
  const usingPhoto = !!avatar && !parseGelatoAvatar(avatar) && !avatar.startsWith("avatar:");
  const shownAvatar = avatar.startsWith("avatar:") ? storedPreview : avatar;
  return <form className="max-w-xl space-y-5" onSubmit={(event) => { event.preventDefault(); save.mutate({ data: { displayName: name, bio, avatarUrl: avatar } }); }}>
    <p className="text-sm text-muted-foreground">Choose how you appear when you post with your profile. Nothing from your Google account is shared unless you type it here. Your journal, conversations and reflections always stay private.</p>
    {data && !data.is_public && <p className="text-sm">Your profile is not public yet. Save it to post with your profile.</p>}
    <div className="rounded-lg border p-4"><p className="mb-3 text-xs text-muted-foreground">Preview</p><MemberIdentity profile={{ id: user.id, display_name: name || "Your public name", bio, avatar_url: shownAvatar }} yours /></div>
    <label className="block text-sm">Public name<input required maxLength={80} className="field mt-1" value={name} onChange={(event) => setName(event.target.value)} /></label>
    <label className="block text-sm">Bio<textarea maxLength={300} rows={2} className="field mt-1" value={bio} onChange={(event) => setBio(event.target.value)} /></label>
    <fieldset className="space-y-3"><legend className="text-sm font-medium">Gelato avatar from your creative pattern</legend>
      <div className="flex flex-wrap items-center gap-4"><GelatoAvatar flavours={pattern} size={72} /><div className="flex flex-wrap gap-2">{FLAVOR_IDS.map((id) => <Button key={id} type="button" variant="outline" aria-pressed={pattern.includes(id)} className={pattern.includes(id) ? FLAVORS[id].bg : ""} onClick={() => applyPattern(pattern.includes(id) ? pattern.filter((item) => item !== id) : [...pattern, id].slice(0, 4))}><span className={`size-3 rounded-full ${FLAVORS[id].dot}`} />{FLAVORS[id].label}</Button>)}</div></div>
      <div className="flex flex-wrap gap-2">{myPattern.length > 0 && <Button type="button" variant="outline" onClick={() => applyPattern(myPattern.slice(0, 4))}><Sparkles />Match my past orders</Button>}<Button type="button" variant="outline" onClick={shuffle}><Shuffle />Surprise me</Button>{avatar && <Button type="button" variant="plain" onClick={() => applyPattern([])}>Use a generic avatar</Button>}</div>
    </fieldset>
    <fieldset className="space-y-3 rounded-lg border p-4"><legend className="px-1 text-sm font-medium">Make an AI gelato avatar</legend>
      <p className="text-sm text-muted-foreground">AI draws a gelato-style avatar from your flavours and what you like. Add a photo of yourself or an object you love to turn it into gelato. The photo is only sent to make the picture and is not saved.</p>
      <label className="block text-sm">What you like (optional)<input maxLength={200} className="field mt-1" placeholder="e.g. cats, mint, mountains, bold colours" value={aiNote} onChange={(event) => setAiNote(event.target.value)} /></label>
      <div className="flex flex-wrap items-center gap-2"><Button type="button" variant="outline" onClick={() => aiPhotoInput.current?.click()}><ImagePlus />{aiPhoto ? "Change photo" : "Add a photo (optional)"}</Button>{aiPhoto && <><span className="max-w-48 truncate text-sm">{aiPhoto.name}</span><Button type="button" variant="plain" size="icon" aria-label="Remove photo" title="Remove photo" onClick={() => setAiPhoto(null)}><X /></Button></>}</div>
      <input ref={aiPhotoInput} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" aria-label="Avatar photo" onChange={(event) => { const file = event.target.files?.[0]; event.target.value = ""; if (!file) return; if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 8 * 1024 * 1024) { setAiError("Use a JPG, PNG or WebP photo under 8 MB."); return; } setAiError(""); setAiPhoto(file); }} />
      <Button type="button" disabled={aiBusy} onClick={() => void generate()}><Wand2 />{aiBusy && !aiImage ? "Making your avatar…" : aiImage ? "Try again" : "Make my avatar"}</Button>
      {aiImage && <div className="flex flex-wrap items-center gap-4"><img src={aiImage} alt="Your AI gelato avatar" className={`size-32 rounded-full object-cover transition-[filter] ${aiFinal ? "blur-0" : "blur-2xl"}`} />{aiFinal && <Button type="button" disabled={aiBusy} onClick={() => void keepAi()}><Check />Use this avatar</Button>}</div>}
      {aiError && <p role="alert" className="text-sm text-destructive">{aiError}</p>}
      {avatar.startsWith("avatar:") && <p className="text-sm">AI avatar chosen. Save your profile to show it.</p>}
    </fieldset>
    <details open={usingPhoto}><summary className="min-h-11 cursor-pointer text-sm">Or use a photo link</summary><label className="block text-sm">Profile photo URL<input type="url" className="field mt-1" value={usingPhoto ? avatar : ""} onChange={(event) => { setPattern([]); setAvatar(event.target.value); }} /></label></details>
    <Button disabled={!name.trim() || save.isPending}><Save />{save.isPending ? "Saving…" : "Save public profile"}</Button>
    {save.isSuccess && <p role="status" className="text-sm">Profile saved.</p>}{(error || save.error) && <p role="alert" className="text-destructive">{error?.message || save.error?.message}</p>}
  </form>;
}

type Reply = { id: string; user_id: string; body: string; created_at: string; profile: CommunityProfile | null };
export function CommunityReplies({ postId, replies, user, onOpenProfile }: { postId: string; replies: Reply[]; user: User | null; onOpenProfile?: (id: string) => void }) {
  const cache = useQueryClient();
  const publish = useServerFn(publishCommunityReply);
  const remove = useServerFn(removeCommunityReply);
  const [body, setBody] = useState("");
  const [consent, setConsent] = useState(false);
  const [removing, setRemoving] = useState<string | null>(null);
  const refresh = () => cache.invalidateQueries({ queryKey: ["community-posts"] });
  const send = useMutation({ mutationFn: publish, onSuccess: async () => { setBody(""); setConsent(false); await refresh(); } });
  const deletion = useMutation({ mutationFn: remove, onSuccess: async () => { setRemoving(null); await refresh(); } });
  return <section aria-label="Replies" className="mt-6 border-t pt-5"><h4 className="font-medium">Replies · {replies.length}</h4>
    <ul className="mt-4 space-y-5">{replies.map((reply) => <li key={reply.id} className="border-l-2 pl-4"><MemberIdentity profile={reply.profile} yours={reply.user_id === user?.id} onOpen={onOpenProfile} showBio={false} /><p className="mt-2 whitespace-pre-wrap break-words leading-relaxed">{reply.body}</p><p className="mt-1 text-xs text-muted-foreground">{reply.created_at.slice(0, 10)}</p>{reply.user_id === user?.id && (removing === reply.id ? <div className="mt-2 flex gap-2"><Button variant="outline" disabled={deletion.isPending} onClick={() => deletion.mutate({ data: { id: reply.id } })}>Remove reply</Button><Button variant="plain" onClick={() => setRemoving(null)}>Cancel</Button></div> : <Button variant="plain" size="icon" title="Remove my reply" aria-label="Remove my reply" onClick={() => setRemoving(reply.id)}><Trash2 /></Button>)}</li>)}</ul>
    {user ? <form className="mt-5 max-w-2xl space-y-3" onSubmit={(event) => { event.preventDefault(); send.mutate({ data: { postId, body, consent: true } }); }}><label className="block text-sm font-medium">Your reply<textarea className="field mt-2" rows={2} maxLength={1000} value={body} onChange={(event) => setBody(event.target.value)} /></label><label className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} />Make this reply public.</label><Button disabled={!body.trim() || !consent || send.isPending}><Send />{send.isPending ? "Posting…" : "Post reply"}</Button>{send.isSuccess && <p role="status" className="text-sm">Reply posted.</p>}</form> : <details className="mt-4"><summary className="min-h-11 cursor-pointer text-sm">Sign in to reply</summary><SignInButtons /></details>}
    {(send.error || deletion.error) && <p role="alert" className="mt-3 text-destructive">{send.error?.message || deletion.error?.message}</p>}
  </section>;
}