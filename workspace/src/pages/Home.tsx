import ControlsHelp from "@/components/ControlsHelp";
import GameCanvas from "@/components/GameCanvas";
import Hud from "@/components/Hud";
import { useMatchStore } from "@/stores/useMatchStore";

export default function Home() {
  const status = useMatchStore((s) => s.status);
  const start = useMatchStore((s) => s.start);
  const reset = useMatchStore((s) => s.reset);

  return (
    <div className="min-h-screen bg-[#070a12] text-white">
      <div className="mx-auto max-w-6xl px-6 py-10">
        <div className="flex flex-col gap-8">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <div>
              <div className="text-[11px] tracking-[0.42em] text-white/55">PIXEL MECH DUEL</div>
              <h1 className="mt-3 text-3xl font-semibold tracking-tight">像素风机甲对战 Demo</h1>
              <div className="mt-2 max-w-xl text-sm leading-relaxed text-white/55">
                同屏双人对战：移动、攻击、防御与冲刺。把对方血量打到 0 即获胜。
              </div>
            </div>
            <div className="flex items-center gap-3">
              {status !== "running" ? (
                <button
                  onClick={() => start()}
                  className="rounded-lg border border-white/10 bg-white/5 px-5 py-2.5 text-sm font-medium text-white shadow-[0_18px_60px_rgba(0,0,0,0.55)] transition hover:bg-white/10 active:scale-[0.99]"
                >
                  {status === "ended" ? "再来一局" : "开始对战"}
                </button>
              ) : (
                <button
                  onClick={() => reset()}
                  className="rounded-lg border border-white/10 bg-white/5 px-5 py-2.5 text-sm font-medium text-white/80 shadow-[0_18px_60px_rgba(0,0,0,0.55)] transition hover:bg-white/10 active:scale-[0.99]"
                >
                  结束并重置
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px]">
            <div className="relative rounded-2xl border border-white/10 bg-white/[0.02] p-4 shadow-[0_40px_160px_rgba(0,0,0,0.65)]">
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl bg-black/30">
                <GameCanvas />
                <Hud />
              </div>
              <div className="mt-3 flex items-center justify-between text-[11px] text-white/40">
                <div>像素逻辑分辨率：320×180（整数倍缩放）</div>
                <div>{status === "running" ? "对战中" : status === "ended" ? "已结束" : "准备就绪"}</div>
              </div>
            </div>

            <div className="space-y-6">
              <ControlsHelp />
              <div className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-[11px] leading-relaxed text-white/45">
                建议两名玩家分别使用键盘左侧与右侧区域；若浏览器抢焦点，先点击画面再按键。
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
