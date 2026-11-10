import { useState } from "react";
import { Button } from "@/components/ui/button";
import { GelatoCup } from "@/components/zk/GelatoCup";
import { GenericAvatar } from "@/components/zk/CommunityMembers";
import { COMMUNITY_TOPICS } from "@/lib/community";
import { FLAVORS, flavorPercentages, type FlavorId } from "@/lib/zikelato";
import garden from "@/assets/community-balcony-garden.jpg";
import city from "@/assets/community-paper-city.jpg";
import prints from "@/assets/community-printmaking.jpg";

const examples = [
  { id: "garden", photo: garden, alt: "Herbs growing in painted recycled cans on a balcony shelf", topic: "Works in progress", title: "A little garden, one can at a time", flavours: ["tinker", "reflect"], body: "I kept waiting until I had a bigger space. Sketching my tiny balcony helped me see that three old cans were enough to start. I planted basil first; the rest can grow later.", tip: "Make the smallest version of your idea with something you already have." },
  { id: "city", photo: city, alt: "A handmade miniature town built from cardboard and colourful paper", topic: "Creative stories", title: "Our cardboard neighbourhood", flavours: ["spark", "express"], body: "My daughter and I couldn't agree on what to build. We each made one house, then joined them with a paper road. The city became a conversation instead of a perfect plan.", tip: "Invite someone to add one small piece. You don't need to agree on the whole idea." },
  { id: "prints", photo: prints, alt: "Blue and coral botanical prints beside carved blocks and a printing roller", topic: "Creative blocks", title: "Letting the imperfect prints stay", flavours: ["reflect", "spark", "tinker"], body: "I was stuck redrawing the same leaf. I tried printing it instead. The uneven edges gave me a new pattern, so I pinned the experiments to my mood board rather than starting over.", tip: "Change the material, not the whole idea. Keep one imperfect attempt and see what it suggests." },
] satisfies { id: string; photo: string; alt: string; topic: (typeof COMMUNITY_TOPICS)[number]; title: string; flavours: FlavorId[]; body: string; tip: string }[];

export function CommunityExamples() {
  const [topic, setTopic] = useState<string>("All stories");
  const visible = examples.filter((post) => topic === "All stories" || post.topic === topic);
  return <section aria-labelledby="example-stories" className="mt-10 border-t pt-8">
    <div className="flex flex-wrap items-baseline justify-between gap-3"><h2 id="example-stories" className="text-2xl">A few flavours to inspire you</h2><span className="text-sm text-muted-foreground">Example stories</span></div>
    <p className="mt-2 text-sm text-muted-foreground">Fictional example stories with AI-generated project images—not real member posts.</p>
    <div aria-label="Example story topics" className="mt-5 flex flex-wrap gap-2">{["All stories", ...COMMUNITY_TOPICS].map((item) => <Button key={item} variant={topic === item ? "default" : "outline"} aria-pressed={topic === item} onClick={() => setTopic(item)}>{item}</Button>)}</div>
    <ul className="mt-6 grid items-start gap-6 md:grid-cols-3">{visible.map((post) => { return <li key={post.id} className="overflow-hidden rounded-lg border bg-card">
      <div className="flex items-center gap-3 px-5 py-3"><GenericAvatar size={36} label="Generic example avatar" /><p className="text-sm text-muted-foreground">Example story</p></div>
      <img src={post.photo} alt={post.alt} width={1024} height={768} loading="lazy" className="aspect-[4/3] w-full object-cover" />
      <div className="p-5"><p className="text-xs text-muted-foreground">{post.topic}</p><h3 className="mt-2 text-xl">{post.title}</h3><div className="mt-3 flex items-center gap-3"><GelatoCup flavors={post.flavours} capacity={post.flavours.length} size={68} label="Creative flavour mix" /><p className="text-sm">{flavorPercentages(post.flavours).map((part) => `${FLAVORS[part.flavor].label} ${part.percent}%`).join(" · ")}</p></div><p className="mt-3 leading-relaxed">{post.body}</p><blockquote className="mt-5 border-t pt-4"><p className="mb-2 text-xs text-muted-foreground">A scoop for when you're stuck</p><p className="text-sm leading-relaxed">{post.tip}</p></blockquote></div>
    </li>; })}</ul>
  </section>;
}