import { lazy, Suspense, useEffect, useState } from "react";
import Counter from "./reactbits/Counter";
import { Guilloche } from "./Guilloche";
import { SLAB_RATE_COLORS } from "../data/calculator";
import { useInView, usePrefersReducedMotion } from "../hooks/useUi";
import { formatINR, type RegimeResult } from "../utils/taxEngine";

const Silk = lazy(() => import("./reactbits/Silk"));

interface NightLedgerProps {
  activeWaterfall: RegimeResult;
  waterfallRegime: "new" | "old";
  onWaterfallRegimeChange: (regime: "new" | "old") => void;
}

export function NightLedger({ activeWaterfall, waterfallRegime, onWaterfallRegimeChange }: NightLedgerProps) {
  const reducedMotion = usePrefersReducedMotion();
  const { ref: sectionRef, inView, seen } = useInView<HTMLElement>("420px", 0.02);
  const [webgl2, setWebgl2] = useState(false);

  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("webgl2");
      setWebgl2(Boolean(context));
      context?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      setWebgl2(false);
    }
  }, []);

  const maxSlabTax = Math.max(...activeWaterfall.slabs.map((slab) => slab.tax), 1);
  const reliefTotal = activeWaterfall.rebate87A + activeWaterfall.marginalRelief;
  const finalTone = activeWaterfall.totalTax === 0 ? "#6FD3C8" : "#F0B429";

  return (
    <section id="slabs" ref={sectionRef} className="night-section" aria-labelledby="slabs-title">
      <div className="night-fallback" aria-hidden="true">
        <Guilloche className="night-fallback__rosette" loops={40} strokeWidth={0.7} />
        <Guilloche className="night-fallback__rosette night-fallback__rosette--two" loops={28} strokeWidth={0.8} />
      </div>

      {seen && webgl2 && (
        <div className="night-silk" aria-hidden="true">
          <Suspense fallback={null}>
            <Silk
              speed={3.4}
              scale={1.18}
              color="#0E3C46"
              sheenColor="#D8A34A"
              noiseIntensity={0.55}
              rotation={0.22}
              sheen={0.85}
              depth={0.72}
              glow={0.42}
              ripple={0.68}
              wave={0.86}
              variation={0.45}
              mouseInteraction
              interactionStrength={0.32}
              clickRipple
              intro
              fade={0.15}
              paused={reducedMotion || !inView}
              dpr={1.25}
            />
          </Suspense>
        </div>
      )}

      <div className="night-scrim" aria-hidden="true" />

      <div className="wrap night-content">
        <header className="section-head section-head--night">
          <div className="section-head__index section-head__index--light" aria-hidden="true">
            02
          </div>
          <div className="section-head__main">
            <div className="micro micro--marigold">The Night Ledger</div>
            <h2 id="slabs-title" className="section-title section-title--light">
              Slab by slab, <em>rupee by rupee.</em>
            </h2>
          </div>
          <p className="section-head__deck section-head__deck--light">
            Follow the marginal rates as income climbs — and see exactly which band does the heavy
            lifting.
          </p>
        </header>

        <div className="night-panel">
          <div className="night-panel__head">
            <div>
              <div className="micro night-panel__kicker">Interactive slab waterfall</div>
              <p className="night-panel__sub">
                Marginal tax breakdown for{" "}
                <span className="night-panel__num">{formatINR(activeWaterfall.taxableIncome)}</span>{" "}
                taxable income
              </p>
            </div>

            <div className="seg-toggle seg-toggle--night" role="group" aria-label="Slab waterfall regime">
              <button
                type="button"
                aria-pressed={waterfallRegime === "new"}
                onClick={() => onWaterfallRegimeChange("new")}
                className={`seg-btn${waterfallRegime === "new" ? " is-active" : ""}`}
              >
                New Regime
              </button>
              <button
                type="button"
                aria-pressed={waterfallRegime === "old"}
                onClick={() => onWaterfallRegimeChange("old")}
                className={`seg-btn${waterfallRegime === "old" ? " is-active" : ""}`}
              >
                Old Regime
              </button>
            </div>
          </div>

          <div className="slab-list">
            {activeWaterfall.slabs.map((slab) => {
              const barPct = slab.tax > 0 ? Math.max(4, (slab.tax / maxSlabTax) * 100) : 0;
              const color = SLAB_RATE_COLORS[slab.rate] ?? "#E2542C";
              return (
                <div key={slab.label} className="slab-row">
                  <div className="slab-label">
                    <span className="slab-label__name">{slab.label}</span>
                    <span className="slab-rate">
                      <span className="slab-rate__dot" style={{ backgroundColor: color }} aria-hidden="true" />
                      {slab.rate}%
                    </span>
                  </div>

                  <div className="slab-bar-col">
                    <div
                      className="slab-track"
                      role="img"
                      aria-label={`${slab.label} at ${slab.rate} percent: ${formatINR(slab.tax)} tax on ${formatINR(slab.taxableAmount)} taxed`}
                    >
                      <div
                        className="slab-fill"
                        style={{ width: `${barPct}%`, backgroundColor: color }}
                      />
                    </div>
                    <div className="slab-taxed">Taxed: {formatINR(slab.taxableAmount)}</div>
                  </div>

                  <div className="slab-tax">{formatINR(slab.tax)}</div>
                </div>
              );
            })}
          </div>

          <div className="slab-summary">
            <div className="slab-summary__cell">
              <span className="micro slab-summary__label">Base Tax</span>
              <span className="slab-summary__value">{formatINR(activeWaterfall.baseTax)}</span>
            </div>
            <div className="slab-summary__cell">
              <span className="micro slab-summary__label">87A / Relief</span>
              <span className="slab-summary__value slab-summary__value--relief">
                {reliefTotal > 0 ? `-${formatINR(reliefTotal)}` : formatINR(0)}
              </span>
            </div>
            <div className="slab-summary__cell">
              <span className="micro slab-summary__label">Surcharge + Cess</span>
              <span className="slab-summary__value">
                {formatINR(activeWaterfall.surcharge + activeWaterfall.cess)}
              </span>
            </div>
            <div className="slab-summary__cell">
              <span className="micro slab-summary__label">Final Tax</span>
              <Counter
                value={activeWaterfall.totalTax}
                locale="en-IN"
                format={{ maximumFractionDigits: 0 }}
                prefix="₹"
                duration={0.58}
                motionBlur={false}
                bounce={0.07}
                fontSize="clamp(1.45rem, 2.2vw, 1.9rem)"
                fontWeight={600}
                textColor={finalTone}
                className="slab-summary__final-counter"
              />
              <span className="slab-summary__note">
                Effective rate {activeWaterfall.effectiveRate.toFixed(2)}%
              </span>
            </div>
          </div>

          <p className="night-footnote">
            Marginal rates apply only to the slice of income inside each band; the effective rate is
            total tax divided by gross income.
          </p>
        </div>
      </div>
    </section>
  );
}

export default NightLedger;
