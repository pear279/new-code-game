export type PlayerId = "p1" | "p2";

export type Facing = -1 | 1;

export type PlayerState =
  | "idle"
  | "move"
  | "block"
  | "dash"
  | "attack_windup"
  | "attack_active"
  | "attack_recover"
  | "hitstun"
  | "ko";

export type Vec2 = { x: number; y: number };

export type InputSnapshot = {
  left: boolean;
  right: boolean;
  block: boolean;
  attackPressed: boolean;
  dashPressed: boolean;
};

export type PlayerSim = {
  id: PlayerId;
  name: string;
  hp: number;
  pos: Vec2;
  vel: Vec2;
  facing: Facing;
  state: PlayerState;
  stateT: number;
  cooldowns: {
    attack: number;
    dash: number;
  };
  meta: {
    attackHit: boolean;
    hitFlash: number;
  };
};

export type HitSpark = { x: number; y: number; t: number; dir: Facing };

export type MatchSim = {
  time: number;
  arena: { w: number; h: number; floorY: number };
  players: Record<PlayerId, PlayerSim>;
  prevHp: Record<PlayerId, number>;
  fx: {
    shake: number;
    spark: HitSpark | null;
  };
};
