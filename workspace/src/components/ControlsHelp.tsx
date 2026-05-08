import { defaultKeymaps } from "@/game/input";

function Key({ children }: { children: string }) {
  return <span className="inline-flex min-w-6 items-center justify-center rounded border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[11px] text-white/80">{children}</span>;
}

function Row({ label, keys }: { label: string; keys: string[] }) {
  return (
    <div className="flex items-center gap-2">
      <div className="w-12 text-[11px] text-white/55">{label}</div>
      <div className="flex flex-wrap gap-1.5">
        {keys.map((k) => (
          <Key key={k}>{k}</Key>
        ))}
      </div>
    </div>
  );
}

function renderKey(code: string) {
  if (code.startsWith("Key")) return code.replace("Key", "");
  if (code === "ArrowLeft") return "←";
  if (code === "ArrowRight") return "→";
  if (code === "ArrowDown") return "↓";
  if (code === "Slash") return "/";
  if (code === "Period") return ".";
  return code;
}

export default function ControlsHelp() {
  const p1 = defaultKeymaps.p1;
  const p2 = defaultKeymaps.p2;

  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-white shadow-[0_30px_120px_rgba(0,0,0,0.35)] backdrop-blur">
      <div className="flex items-center justify-between gap-4">
        <div className="text-xs tracking-[0.28em] text-white/60">CONTROLS</div>
        <div className="text-[11px] text-white/40">同屏双人</div>
      </div>
      <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="space-y-2">
          <div className="text-[11px] text-white/70">P1</div>
          <Row label="移动" keys={[renderKey(p1.left), renderKey(p1.right)]} />
          <Row label="防御" keys={[renderKey(p1.block)]} />
          <Row label="攻击" keys={[renderKey(p1.attack)]} />
          <Row label="冲刺" keys={[renderKey(p1.dash)]} />
        </div>
        <div className="space-y-2">
          <div className="text-[11px] text-white/70">P2</div>
          <Row label="移动" keys={[renderKey(p2.left), renderKey(p2.right)]} />
          <Row label="防御" keys={[renderKey(p2.block)]} />
          <Row label="攻击" keys={[renderKey(p2.attack)]} />
          <Row label="冲刺" keys={[renderKey(p2.dash)]} />
        </div>
      </div>
      <div className="mt-3 text-[11px] leading-relaxed text-white/45">
        防御可减伤；冲刺用于拉扯距离；攻击命中会击退。
      </div>
    </div>
  );
}

