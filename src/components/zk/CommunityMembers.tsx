import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Send, Trash2, Save } from "lucide-react";
import type { User } from "@supabase/supabase-js";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import type { CommunityProfile } from "@/lib/community";
import { getMyCommunityProfile, saveCommunityProfile, publishCommunityReply, removeCommunityReply } from "@/lib/community.functions";
import { SignInButtons } from "@/components/zk/SignInButtons";

export function MemberIdentity({ profile, yours = false }: { profile: CommunityProfile | null; yours?: boolean }) {
  const name = profile?.display_name || "Community member";
  return <div className="flex items-start gap-3"><Avatar className="size-12"><AvatarImage src={profile?.avatar_url || undefined} alt={`${name}'s profile photo`} className="object-cover" referrerPolicy="no-referrer" /><AvatarFallback>{name.slice(0, 1).toUpperCase()}</AvatarFallback></Avatar><div className="min-w-0"><p className="break-words font-medium">{name}{yours ? " · You" : ""}</p>{profile?.bio && <p className="mt-1 break-words text-sm text-muted-foreground">{profile.bio}</p>}</div></div>;
}

export function CommunityProfileEditor({ user }: { user: User }) {
  const cache = useQueryClient();
  const getProfile = useServerFn(getMyCommunityProfile);
  const saveProfile = useServerFn(saveCommunityProfile);
  const { data, error } = useQuery({ queryKey: ["community-profile", user.id], queryFn: () => getProfile() });
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [avatar, setAvatar] = useState("");
  useEffect(() => { if (data) { setName(data.display_name); setBio(data.bio); setAvatar(data.avatar_url); } }, [data]);
  const save = useMutation({ mutationFn: saveProfile, onSuccess: async () => { await cache.invalidateQueries({ queryKey: ["community-profile", user.id] }); await cache.invalidateQueries({ queryKey: ["community-posts"] }); } });
  return <details className="mt-6 border-b pb-5"><summary className="min-h-11 cursor-pointer font-medium">Your community profile</summary><form className="mt-4 max-w-xl space-y-4" onSubmit={(event) => { event.preventDefault(); save.mutate({ data: { displayName: name, bio, avatarUrl: avatar } }); }}>
    <p className="text-sm text-muted-foreground">Your name, bio and profile photo are public with your posts and replies.</p>
    <MemberIdentity profile={{ id: user.id, display_name: name, bio, avatar_url: avatar }} yours />
    <label className="block text-sm">Display name<input required maxLength={80} className="field mt-1" value={name} onChange={(event) => setName(event.target.value)} /></label>
    <label className="block text-sm">Bio<textarea maxLength={300} rows={2} className="field mt-1" value={bio} onChange={(event) => setBio(event.target.value)} /></label>
    <label className="block text-sm">Profile photo URL<input type="url" className="field mt-1" value={avatar} onChange={(event) => setAvatar(event.target.value)} /></label>
    <Button disabled={!name.trim() || save.isPending}><Save />{save.isPending ? "Saving…" : "Save profile"}</Button>
    {save.isSuccess && <p role="status" className="text-sm">Profile saved.</p>}{(error || save.error) && <p role="alert" className="text-destructive">{error?.message || save.error?.message}</p>}
  </form></details>;
}

type Reply = { id: string; user_id: string; body: string; created_at: string; profile: CommunityProfile | null };
export function CommunityReplies({ postId, replies, user }: { postId: string; replies: Reply[]; user: User | null }) {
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
    <ul className="mt-4 space-y-5">{replies.map((reply) => <li key={reply.id} className="border-l-2 pl-4"><MemberIdentity profile={reply.profile} yours={reply.user_id === user?.id} /><p className="mt-2 whitespace-pre-wrap break-words leading-relaxed">{reply.body}</p><p className="mt-1 text-xs text-muted-foreground">{reply.created_at.slice(0, 10)}</p>{reply.user_id === user?.id && (removing === reply.id ? <div className="mt-2 flex gap-2"><Button variant="outline" disabled={deletion.isPending} onClick={() => deletion.mutate({ data: { id: reply.id } })}>Remove reply</Button><Button variant="plain" onClick={() => setRemoving(null)}>Cancel</Button></div> : <Button variant="plain" size="icon" title="Remove my reply" aria-label="Remove my reply" onClick={() => setRemoving(reply.id)}><Trash2 /></Button>)}</li>)}</ul>
    {user ? <form className="mt-5 max-w-2xl space-y-3" onSubmit={(event) => { event.preventDefault(); send.mutate({ data: { postId, body, consent: true } }); }}><label className="block text-sm font-medium">Your reply<textarea className="field mt-2" rows={2} maxLength={1000} value={body} onChange={(event) => setBody(event.target.value)} /></label><label className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} />Make this reply public.</label><Button disabled={!body.trim() || !consent || send.isPending}><Send />{send.isPending ? "Posting…" : "Post reply"}</Button>{send.isSuccess && <p role="status" className="text-sm">Reply posted.</p>}</form> : <details className="mt-4"><summary className="min-h-11 cursor-pointer text-sm">Sign in to reply</summary><SignInButtons /></details>}
    {(send.error || deletion.error) && <p role="alert" className="mt-3 text-destructive">{send.error?.message || deletion.error?.message}</p>}
  </section>;
}