import { useMatchStore } from "@/stores/useMatchStore";
import { cn } from "@/lib/utils";

function Bar({ value, color }: { value: number; color: string }) {
  return (
    <div className="h-4 w-44 rounded-sm bg-black/50 border border-white/10 overflow-hidden">
      <div className="h-full transition-[width] duration-150" style={{ width: `${value}%`, background: color }} />
    </div>
  );
}

export default function Hud() {
  const hp = useMatchStore((s) => s.hp);
  const status = useMatchStore((s) => s.status);
  const winner = useMatchStore((s) => s.winner);

  return (
    <div className="pointer-events-none absolute inset-x-0 top-4 flex items-start justify-between px-6">
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <div className="text-xs tracking-[0.25em] text-white/70">P1</div>
          <Bar value={hp.p1} color="linear-gradient(90deg,#2dd4bf,#0ea5e9)" />
        </div>
      </div>

      <div className="flex flex-col items-end gap-2">
        <div className="flex items-center gap-3">
          <Bar value={hp.p2} color="linear-gradient(90deg,#fb7185,#f59e0b)" />
          <div className="text-xs tracking-[0.25em] text-white/70">P2</div>
        </div>
      </div>

      <div
        className={cn(
          "absolute left-1/2 top-12 -translate-x-1/2 rounded-lg border border-white/10 bg-black/55 px-5 py-3 text-center text-sm text-white shadow-[0_30px_120px_rgba(0,0,0,0.55)] backdrop-blur transition-opacity duration-200",
          status === "ended" ? "opacity-100" : "opacity-0"
        )}
      >
        {winner ? `${winner.toUpperCase()} 胜利` : "对局结束"}
      </div>
    </div>
  );
}
