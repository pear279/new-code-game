import { useEffect, useMemo, useRef, useState } from "react";
import { GAME_H, GAME_W } from "@/game/constants";
import { defaultKeymaps, useKeyboardInput } from "@/game/input";
import { renderFrame } from "@/game/render";
import { createMatchSim, stepMatch } from "@/game/sim";
import type { InputSnapshot, MatchSim, PlayerId } from "@/game/types";
import { useMatchStore } from "@/stores/useMatchStore";

function makeInputSnapshot(id: PlayerId, keys: typeof defaultKeymaps, input: ReturnType<typeof useKeyboardInput>): InputSnapshot {
  const km = keys[id];
  return {
    left: input.isDown(km.left),
    right: input.isDown(km.right),
    block: input.isDown(km.block),
    attackPressed: input.wasPressed(km.attack),
    dashPressed: input.wasPressed(km.dash),
  };
}

function computeScale(containerW: number, containerH: number) {
  const s = Math.floor(Math.min(containerW / GAME_W, containerH / GAME_H));
  return Math.max(1, Math.min(6, s));
}

export default function GameCanvas() {
  const status = useMatchStore((s) => s.status);
  const end = useMatchStore((s) => s.end);
  const setHp = useMatchStore((s) => s.setHp);
  const input = useKeyboardInput();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const simRef = useRef<MatchSim | null>(null);
  const [scale, setScale] = useState(3);

  const keys = useMemo(() => defaultKeymaps, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const rect = el.getBoundingClientRect();
      setScale(computeScale(rect.width, rect.height));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (status === "ready") simRef.current = createMatchSim();
    if (status === "running") simRef.current = createMatchSim();
  }, [status]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;

    let raf = 0;
    let last = performance.now();
    let acc = 0;
    const fixed = 1 / 60;

    const tick = (now: number) => {
      const sim = simRef.current ?? createMatchSim();
      simRef.current = sim;

      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      acc += dt;

      if (status === "running") {
        const baseInputs: Record<PlayerId, InputSnapshot> = {
          p1: makeInputSnapshot("p1", keys, input),
          p2: makeInputSnapshot("p2", keys, input),
        };
        input.consumeFrame();

        while (acc >= fixed) {
          const res = stepMatch(sim, baseInputs, fixed);
          for (const h of res.hpChanged) setHp(h.id, h.hp);
          if (res.winner) end(res.winner);
          acc -= fixed;
          baseInputs.p1.attackPressed = false;
          baseInputs.p1.dashPressed = false;
          baseInputs.p2.attackPressed = false;
          baseInputs.p2.dashPressed = false;
        }
      } else {
        input.consumeFrame();
        acc = 0;
      }

      renderFrame(ctx, sim);
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [end, input, keys, setHp, status]);

  return (
    <div ref={containerRef} className="relative w-full h-full flex items-center justify-center">
      <canvas
        ref={canvasRef}
        width={GAME_W}
        height={GAME_H}
        className="pixelated rounded-xl border border-white/10 shadow-[0_30px_120px_rgba(0,0,0,0.65)]"
        style={{ width: GAME_W * scale, height: GAME_H * scale }}
      />
    </div>
  );
}
