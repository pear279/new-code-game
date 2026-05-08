import type { MatchSim, PlayerSim } from "@/game/types";
import { GAME_H, GAME_W } from "@/game/constants";
import { animFrame, palettes, type Palette } from "@/game/sprites";

function spriteColor(ch: string, pal: Palette) {
  if (ch === "d") return pal.dark;
  if (ch === "a") return pal.main;
  if (ch === "b") return pal.accent;
  if (ch === "c") return pal.glow;
  if (ch === "e") return pal.steel;
  return null;
}

function drawSprite(ctx: CanvasRenderingContext2D, sprite: string[], x: number, y: number, scale: number, pal: Palette, tint: string | null) {
  for (let row = 0; row < sprite.length; row++) {
    const line = sprite[row];
    for (let col = 0; col < line.length; col++) {
      const ch = line[col];
      if (ch === ".") continue;
      const base = spriteColor(ch, pal);
      if (!base) continue;
      ctx.fillStyle = tint ?? base;
      ctx.fillRect(x + col * scale, y + row * scale, scale, scale);
    }
  }
}

function drawMech(ctx: CanvasRenderingContext2D, p: PlayerSim, simTime: number) {
  const pal = palettes[p.id];
  const scale = 2;
  const sprite = animFrame(p, simTime);
  const w = sprite[0].length * scale;
  const h = sprite.length * scale;
  const x = Math.round(p.pos.x - w / 2);
  const y = Math.round(p.pos.y - h);
  const tint = p.meta.hitFlash > 0 ? pal.hit : null;

  ctx.save();
  if (p.facing === -1) {
    ctx.translate(x + w, 0);
    ctx.scale(-1, 1);
    drawSprite(ctx, sprite, 0, y, scale, pal, tint);
  } else {
    drawSprite(ctx, sprite, x, y, scale, pal, tint);
  }
  ctx.restore();

  if (p.state === "dash") {
    ctx.fillStyle = pal.glow;
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(Math.round(p.pos.x - p.facing * (10 + i * 3)), Math.round(p.pos.y - 10 - i * 2), 1, 1);
    }
  }

  if (p.state === "attack_active") {
    ctx.fillStyle = pal.glow;
    const sx = Math.round(p.pos.x + p.facing * 18);
    const sy = Math.round(p.pos.y - 18);
    ctx.fillRect(sx, sy, 8, 1);
    ctx.fillRect(sx + p.facing * 2, sy + 2, 10, 1);
    ctx.fillRect(sx + p.facing * 4, sy + 4, 12, 1);
  }
}

function drawBackground(ctx: CanvasRenderingContext2D, time: number) {
  ctx.fillStyle = "#070a12";
  ctx.fillRect(0, 0, GAME_W, GAME_H);

  ctx.fillStyle = "rgba(14,165,233,0.08)";
  for (let x = 0; x < GAME_W; x += 16) ctx.fillRect(x, 0, 1, GAME_H);
  for (let y = 0; y < GAME_H; y += 16) ctx.fillRect(0, y, GAME_W, 1);

  ctx.fillStyle = "rgba(251,113,133,0.06)";
  const scanY = Math.floor((time * 24) % GAME_H);
  ctx.fillRect(0, scanY, GAME_W, 1);

  ctx.fillStyle = "#0b1220";
  ctx.fillRect(0, 148, GAME_W, GAME_H - 148);

  ctx.fillStyle = "rgba(165,243,252,0.08)";
  for (let x = 0; x < GAME_W; x += 8) {
    const y = 148 + (x % 16 === 0 ? 2 : 3);
    ctx.fillRect(x, y, 6, 1);
  }

  ctx.fillStyle = "rgba(148,163,184,0.16)";
  ctx.fillRect(16, 147, GAME_W - 32, 1);
}

export function renderFrame(ctx: CanvasRenderingContext2D, sim: MatchSim) {
  const shake = sim.fx.shake > 0 ? Math.sin(sim.time * 70) * 2 * (sim.fx.shake / 0.12) : 0;
  ctx.save();
  ctx.translate(Math.round(shake), 0);
  drawBackground(ctx, sim.time);
  drawMech(ctx, sim.players.p1, sim.time);
  drawMech(ctx, sim.players.p2, sim.time);

  if (sim.fx.spark) {
    const pal = sim.fx.spark.dir === 1 ? palettes.p1 : palettes.p2;
    const t = sim.fx.spark.t / 0.18;
    ctx.fillStyle = pal.glow;
    const x = Math.round(sim.fx.spark.x);
    const y = Math.round(sim.fx.spark.y);
    ctx.fillRect(x, y, 2, 2);
    ctx.fillStyle = pal.steel;
    ctx.fillRect(x + 2, y - 1, 1, 1);
    ctx.fillRect(x - 2, y + 1, 1, 1);
    ctx.fillStyle = `rgba(251,113,133,${0.4 * t})`;
    ctx.fillRect(x - 5, y - 3, 10, 6);
  }

  ctx.restore();
}
