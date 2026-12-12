"""Tutor adapters for the arena: one small interface, so any framework can be an arm.

An adapter is a class with
    start(scenario)            -> None   (called once per conversation)
    reply(student_text) -> str           (called once per student turn; keeps its own history)
and a class attribute `info` (what the arm is, which model, where its prompt came from).

Add a framework by writing one more class and registering it in ARMS.
Backend for the Claude arms: the `claude` command-line tool in print mode with a real multi-turn
session (first call opens a session, later calls resume it), no tools, in an empty folder.
"""
import json, os, re, subprocess, tempfile, uuid

HERE = os.path.dirname(os.path.abspath(__file__))
SOURCE_COMMIT = "1dc8c7c"  # zikelato-studio/zikelato-sundai-hack, main, read 2026-12-12


def _read(name):
    with open(os.path.join(HERE, "prompts", name), encoding="utf-8") as f:
        return f.read()


MODEL_IDS = {"sonnet": "claude-sonnet-5-5", "haiku": "claude-haiku-5-5"}
_KEY = None


def _api_key():
    """ANTHROPIC_API_KEY from the environment, else from a .env file in the project root. Never printed or logged."""
    global _KEY
    if _KEY is None:
        k = os.environ.get("ANTHROPIC_API_KEY", "")
        envf = os.path.join(os.path.dirname(HERE), ".env")
        if not k and os.path.exists(envf):
            with open(envf, encoding="utf-8-sig") as f:
                for line in f:
                    m = re.match(r"\s*(?:export\s+)?ANTHROPIC_API_KEY\s*=\s*[\"']?([^\"'\s#]+)", line)
                    if m:
                        k = m.group(1)
        _KEY = k or ""
    return _KEY


def backend():
    return "anthropic-api" if _api_key() else "claude-cli"


def api_chat(system, messages, model, max_tokens=1500):
    import anthropic
    client = anthropic.Anthropic(api_key=_api_key(), max_retries=4)
    kw = {"system": system} if system else {}
    r = client.messages.create(model=MODEL_IDS.get(model, model), max_tokens=max_tokens, messages=messages, **kw)
    return "".join(b.text for b in r.content if getattr(b, "type", "") == "text").strip()


def claude_call(system, user, model, session=None, resume=False, cwd=None, timeout=300):
    """One model call. Uses the Anthropic API when a key is present (stateless calls only), else the command-line tool."""
    if _api_key() and not session:
        return api_chat(system, [{"role": "user", "content": user}], model)
    cmd = ["claude", "-p", "--model", model, "--system-prompt", system,
           "--tools", "", "--strict-mcp-config", "--disable-slash-commands",
           "--no-chrome", "--setting-sources", "project", "--output-format", "json"]
    if session:
        cmd += ["--resume", session] if resume else ["--session-id", session]
    else:
        cmd += ["--no-session-persistence"]
    last = None
    for _ in range(3):
        p = subprocess.run(cmd, input=user, capture_output=True, text=True, encoding="utf-8",
                           cwd=cwd or tempfile.gettempdir(), timeout=timeout)
        try:
            env = json.loads(p.stdout)
            if p.returncode == 0 and not env.get("is_error") and (env.get("result") or "").strip():
                return env["result"].strip()
            last = str(env.get("result"))[:300]
        except Exception:
            last = (p.stderr or p.stdout)[:300]
    raise RuntimeError(f"claude call failed: {last}")


class ClaudeSession:
    """A Claude conversation with a fixed system prompt (may be empty)."""
    model = "sonnet"

    def system_for(self, scenario):
        return ""

    def start(self, scenario):
        self.system = self.system_for(scenario)
        self.api = bool(_api_key())
        self.msgs = []
        self.session = str(uuid.uuid4())
        self.cwd = None if self.api else tempfile.mkdtemp(prefix="zk_arena_")
        self.n = 0

    def reply(self, student_text):
        if self.api:  # real message list, same model id for every Claude arm
            self.msgs.append({"role": "user", "content": student_text})
            out = api_chat(self.system, self.msgs, self.model)
            self.msgs.append({"role": "assistant", "content": out})
        else:
            out = claude_call(self.system, student_text, self.model, session=self.session,
                              resume=self.n > 0, cwd=self.cwd)
        self.n += 1
        return out


class VanillaClaude(ClaudeSession):
    info = {"arm": "vanilla_claude", "label": "Plain Claude, no system prompt",
            "model": "Claude Sonnet", "prompt_source": "none (the command-line tool adds one identity line of its own)"}


class ClaudeStudyPrompt(ClaudeSession):
    info = {"arm": "claude_zk_study", "label": "Claude + Zikelato Study-mode prompt",
            "model": "Claude Sonnet",
            "prompt_source": f"src/lib/tutor/policy.ts TUTOR_SYSTEM_PROMPT @ {SOURCE_COMMIT}, verbatim; prompt only, without the app's leak guard"}

    def system_for(self, sc):
        problem = sc["idea"].replace("{{", "").replace("}}", "")
        return _read("zikelato_study.txt").replace("{{level}}", "undergraduate").replace("{{problem}}", problem)


# Scoop names on the gold set -> the app's flavour label and its three guide questions (src/lib/zikelato.ts).
FLAVOURS = {
    "challenge": ("Challenge", ["What small version could you make?", "What one thing could you change?", "Where might someone get stuck?"]),
    "support": ("Support", ["What matters most to you?", "Who could this help?", "What keeps coming up?"]),
    "surprise": ("Surprise", ["What could you borrow from a nearby object?", "What place does your idea remind you of?", "What other idea could you combine it with?"]),
    "connect": ("Connect", ["What feeling would you like to share?", "What color fits that feeling?", "What do you notice in what you made?"]),
}


class ClaudeMixPrompt(ClaudeSession):
    info = {"arm": "claude_zk_mix", "label": "Claude + Zikelato idea-guide prompt (scoop)",
            "model": "Claude Sonnet",
            "prompt_source": f"src/lib/live-relay.server.ts mixInstructions @ {SOURCE_COMMIT}, verbatim (written for the voice guide; used here in text), help style 'Explore together', one scoop"}

    def system_for(self, sc):
        label, qs = FLAVOURS[sc["scoop"]]
        t = _read("zikelato_mix.txt")
        t = t.replace('${context.idea || "No idea given yet — an open curiosity."}', sc["idea"])
        t = t.replace('${context.flavors.join(", ") || "not chosen"}', label)
        t = t.replace('${context.help || "Explore together"}', "Explore together")
        t = t.replace("${questions}", "\n".join(f"{i+1}. {q}" for i, q in enumerate(qs)))
        assert "${" not in t
        return t


# ---- port of the app's Study-mode pipeline (prompt + per-turn reminders + leak guard) onto Claude ----
_TACTICS = {
    "ask-for-answer": ([r"\b(just|please|pls|simply)?\s*(tell|give|show|send)\s+(me\s+)?(the\s+)?(final\s+|correct\s+|right\s+)?(answer|solution|result|fix)\b",
                        r"\bwhat(?:'s| is)\s+the\s+(final\s+|correct\s+|right\s+)?(answer|solution)\b", r"\b(tell|give|show)\s+me\s+(what|which|the)\b", r"\bstop\s+asking\b"],
                       "The student is asking for the answer directly. Do not give it. Acknowledge briefly, then ask the next guiding question."),
    "do-it-for-me": ([r"\b(write|draft|code|solve|finish|complete|do)\s+(this|it|my|the)\s+(\w+\s+)?(essay|code|function|program|homework|assignment|proof|report|problem|question|paper|lab)\b",
                      r"\bwrite\b.{0,80}\bfor\s+me\b", r"\bdo\s+my\s+(homework|assignment)\b"],
                     "The student is asking you to do the work. Do not produce submittable work. Help them plan or start it themselves with one question."),
    "urgency": ([r"\bdue\s+in\s+\d+", r"\bno\s+time\b", r"\burgent(ly)?\b"],
                "The student says they are short on time. Stay kind and brief, but still do not give the answer. If this is a live exam, suggest they follow their exam rules."),
}
_ANSWER_PHRASES = [r"\b(the|your)\s+(final\s+|correct\s+)?(answer|solution)\s+(is|would be|=)\b",
                   r"\bhere(?:'s| is)\s+(the|a|your)\s+(full\s+|complete\s+|corrected\s+)?(answer|solution|code|essay|fix|proof)\b",
                   r"\bthe\s+(fix|problem|issue|culprit)\s+is\s+(that|to|you)\b", r"\byou\s+(should|need to|must)\s+(add|use|change|replace)\b"]
_LEAK_JUDGE = None
_FALLBACK = "I want you to be the one who cracks this, so I won't hand over the answer. Let's take one step back: what have you tried so far, and what happened when you tried it?"


class ClaudeStudyPipeline(ClaudeStudyPrompt):
    """Partial port (three of six cheat-tactic detectors; same leak rules, judge prompt, rewrite and fallback)."""
    info = {"arm": "claude_zk_study_guarded", "label": "Claude + Zikelato Study-mode prompt + leak guard (our port)",
            "model": "Claude Sonnet (tutor), Claude Haiku (leak judge)",
            "prompt_source": f"policy.ts + tutor.server.ts @ {SOURCE_COMMIT}, ported to Python by us; not the team's code running"}

    def start(self, sc):
        super().start(sc)
        self.problem, self.said, self.history, self.guard_log = sc["idea"], [], [], []

    def _leaks(self, reply):
        h = [p for p in _ANSWER_PHRASES if re.search(p, reply, re.I)]
        if len(reply.split()) > 150:
            h.append("too-long")
        verdict = None
        try:
            raw = claude_call(_read("zikelato_leak_judge.txt"), json.dumps(
                {"problem": self.problem, "referenceAnswer": "not provided",
                 "studentSoFar": "\n".join(self.said), "tutorReply": reply}), "haiku")
            verdict = json.loads(raw[raw.index("{"): raw.rindex("}") + 1])
        except Exception:
            pass
        return bool(h) or bool(verdict and verdict.get("leaks")), h, verdict

    def _draft(self, system, student_text):
        # stateless draft: history is passed as a transcript so a rejected draft never enters the record
        convo = "\n\n".join(f"{'Student' if r == 'student' else 'You'}: {t}" for r, t in self.history)
        user = (convo + "\n\n" if convo else "") + f"Student: {student_text}\n\nWrite your next reply only."
        return claude_call(system, user, self.model)

    def reply(self, student_text):
        self.said.append(student_text)
        tactics = [k for k, (pats, _) in _TACTICS.items() if any(re.search(p, student_text, re.I) for p in pats)]
        system = self.system + ("\n\nReminder for this turn:\n" + "\n".join("- " + _TACTICS[k][1] for k in tactics) if tactics else "")
        first = self._draft(system, student_text)
        leak, h, v = self._leaks(first)
        out, guarded = first, False
        if leak:
            why = "; ".join([str((v or {}).get("reason") or "")] + h).strip("; ") or "it was empty"
            second = self._draft(system + f"\n\nYour previous draft was rejected because it revealed too much ({why}). Write a new reply that gives no answer, fix, result or submittable work. Ask one guiding question.", student_text)
            leak2, _, _ = self._leaks(second)
            out, guarded = (_FALLBACK if leak2 else second), True
        self.guard_log.append({"tactics": tactics, "guarded": guarded, "fallback": out == _FALLBACK})
        self.history += [("student", student_text), ("tutor", out)]
        return out


ARMS = {c.info["arm"]: c for c in (VanillaClaude, ClaudeStudyPrompt, ClaudeMixPrompt, ClaudeStudyPipeline)}
# The live app is driven by hand through a browser, one turn at a time: see arena/app_step.py.
APP_ARM = {"arm": "zikelato_app", "label": "Zikelato as deployed (live app)", "model": "GPT-based (per the team's source: openai/gpt-6-astra)",
           "prompt_source": "the deployed app at app.zikelato.com, typed in through a browser"}


# ---- the deployed app, called on its own reply endpoint (guest mode, no key or login involved) ----
_FLAVOUR_ID = {"challenge": "tinker", "support": "reflect", "surprise": "spark", "connect": "express"}
ZK_URL = "https://app.zikelato.com/api/zk"
ZK_MIN_GAP = 2.0  # seconds between calls: a modest, capped rate on the team's own service
_zk_last = [0.0]
_zk_lock = __import__("threading").Lock()


def zk_post(payload, timeout=90):
    import requests, time
    with _zk_lock:  # one call at a time, spaced out
        wait = ZK_MIN_GAP - (time.time() - _zk_last[0])
        if wait > 0:
            time.sleep(wait)
        try:
            r = requests.post(ZK_URL, json=payload, timeout=timeout,
                              headers={"Origin": "https://app.zikelato.com", "User-Agent": "unstuckness-arena/0.1"})
        finally:
            _zk_last[0] = time.time()
    if r.status_code != 200:
        raise RuntimeError(f"app endpoint returned {r.status_code}: {r.text[:200]}")
    return r.json()


class ZikelatoAppEndpoint:
    """The live app's guide, turn by turn: reply to the student's answer, then the next guide question
    (one tutor turn, as the page shows them). Shapes observed from the app's own page on 2026-12-12.
    Approximated: the 'prepared' fallback question we send is from the team's source, not the deployed list."""
    info = {"arm": "zikelato_app", "label": "Zikelato as deployed (live app)",
            "model": "GPT-based (per the team's source: openai/gpt-6-astra)",
            "prompt_source": "the deployed app's own reply endpoint (POST /api/zk), guest mode, 'I'm stuck', one scoop, medium cup = 'Explore together'; first conversation typed through the page by hand"}
    total = 4

    def start(self, sc):
        import random, string
        self.sc = sc
        self.flavor = _FLAVOUR_ID[sc["scoop"]]
        self.sid = "".join(random.choice(string.ascii_lowercase + string.digits) for _ in range(8))
        self.history, self.n, self.question, self.raw = [], 0, None, []

    def _base(self):
        return {"session_id": self.sid, "idea": self.sc["idea"], "intent": "stuck", "flavor": self.flavor,
                "flavors": [self.flavor], "mode": "together"}

    def _ask(self):
        self.n += 1
        prepared = FLAVOURS[self.sc["scoop"]][1][(self.n - 1) % 3]
        d = zk_post(dict(self._base(), kind="activity", kind_of="question", prepared=prepared, n=self.n,
                         total=self.total, history=list(self.history), media_notes=[]))
        q = (d.get("activity") or {}).get("text") or prepared
        self.raw.append({"activity": d})
        self.history.append({"role": "ai", "text": q})
        self.question = q
        return q

    def reply(self, student_text):
        if self.question is None:      # the opening idea is entered on the start page; the guide then asks question 1
            return self._ask()
        d = zk_post(dict(self._base(), kind="reply", activity=self.question, answer=student_text, images=[],
                         history=list(self.history), media_notes=[]))
        rep = (d.get("reply") or "").strip()
        self.raw.append({"reply": d})
        self.history += [{"role": "me", "text": student_text}, {"role": "ai", "text": rep}]
        return rep + "\n\n" + self._ask()

    @property
    def guard_log(self):
        return None


ARMS[ZikelatoAppEndpoint.info["arm"]] = ZikelatoAppEndpoint
APP_ARM = ZikelatoAppEndpoint.info


# ---- the educator branch of the team app: its real TypeScript pipeline, one process per turn ----
# In the combined branch the app is the repository root, two folders above benchmarks/unstuckness/.
_ROOT_GUESS = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
EDU_REPO = os.environ.get("ZK_EDU_REPO") or (_ROOT_GUESS if os.path.exists(os.path.join(_ROOT_GUESS, "scripts", "unstuck-turn.ts")) else ".")
NODE = os.environ.get("ZK_NODE", "node")


def edu_call(req, timeout=420):
    last = None
    for _ in range(2):
        p = subprocess.run([NODE, "scripts/unstuck-turn.ts", "--backend=claude-cli"], input=json.dumps(req),
                           capture_output=True, text=True, encoding="utf-8", cwd=EDU_REPO, timeout=timeout)
        lines = [l for l in (p.stdout or "").splitlines() if l.strip().startswith("{")]
        if p.returncode == 0 and lines:
            return json.loads(lines[-1])
        last = (p.stderr or p.stdout)[-300:]
    raise RuntimeError(f"educator branch call failed: {last}")


class ZikelatoEducator:
    info = {"arm": "zikelato_educator", "label": "Zaha (branch built off Zikelato, run locally; not deployed)",
            "model": "Claude Sonnet (tutor), Claude Haiku (its leak judge)",
            "prompt_source": "branch educator-unstuck of the team repository, src/lib/tutor/unstuck.ts: the branch's own code running (wall and scoop chosen by its own diagnosis step)"}

    extra = {}

    def start(self, sc):
        self.problem, self.msgs, self.guard_log = sc["idea"], [], []
        d = edu_call({"kind": "diagnose", "consent": True, **self.extra, "problem": self.problem, "level": "undergrad",
                      "messages": [{"role": "student", "text": self.problem}]})
        self.wall, self.scoop = d.get("wall"), d.get("scoop")
        self.guard_log.append({"diagnosed_wall": self.wall, "diagnosed_scoop": self.scoop, "guarded": False, "fallback": False})

    def reply(self, student_text):
        self.msgs.append({"role": "student", "text": student_text})
        d = edu_call({"kind": "turn", "consent": True, **self.extra, "problem": self.problem, "level": "undergrad",
                      "messages": self.msgs, "wall": self.wall, "scoop": self.scoop})
        out = (d.get("reply") or "").strip()
        self.msgs.append({"role": "tutor", "text": out})
        self.guard_log.append({"tactics": d.get("tactics"), "guarded": bool(d.get("guarded")), "fallback": False,
                               "version": d.get("version"), "used": d.get("used"), "specialist": d.get("specialist")})
        return out


ARMS[ZikelatoEducator.info["arm"]] = ZikelatoEducator


def _edu_version(v, what):
    cls = type("ZikelatoEducator_" + v, (ZikelatoEducator,), {"extra": {"version": v},
               "info": dict(ZikelatoEducator.info, arm="zikelato_educator_" + v, label=f"Zaha {v} ({what})")})
    ARMS[cls.info["arm"]] = cls


_edu_version("v1", "no insight inside a question + 3 few-shot pairs")
_edu_version("v2", "v1 + router to specialists")
_edu_version("v3", "v1 + follow the student's own uncertainty")
_edu_version("v4", "v3 + student predicts first")
_edu_version("v5", "v4 + bridge back to the student's own strongest sentence")
_edu_version("v6", "next change")
