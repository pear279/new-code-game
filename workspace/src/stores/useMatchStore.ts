import { create } from "zustand";

export type MatchStatus = "ready" | "running" | "ended";
export type PlayerId = "p1" | "p2";

type MatchState = {
  status: MatchStatus;
  winner: PlayerId | null;
  hp: Record<PlayerId, number>;
  start: () => void;
  reset: () => void;
  setHp: (player: PlayerId, hp: number) => void;
  end: (winner: PlayerId) => void;
};

const initialHp = 100;

export const useMatchStore = create<MatchState>((set) => ({
  status: "ready",
  winner: null,
  hp: { p1: initialHp, p2: initialHp },
  start: () => set({ status: "running", winner: null, hp: { p1: initialHp, p2: initialHp } }),
  reset: () => set({ status: "ready", winner: null, hp: { p1: initialHp, p2: initialHp } }),
  setHp: (player, hp) => set((s) => ({ hp: { ...s.hp, [player]: Math.max(0, Math.min(initialHp, hp)) } })),
  end: (winner) => set({ status: "ended", winner }),
}));
