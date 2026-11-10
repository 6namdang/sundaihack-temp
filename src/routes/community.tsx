import { createFileRoute, useRouter } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Share2, Trash2, RefreshCw } from "lucide-react";
import { Header } from "@/components/zk/Header";
import { Button } from "@/components/ui/button";
import { SignInButtons } from "@/components/zk/SignInButtons";
import { useAccountMedia } from "@/hooks/use-account-media";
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
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [consent, setConsent] = useState(false);
  const [preview, setPreview] = useState(false);
  const [notice, setNotice] = useState("");
  const [deleting, setDeleting] = useState<string | null>(null);
  const publish = useServerFn(publishCommunityPost);
  const remove = useServerFn(removeCommunityPost);
  const share = useMutation({ mutationFn: publish, onSuccess: async () => { await cache.invalidateQueries({ queryKey: ["community-posts"] }); setTitle(""); setBody(""); setConsent(false); setPreview(false); setNotice("Your idea is shared with the community."); } });
  const deletion = useMutation({ mutationFn: remove, onSuccess: async () => { await cache.invalidateQueries({ queryKey: ["community-posts"] }); setDeleting(null); setNotice("Your post was removed."); } });
  return <div className="min-h-screen"><Header /><main id="main" className="mx-auto max-w-3xl px-5 pb-24 pt-8">
    <p className="eyebrow">Ideas in good company</p><h1 className="mt-3 text-4xl">Zikelato community</h1>
    <section className="mt-8 border-y py-6"><h2 className="text-2xl">Share an idea</h2>
      <p className="mt-2 text-sm text-muted-foreground">Posts are public. Only the title and words you confirm below are shared. Your reflections, conversations, photos and to-dos stay private.</p>
      {!user ? <div className="mt-4"><p className="text-sm">Sign in with Google to share your idea.</p><SignInButtons /></div> : <form className="mt-4 space-y-4" onSubmit={(event) => { event.preventDefault(); setPreview(true); }}>
        <label className="block text-sm font-medium">Title<input className="field mt-2" maxLength={120} value={title} onChange={(event) => { setTitle(event.target.value); setPreview(false); }} /></label>
        <label className="block text-sm font-medium">Your idea<textarea className="field mt-2" rows={4} maxLength={3000} value={body} onChange={(event) => { setBody(event.target.value); setPreview(false); }} /></label>
        {order.idea && <Button type="button" variant="outline" onClick={() => { setBody(order.idea.slice(0, 3000)); setPreview(false); }}>Use my starting idea</Button>}
        <label className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" checked={consent} onChange={(event) => { setConsent(event.target.checked); setPreview(false); }} />I agree to make this post public.</label>
        {!preview ? <Button type="submit" disabled={!communityPostSchema.safeParse({ title, body, consent }).success}><Share2 />Preview post</Button> : <div className="border-l-2 border-primary pl-4"><h3 className="break-words text-xl">{title}</h3><p className="mt-2 whitespace-pre-wrap break-words">{body}</p><div className="mt-4 flex flex-wrap gap-2"><Button type="button" disabled={share.isPending} onClick={() => share.mutate({ data: communityPostSchema.parse({ title, body, consent }) })}><Share2 />{share.isPending ? "Sharing…" : "Confirm and share"}</Button><Button type="button" variant="outline" onClick={() => setPreview(false)}>Cancel</Button></div></div>}
      </form>}
    </section>
    <p role="status" className="mt-4 text-sm">{notice}</p>{(share.error || deletion.error) && <p role="alert" className="text-destructive">{share.error?.message || deletion.error?.message}</p>}
    <div className="mt-6 flex items-center justify-between gap-3"><h2 className="text-2xl">Shared ideas</h2><Button variant="outline" size="icon" title="Refresh community" aria-label="Refresh community" onClick={() => void cache.invalidateQueries({ queryKey: ["community-posts"] })}><RefreshCw /></Button></div>
    {!posts.length && <p className="mt-5 text-muted-foreground">No shared ideas yet.</p>}
    <ul className="mt-4 divide-y">{posts.map((post) => <li key={post.id} className="py-6"><p className="text-xs text-muted-foreground">{user?.id === post.user_id ? "You" : "Community member"} · {post.created_at.slice(0, 10)}</p><h3 className="mt-2 break-words text-2xl">{post.title}</h3><p className="mt-3 whitespace-pre-wrap break-words">{post.body}</p>{user?.id === post.user_id && <div className="mt-4">{deleting === post.id ? <div className="flex flex-wrap items-center gap-2"><span className="text-sm">Remove this public post?</span><Button variant="outline" disabled={deletion.isPending} onClick={() => deletion.mutate({ data: { id: post.id } })}>Remove post</Button><Button variant="outline" onClick={() => setDeleting(null)}>Cancel</Button></div> : <Button variant="outline" size="icon" title="Remove my post" aria-label="Remove my post" onClick={() => setDeleting(post.id)}><Trash2 /></Button>}</div>}</li>)}</ul>
  </main></div>;
}