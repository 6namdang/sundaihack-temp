<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- The Zikelato journey remains a browser-local state machine with prepared typed responses; live AI runs only on explicit user actions (reflection search, idea-photo description, voice-only mode), and voice transcripts are appended to the local session as text.
- Voice-only mode uses the Live relay (src/lib/live-relay.server.ts, /api/live via src/server.ts and the Vite plugin); server-built instructions from sanitized app.start context track answered questions, corrections, language and help level within the call so interruptions do not restart guidance.
- Idea photos/videos are in-memory for signed-out users; signed-in users also upload them to the private idea-media bucket (folder = user id) with an idea_media row, read back via signed URLs. AI description still sends only a downscaled copy on explicit consent.
- Photos are object URLs held in memory only and stripped before persisting — never store raw images/audio.
- Flavor selection is independent of cup capacity; derive percentages from the selected flavors and preserve the mix when changing cups — cup choice controls session length and paired help mode.
- Guidance questions and optional starting suggestions are separate content — every mode presents one question at a time.
- Final reflection is stored separately from recap on the existing local session; sharing permission records intent only until a transmission integration exists — preserve takeaway and export independently.
- Reflection scale meanings are centralized and reused by accessible range controls; questionnaire versions separate changed scale semantics from legacy saved answers, and shared record formatting drives history, PDF and consented search without aggregating scores.
- Completed reflections are saved with photo-stripped past sessions in the existing browser-local store; the history reads these records without duplicating answers or changing future session behavior.
- Reflection PDF exports are generated locally from selected records using shared answer formatting and an embedded Unicode font; preparation is separate from download to preserve mobile user activation.
- Reflection search transmits only consented answer text and opaque entry IDs, streams model matching through a same-origin server route, and validates results against original local records; no cloud reflection copies or embeddings are retained.
- First-time visitors are routed to /welcome to sign in before the idea page; the greeted flag in src/lib/greeting.ts gates / — always keep the skip path so signing in is never required.
- Idea pages store notes, colours, pinned sketch snapshots as vectors, and to-dos in browser storage; mood board uploads use in-memory object URLs revoked on removal/unmount, never persisted, so raw media stays out of local storage.
- To-do schedules keep date-only ranges inclusive and reminders as UTC instants in the browser-local idea store; reminders run only while the to-do planner is mounted, avoiding any claim of closed-app delivery.
- Sketch brush appearance is derived from vector strokes, pressure, size and opacity with one shared segment renderer for canvas and pinned snapshots, preserving legacy strokes without raw media persistence.
- Community posts contain only explicitly confirmed story, flavour mix, topic, suggestion and optional photo; private-bucket drafts become publicly readable only through a published post, authenticated RLS scopes writes/deletes to the caller, and past-order drafts never copy private answers automatically.
- Community example personas stay in a separate browser-safe presentation component and are labelled fictional; never insert them as real account posts or mix them into public member records.
- Community category filtering is controlled by the feed and shared by example and member cards in one grid, examples first, so categories never filter only sample content.
- Real community identities use public profile fields only; replies persist against real post IDs with authenticated owner-scoped writes, and profile edits update identity displays without copying email or private journal content.
- Journal writing entries and their user-selected stages extend the existing browser-local idea store additively; journal progress counts completed entries independently of reflection answers and to-do progress.
- Community post authorship is an explicit per-post choice (profile or anonymous); anonymous posts are stripped of author id/profile server-side, and profiles appear publicly only after the user saves them, so Google account details are never published automatically.
- AI gelato avatars are generated only on explicit request through an authenticated same-origin image route; uploaded photos are sent once and not stored, and only a kept result is saved in the member's own community-photos folder, readable publicly only while referenced by a public profile.
- Quick start (?flow=quick) reuses the same order/session store and startSession; optional idea context is appended to the idea text, and user-test timing lives only in localStorage zk_test_log without idea text.
- Hint photographs are selected by activity flavour and question index in the browser-safe question-visuals module, so each picture illustrates its own existing example caption without changing session data or API calls.
