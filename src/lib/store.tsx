import { startAgainTest } from "./test-log";
import type React from "react";
import type { Reflection } from "./reflection";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { planRound, type AiMode, type CupSize, type FlavorId, type Intent, type PlannedActivity } from "./zikelato";

export type Step = "arrive" | "cup" | "flavors" | "review" | "create" | "recap";

export type CitedSource = { title: string; url: string; quote: string };
export type Msg = { id: string; role: "ai" | "me"; text: string; photos?: string[]; flavor?: FlavorId; note?: string; sources?: CitedSource[]; guideTopic?: string };

export type Recap = { started: string; explored: string; keep: string; surprised: string; next: string };

export type Session = {
  id: string;
  createdAt: number;
  plan: PlannedActivity[];
  pos: number; // index of current activity in plan
  completed: number; // spoonfuls (activities completed)
  round: number;
  roundStart: number; // plan index where the current round started
  awaitingNext: boolean; // replied to current activity, waiting to move on
  messages: Msg[];
  discoveries: string[];
  status: "active" | "paused" | "roundEnd" | "done";
  recap?: Recap;
  reflection?: Reflection;
  usedFlavors: FlavorId[];
};

export type IdeaMedia = { url: string; name: string; kind: "image" | "video" };
// ideaMedia holds in-memory object URLs only; it is stripped before anything is saved.
export type Order = { intent: Intent; idea: string; cup: CupSize | null; ai: AiMode | null; flavors: FlavorId[]; ideaMedia?: IdeaMedia[] };
export const stripOrder = ({ ideaMedia, ...o }: Order): Order => o;
export type PastOrder = { order: Order; session: Session; savedAt: number; finished: boolean };

type State = { step: Step; order: Order; session: Session | null; past: PastOrder[]; returnToCreate: boolean };

const KEY = "zikelato-prototype-v1";
const empty: State = {
  step: "arrive",
  order: { intent: null, idea: "", cup: null, ai: null, flavors: [] },
  session: null,
  past: [],
  returnToCreate: false,
};

const uid = () => Math.random().toString(36).slice(2, 10);

// Never persist raw images (object URLs are session-only anyway).
export const stripPhotos = (s: Session | null): Session | null =>
  s && { ...s, messages: s.messages.map(({ photos, ...m }) => (photos?.length ? { ...m, note: `${photos.length} photo(s) not stored` } : m)) };

type Ctx = State & {
  set: (fn: (s: State) => State) => void;
  go: (step: Step) => void;
  startSession: () => void;
  freeze: () => void;
  reopen: (id: string) => void;
  clearAll: () => void;
  newOrder: () => void;
};
// Keep one context instance across hot reloads so provider and consumers always match.
const g = globalThis as unknown as { __zkStoreCtx?: React.Context<Ctx | null> };
const C = (g.__zkStoreCtx ??= createContext<Ctx | null>(null));

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(empty);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setState({ ...empty, ...JSON.parse(raw) });
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    const toSave = { ...state, order: stripOrder(state.order), session: stripPhotos(state.session) };
    localStorage.setItem(KEY, JSON.stringify(toSave));
  }, [state, loaded]);

  const set = useCallback((fn: (s: State) => State) => setState(fn), []);
  const go = useCallback((step: Step) => {
    setState((s) => ({ ...s, step }));
    if (typeof window !== "undefined") window.scrollTo({ top: 0 });
  }, []);

  const startSession = () =>
    setState((s) => {
      const { cup, flavors } = s.order;
      if (!cup || !flavors.length) return s;
      if (s.session && s.returnToCreate) {
        // Changing flavors mid-session: keep everything, start a new round with the new mix.
        const ses = s.session;
        const plan = [...ses.plan.slice(0, ses.pos), ...planRound(flavors, cup, ses.round + 1)];
        return {
          ...s, step: "create", returnToCreate: false,
          session: { ...ses, plan, round: ses.round + 1, roundStart: ses.pos, status: "active", awaitingNext: false, usedFlavors: Array.from(new Set([...ses.usedFlavors, ...flavors])) },
        };
      }
      const session: Session = {
        id: uid(), createdAt: Date.now(), plan: planRound(flavors, cup, 0), pos: 0, completed: 0, round: 0, roundStart: 0,
        awaitingNext: false, messages: [], discoveries: [], status: "active", usedFlavors: [...flavors],
      };
      return { ...s, step: "create", session };
    });

  const upsertPast = (s: State, finished: boolean): PastOrder[] => {
    if (!s.session) return s.past;
    const entry: PastOrder = { order: stripOrder(s.order), session: stripPhotos(s.session)!, savedAt: Date.now(), finished };
    return [entry, ...s.past.filter((p) => p.session.id !== s.session!.id)];
  };

  const freeze = () => setState((s) => ({ ...s, past: upsertPast(s, s.session?.status === "done") }));

  const reopen = (id: string) =>
    setState((s) => {
      const p = s.past.find((x) => x.session.id === id);
      if (!p) return s;
      const done = p.session.status === "done";
      return { ...s, order: p.order, session: { ...p.session, status: done ? "done" : p.session.status === "paused" ? "active" : p.session.status }, step: done ? "recap" : "create" };
    });

  const clearAll = () => {
    localStorage.removeItem(KEY);
    setState(empty);
  };
  const newOrder = () => { startAgainTest(); setState((s) => ({ ...empty, past: upsertPast(s, s.session?.status === "done") })); };

  return <C.Provider value={{ ...state, set, go, startSession, freeze, reopen, clearAll, newOrder }}>{children}</C.Provider>;
}

export function useStore() {
  const c = useContext(C);
  if (!c) throw new Error("StoreProvider missing");
  return c;
}

export { uid };
