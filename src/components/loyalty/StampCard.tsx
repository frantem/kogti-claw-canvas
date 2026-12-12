import { useEffect, useMemo, useRef, type CSSProperties } from "react";
import { PawPrint } from "lucide-react";
import { REWARDS, STAMPS_PER_ROUND } from "@/lib/loyalty";
import { STAMP_IMPACT_MS } from "@/lib/loyaltyEffects";
import { cn } from "@/lib/utils";

const TILTS = [-8, 5, -3, 9, -6, 4, -10, 7, -4, 6];
const SPARK_TONES = ["bg-brand", "bg-gold", "bg-peach", "bg-rosegold-light"];
const STAR = "polygon(50% 0, 61% 39%, 100% 50%, 61% 61%, 50% 100%, 39% 61%, 0 50%, 39% 39%)";
const SPARK_COUNT = 12;
const between = (min: number, max: number) => min + Math.random() * (max - min);

interface StampCardProps {
  name: string;
  /** Stamps to draw, 0–10. */
  stamps: number;
  /** 1-based slot that has just been stamped and should animate. */
  fresh?: number | null;
  /** Changes with every new stamp, so the animation plays again. */
  burstKey?: number | string;
  /** Called at the moment the stamp hits the card, with the stamp's slot element. */
  onImpact?: (slot: HTMLElement | null) => void;
  round?: number;
  className?: string;
}

const StampCard = ({ name, stamps, fresh = null, burstKey, onImpact, round = 1, className }: StampCardProps) => {
  const freshRef = useRef<HTMLLIElement>(null);
  const impactRef = useRef(onImpact);
  impactRef.current = onImpact;

  useEffect(() => {
    if (!fresh) return;
    const timer = window.setTimeout(() => impactRef.current?.(freshRef.current), STAMP_IMPACT_MS);
    return () => window.clearTimeout(timer);
  }, [fresh, burstKey]);

  // Every stamp lands a little differently: its own swing and its own scatter of sparks.
  const motion = useMemo(
    () => ({
      swing: (Math.random() < 0.5 ? -1 : 1) * between(14, 28),
      sparks: Array.from({ length: SPARK_COUNT }, (_, i) => ({
        angle: (360 / SPARK_COUNT) * i + between(-13, 13),
        distance: between(30, 60),
        size: between(4, 9),
        delay: STAMP_IMPACT_MS + between(0, 90),
        star: i % 3 === 0,
        tone: SPARK_TONES[i % SPARK_TONES.length],
      })),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [fresh, burstKey],
  );

  return (
    <div className={cn("relative", className)}>
      {fresh && (
        <span
          key={`glow-${burstKey}`}
          aria-hidden
          className="pointer-events-none absolute -inset-4 animate-card-glow rounded-[44px] bg-gradient-to-br from-gold via-peach to-brand blur-2xl motion-reduce:hidden"
        />
      )}
      <div
        key={burstKey}
        className={cn(
          "relative rounded-[28px] bg-gradient-to-br from-rosegold/70 via-apricot/20 to-brand/60 p-px shadow-[0_30px_60px_-24px_hsl(var(--foreground)/0.22),0_0_60px_-20px_hsl(var(--brand)/0.25)]",
          fresh && "animate-card-pop will-change-transform motion-reduce:animate-none",
        )}
      >
        <div className="relative overflow-hidden rounded-[27px] bg-gradient-to-br from-cream via-background to-secondary px-5 pb-6 pt-5">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-brand/20 blur-3xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-0 w-1/3 animate-sheen bg-gradient-to-r from-transparent via-cream/60 to-transparent"
          />
          {fresh && (
            <div
              aria-hidden
              className="pointer-events-none absolute inset-y-0 left-0 w-1/2 animate-card-flash bg-gradient-to-r from-transparent via-gold/45 to-transparent motion-reduce:hidden"
            />
          )}

          <div className="relative flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-brasika text-4xl lowercase leading-none tracking-[0.08em] text-foreground">kogti</p>
              <p className="mt-2 truncate text-[0.7rem] font-medium uppercase tracking-[0.28em] text-foreground/60">
                {name}
              </p>
            </div>
            <span className="shrink-0 rounded-full border border-brand/30 bg-cream/70 px-3 py-1 text-[0.65rem] font-medium uppercase tracking-[0.2em] text-brand backdrop-blur-sm">
              {round > 1 ? `Круг ${round}` : "Карта гостя"}
            </span>
          </div>

          <ol
            className="relative mt-6 grid grid-cols-5 gap-2.5"
            aria-label={`Отмечено визитов: ${stamps} из ${STAMPS_PER_ROUND}`}
          >
            {Array.from({ length: STAMPS_PER_ROUND }, (_, i) => {
              const slot = i + 1;
              const filled = slot <= stamps;
              const reward = REWARDS[slot];
              const isFresh = fresh === slot;
              // Empty slots light up one after another once the stamp has landed.
              const shimmerDelay = fresh && !filled ? `${STAMP_IMPACT_MS + 250 + (slot - stamps - 1) * 75}ms` : null;
              return (
                <li key={slot} ref={isFresh ? freshRef : undefined} className={cn("relative aspect-square", isFresh && "z-10")}>
                  <div
                    style={shimmerDelay ? { animationDelay: shimmerDelay } : undefined}
                    className={cn(
                      "flex h-full w-full items-center justify-center rounded-full border text-[0.7rem] font-medium tabular-nums",
                      reward
                        ? "border-brand/70 bg-brand/10 font-semibold text-brand"
                        : "border-dashed border-rosegold/35 bg-secondary/45 text-muted-foreground/70",
                      shimmerDelay && "animate-slot-shimmer motion-reduce:animate-none",
                    )}
                  >
                    {reward ? `−${reward}%` : slot}
                  </div>
                  {shimmerDelay && (
                    <span
                      aria-hidden
                      style={{ animationDelay: shimmerDelay }}
                      className="pointer-events-none absolute inset-0 animate-slot-glint rounded-full bg-gradient-to-br from-gold/80 via-cream/70 to-transparent motion-reduce:hidden"
                    />
                  )}

                  {isFresh && (
                    <span
                      aria-hidden
                      className="pointer-events-none absolute -inset-1.5 animate-stamp-glow rounded-full bg-gradient-to-br from-gold to-brand blur-md motion-reduce:hidden"
                    />
                  )}

                  {filled && (
                    <div
                      style={
                        {
                          "--stamp-tilt": `${TILTS[i]}deg`,
                          "--stamp-swing": `${motion.swing}deg`,
                          transform: `rotate(${TILTS[i]}deg)`,
                        } as CSSProperties
                      }
                      className={cn(
                        "absolute inset-0 flex items-center justify-center rounded-full bg-gradient-to-br from-rosegold-light via-peach to-brand text-primary-foreground shadow-[0_6px_16px_-4px_hsl(var(--brand)/0.35),inset_0_1px_0_hsl(var(--cream)/0.8)]",
                        isFresh && "animate-stamp-in will-change-transform motion-reduce:animate-none",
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
                        className="pointer-events-none absolute inset-0 animate-stamp-ring rounded-full border-2 border-brand motion-reduce:hidden"
                      />
                      <span
                        aria-hidden
                        className="pointer-events-none absolute inset-0 animate-stamp-ring rounded-full border border-gold [animation-delay:0.42s] motion-reduce:hidden"
                      />
                      {motion.sparks.map((spark, index) => (
                        <span
                          key={index}
                          aria-hidden
                          style={
                            {
                              "--spark-angle": `${spark.angle}deg`,
                              "--spark-distance": `${spark.distance}px`,
                              width: spark.size,
                              height: spark.size,
                              marginLeft: -spark.size / 2,
                              marginTop: -spark.size / 2,
                              animationDelay: `${spark.delay}ms`,
                              clipPath: spark.star ? STAR : undefined,
                            } as CSSProperties
                          }
                          className={cn(
                            "pointer-events-none absolute left-1/2 top-1/2 animate-stamp-spark motion-reduce:hidden",
                            spark.tone,
                            !spark.star && "rounded-full",
                          )}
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
    </div>
  );
};

export default StampCard;
