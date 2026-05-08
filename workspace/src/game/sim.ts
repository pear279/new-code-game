import {
  ATTACK_ACTIVE,
  ATTACK_COOLDOWN,
  ATTACK_DAMAGE,
  ATTACK_RECOVER,
  ATTACK_WINDUP,
  BLOCK_MULTIPLIER,
  BLOCKSTUN_TIME,
  DASH_COOLDOWN,
  DASH_SPEED,
  DASH_TIME,
  FLOOR_Y,
  GAME_H,
  GAME_W,
  HIT_FLASH_TIME,
  HITSTUN_TIME,
  KNOCKBACK_BLOCK,
  KNOCKBACK_HIT,
  MOVE_SPEED,
  PLAYER_H,
  PLAYER_W,
  SHAKE_TIME,
  SPARK_TIME,
} from "@/game/constants";
import type { Facing, InputSnapshot, MatchSim, PlayerId, PlayerSim, PlayerState, Vec2 } from "@/game/types";

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function aabb(a: { x: number; y: number; w: number; h: number }, b: { x: number; y: number; w: number; h: number }) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function approach(v: number, target: number, amount: number) {
  if (v < target) return Math.min(target, v + amount);
  if (v > target) return Math.max(target, v - amount);
  return v;
}

function bodyBox(p: PlayerSim) {
  return { x: p.pos.x - PLAYER_W / 2, y: p.pos.y - PLAYER_H, w: PLAYER_W, h: PLAYER_H };
}

function attackBox(attacker: PlayerSim) {
  const box = bodyBox(attacker);
  const reach = 18;
  const w = 18;
  const h = 16;
  const x = attacker.facing === 1 ? box.x + box.w + (reach - 2) : box.x - reach - w + 2;
  const y = box.y + 8;
  return { x, y, w, h };
}

export function createMatchSim(): MatchSim {
  const p1: PlayerSim = {
    id: "p1",
    name: "P1",
    hp: 100,
    pos: { x: 90, y: FLOOR_Y },
    vel: { x: 0, y: 0 },
    facing: 1,
    state: "idle",
    stateT: 0,
    cooldowns: { attack: 0, dash: 0 },
    meta: { attackHit: false, hitFlash: 0 },
  };

  const p2: PlayerSim = {
    id: "p2",
    name: "P2",
    hp: 100,
    pos: { x: 230, y: FLOOR_Y },
    vel: { x: 0, y: 0 },
    facing: -1,
    state: "idle",
    stateT: 0,
    cooldowns: { attack: 0, dash: 0 },
    meta: { attackHit: false, hitFlash: 0 },
  };

  return {
    time: 0,
    arena: { w: GAME_W, h: GAME_H, floorY: FLOOR_Y },
    players: { p1, p2 },
    prevHp: { p1: p1.hp, p2: p2.hp },
    fx: { shake: 0, spark: null },
  };
}

export type StepResult = {
  hpChanged: Array<{ id: PlayerId; hp: number }>;
  winner: PlayerId | null;
};

function canAct(state: PlayerState) {
  return state === "idle" || state === "move";
}

function setState(p: PlayerSim, next: PlayerState) {
  if (p.state === next) return;
  p.state = next;
  p.stateT = 0;
  p.meta.attackHit = false;
}

function reduceCooldowns(p: PlayerSim, dt: number) {
  p.cooldowns.attack = Math.max(0, p.cooldowns.attack - dt);
  p.cooldowns.dash = Math.max(0, p.cooldowns.dash - dt);
}

function readMove(input: InputSnapshot) {
  const dir = (input.left ? -1 : 0) + (input.right ? 1 : 0);
  if (dir < 0) return -1 as Facing;
  if (dir > 0) return 1 as Facing;
  return 0;
}

function applyArena(p: PlayerSim) {
  const left = 16 + PLAYER_W / 2;
  const right = GAME_W - 16 - PLAYER_W / 2;
  p.pos.x = clamp(p.pos.x, left, right);
}

function resolveOverlap(a: PlayerSim, b: PlayerSim) {
  const ab = bodyBox(a);
  const bb = bodyBox(b);
  if (!aabb(ab, bb)) return;
  const overlap = Math.min(ab.x + ab.w - bb.x, bb.x + bb.w - ab.x);
  const push = overlap / 2 + 0.01;
  if (a.pos.x < b.pos.x) {
    a.pos.x -= push;
    b.pos.x += push;
  } else {
    a.pos.x += push;
    b.pos.x -= push;
  }
  applyArena(a);
  applyArena(b);
}

function stepPlayer(p: PlayerSim, input: InputSnapshot, dt: number) {
  reduceCooldowns(p, dt);
  p.meta.hitFlash = Math.max(0, p.meta.hitFlash - dt);

  const dir = readMove(input);
  const wantsMove = dir !== 0;

  if (p.state === "ko") {
    p.vel.x = approach(p.vel.x, 0, 1200 * dt);
    return;
  }

  if (p.state === "hitstun") {
    if (p.stateT >= HITSTUN_TIME) setState(p, "idle");
  }

  if (p.state === "dash") {
    if (p.stateT >= DASH_TIME) setState(p, "idle");
  }

  if (p.state === "attack_windup") {
    if (p.stateT >= ATTACK_WINDUP) setState(p, "attack_active");
  }

  if (p.state === "attack_active") {
    if (p.stateT >= ATTACK_ACTIVE) setState(p, "attack_recover");
  }

  if (p.state === "attack_recover") {
    if (p.stateT >= ATTACK_RECOVER) setState(p, "idle");
  }

  if (p.state === "block") {
    if (!input.block) setState(p, "idle");
  }

  if (canAct(p.state)) {
    if (input.block) setState(p, "block");
  }

  if (canAct(p.state)) {
    if (input.dashPressed && p.cooldowns.dash <= 0) {
      setState(p, "dash");
      p.cooldowns.dash = DASH_COOLDOWN;
      const dashDir = dir !== 0 ? dir : p.facing;
      p.vel.x = dashDir * DASH_SPEED;
    }
  }

  if (canAct(p.state)) {
    if (input.attackPressed && p.cooldowns.attack <= 0) {
      setState(p, "attack_windup");
      p.cooldowns.attack = ATTACK_COOLDOWN;
      p.vel.x = approach(p.vel.x, 0, 1800 * dt);
    }
  }

  if (p.state === "idle" || p.state === "move") {
    const targetVx = wantsMove ? dir * MOVE_SPEED : 0;
    p.vel.x = approach(p.vel.x, targetVx, (wantsMove ? 1200 : 1500) * dt);
    setState(p, wantsMove ? "move" : "idle");
  }

  if (p.state === "block") {
    p.vel.x = approach(p.vel.x, 0, 2400 * dt);
  }

  if (p.state === "attack_windup" || p.state === "attack_active" || p.state === "attack_recover") {
    p.vel.x = approach(p.vel.x, 0, 1600 * dt);
  }
}

function syncFacing(a: PlayerSim, b: PlayerSim) {
  const f1: Facing = a.pos.x <= b.pos.x ? 1 : -1;
  a.facing = f1;
  b.facing = (f1 * -1) as Facing;
}

function applyHit(sim: MatchSim, attacker: PlayerSim, defender: PlayerSim) {
  if (defender.hp <= 0) return { hit: false, hpChange: 0 };
  const atk = attackBox(attacker);
  const def = bodyBox(defender);
  if (!aabb(atk, def)) return { hit: false, hpChange: 0 };
  if (attacker.meta.attackHit) return { hit: false, hpChange: 0 };
  attacker.meta.attackHit = true;

  const isBlocking = defender.state === "block" && (attacker.facing === 1 ? defender.pos.x > attacker.pos.x : defender.pos.x < attacker.pos.x);
  const raw = ATTACK_DAMAGE;
  const dmg = Math.max(1, Math.round(raw * (isBlocking ? BLOCK_MULTIPLIER : 1)));
  defender.hp = clamp(defender.hp - dmg, 0, 100);
  defender.meta.hitFlash = HIT_FLASH_TIME;

  const kb = isBlocking ? KNOCKBACK_BLOCK : KNOCKBACK_HIT;
  defender.vel.x += attacker.facing * kb;

  setState(defender, defender.hp <= 0 ? "ko" : "hitstun");
  if (isBlocking && defender.state === "hitstun") defender.stateT = HITSTUN_TIME - BLOCKSTUN_TIME;

  sim.fx.shake = SHAKE_TIME;
  sim.fx.spark = { x: atk.x + atk.w / 2, y: atk.y + atk.h / 2, t: SPARK_TIME, dir: attacker.facing };
  return { hit: true, hpChange: dmg };
}

export function stepMatch(sim: MatchSim, inputs: Record<PlayerId, InputSnapshot>, dt: number): StepResult {
  sim.time += dt;
  sim.fx.shake = Math.max(0, sim.fx.shake - dt);
  if (sim.fx.spark) {
    sim.fx.spark.t -= dt;
    if (sim.fx.spark.t <= 0) sim.fx.spark = null;
  }

  const p1 = sim.players.p1;
  const p2 = sim.players.p2;

  syncFacing(p1, p2);

  stepPlayer(p1, inputs.p1, dt);
  stepPlayer(p2, inputs.p2, dt);

  p1.stateT += dt;
  p2.stateT += dt;

  if (p1.state === "attack_active") applyHit(sim, p1, p2);
  if (p2.state === "attack_active") applyHit(sim, p2, p1);

  p1.pos.x += p1.vel.x * dt;
  p2.pos.x += p2.vel.x * dt;

  p1.vel.x = approach(p1.vel.x, 0, 300 * dt);
  p2.vel.x = approach(p2.vel.x, 0, 300 * dt);

  applyArena(p1);
  applyArena(p2);
  resolveOverlap(p1, p2);

  let winner: PlayerId | null = null;
  if (p1.hp <= 0) winner = "p2";
  else if (p2.hp <= 0) winner = "p1";

  const hpChanged: Array<{ id: PlayerId; hp: number }> = [];
  if (sim.prevHp.p1 !== p1.hp) hpChanged.push({ id: "p1", hp: p1.hp });
  if (sim.prevHp.p2 !== p2.hp) hpChanged.push({ id: "p2", hp: p2.hp });
  sim.prevHp.p1 = p1.hp;
  sim.prevHp.p2 = p2.hp;

  return { hpChanged, winner };
}
