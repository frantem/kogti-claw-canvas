import type { CSSProperties } from "react";
import { PawPrint } from "lucide-react";
import { REWARDS, STAMPS_PER_ROUND } from "@/lib/loyalty";
import { cn } from "@/lib/utils";

const TILTS = [-8, 5, -3, 9, -6, 4, -10, 7, -4, 6];
const SPARKS = [0, 45, 90, 135, 180, 225, 270, 315];

interface StampCardProps {
  name: string;
  /** Stamps to draw, 0–10. */
  stamps: number;
  /** 1-based slot that has just been stamped and should animate. */
  fresh?: number | null;
  round?: number;
  className?: string;
}

const StampCard = ({ name, stamps, fresh = null, round = 1, className }: StampCardProps) => (
  <div
    className={cn(
      "relative rounded-[28px] bg-gradient-to-br from-tropical-gold/80 via-tropical-gold/10 to-tropical-gold/50 p-px shadow-[0_30px_60px_-24px_hsl(var(--tropical-dark)),0_0_60px_-20px_hsl(var(--tropical-gold)/0.35)]",
      fresh && "animate-card-thud",
      className,
    )}
  >
    <div className="relative overflow-hidden rounded-[27px] bg-gradient-to-br from-tropical-green-light via-tropical-green to-tropical-dark px-5 pb-6 pt-5">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-tropical-gold/20 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 w-1/3 animate-sheen bg-gradient-to-r from-transparent via-tropical-cream/10 to-transparent"
      />

      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-brasika text-4xl lowercase leading-none tracking-[0.08em] text-tropical-cream">kogti</p>
          <p className="mt-2 truncate text-[0.7rem] font-medium uppercase tracking-[0.28em] text-tropical-cream/60">
            {name}
          </p>
        </div>
        <span className="shrink-0 rounded-full border border-tropical-gold/30 bg-tropical-dark/40 px-3 py-1 text-[0.65rem] font-medium uppercase tracking-[0.2em] text-tropical-gold backdrop-blur-sm">
          {round > 1 ? `Круг ${round}` : "Карта гостя"}
        </span>
      </div>

      <ol className="relative mt-6 grid grid-cols-5 gap-2.5" aria-label={`Отмечено визитов: ${stamps} из ${STAMPS_PER_ROUND}`}>
        {Array.from({ length: STAMPS_PER_ROUND }, (_, i) => {
          const slot = i + 1;
          const filled = slot <= stamps;
          const reward = REWARDS[slot];
          const isFresh = fresh === slot;
          return (
            <li key={slot} className="relative aspect-square">
              <div
                className={cn(
                  "flex h-full w-full items-center justify-center rounded-full border text-[0.7rem] font-medium tabular-nums",
                  reward
                    ? "border-tropical-gold/70 bg-tropical-gold/10 font-semibold text-tropical-gold"
                    : "border-dashed border-tropical-cream/25 bg-tropical-cream/5 text-tropical-cream/40",
                )}
              >
                {reward ? `−${reward}%` : slot}
              </div>

              {filled && (
                <div
                  style={{ "--stamp-tilt": `${TILTS[i]}deg`, transform: `rotate(${TILTS[i]}deg)` } as CSSProperties}
                  className={cn(
                    "absolute inset-0 flex items-center justify-center rounded-full bg-gradient-to-br from-tropical-gold-light to-tropical-gold text-tropical-dark shadow-[0_6px_16px_-4px_hsl(var(--tropical-gold)/0.7),inset_0_1px_0_hsl(var(--tropical-cream)/0.8)]",
                    isFresh && "animate-stamp-in",
                  )}
                >
                  {reward ? (
                    <span className="text-[0.72rem] font-bold tracking-tight">−{reward}%</span>
                  ) : (
                    <PawPrint className="h-[46%] w-[46%]" strokeWidth={2.2} />
                  )}
                </div>
              )}

              {isFresh && (
                <>
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 animate-stamp-ring rounded-full border-2 border-tropical-gold"
                  />
                  {SPARKS.map((angle) => (
                    <span
                      key={angle}
                      aria-hidden
                      style={{ "--spark-angle": `${angle}deg` } as CSSProperties}
                      className="pointer-events-none absolute left-1/2 top-1/2 -ml-[3px] -mt-[3px] h-1.5 w-1.5 animate-stamp-spark rounded-full bg-tropical-gold-light shadow-[0_0_8px_hsl(var(--tropical-gold))]"
                    />
                  ))}
                </>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  </div>
);

export default StampCard;
