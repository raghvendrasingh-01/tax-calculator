import { ArrowDown, ArrowDownRight } from "lucide-react";
import BlurText from "./reactbits/BlurText";
import Counter from "./reactbits/Counter";
import GlareHover from "./reactbits/GlareHover";
import Magnet from "./reactbits/Magnet";
import { Guilloche, EstimateSeal } from "./Guilloche";
import { usePrefersReducedMotion } from "../hooks/useUi";
import { formatINR, type RegimeResult } from "../utils/taxEngine";

interface HeroProps {
  gross: number;
  salaried: boolean;
  bestResult: RegimeResult;
  winner: "new" | "old";
  isTied: boolean;
  savings: number;
}

function CertificateOfEstimate({
  gross,
  salaried,
  bestResult,
  winner,
  isTied,
  savings,
}: Pick<HeroProps, "gross" | "salaried" | "bestResult" | "winner" | "isTied" | "savings">) {
  const stampText =
    bestResult.totalTax === 0 && isTied
      ? "Zero Tax · 87A"
      : isTied
        ? "Parity"
        : `${winner === "new" ? "New" : "Old"} Regime Advised`;
  const stampTone = isTied && bestResult.totalTax !== 0 ? "is-vermilion" : "is-teal";
  const regimeName = winner === "new" ? "New Regime" : "Old Regime";
  const advantageLabel = isTied ? "Regime gap" : `${regimeName} advantage`;
  const grossLabel = salaried ? "Salaried" : "Self-employed";

  return (
    <div className="cert-shell">
      <h2 className="sr-only">Live certificate of estimate</h2>
      <div className="cert">
        <div className="cert__rosette" aria-hidden="true">
          <Guilloche loops={30} strokeWidth={1} />
        </div>
        <div className="cert__rosette cert__rosette--warm" aria-hidden="true">
          <Guilloche loops={24} strokeWidth={1.2} />
        </div>

        <div className="cert__head">
          <div>
            <p className="micro cert__kicker">Tax Calculator · Almanac</p>
            <p className="cert__title">Certificate of Estimate</p>
            <p className="micro cert__serial">No. TC-25/26 · Series A</p>
          </div>
          <EstimateSeal className="cert__seal" />
        </div>

        <div className="cert__body">
          <div className="cert__stamp-row">
            <span className={`rubber-stamp ${stampTone}`}>{stampText}</span>
            <span className="micro cert__fy">
              FY 2025–26
              <br />
              {grossLabel}
            </span>
          </div>

          <p className="micro cert__label">Estimated annual tax</p>
          <div className="cert__big">
            <Counter
              value={bestResult.totalTax}
              locale="en-IN"
              format={{ maximumFractionDigits: 0 }}
              prefix="₹"
              duration={0.62}
              motionBlur
              bounce={0.08}
              fontSize="clamp(2.55rem, 4.3vw, 3.55rem)"
              fontWeight={600}
              textColor={bestResult.totalTax === 0 ? "#075E59" : "#B83A18"}
              className="cert__big-counter"
            />
          </div>
          <p className="cert__sub">
            {isTied
              ? bestResult.totalTax === 0
                ? "Both regimes land at zero under Section 87A."
                : "Both regimes land on the same tax this year."
              : `Under the ${regimeName}, for ${grossLabel.toLowerCase()} income.`}
          </p>

          <dl className="cert__rows">
            <div className="cert__row">
              <dt>Annual take-home</dt>
              <dd>{formatINR(bestResult.netAnnual)}</dd>
            </div>
            <div className="cert__row">
              <dt>Monthly take-home</dt>
              <dd>
                <Counter
                  value={bestResult.netMonthly}
                  locale="en-IN"
                  format={{ maximumFractionDigits: 0 }}
                  prefix="₹"
                  duration={0.55}
                  motionBlur={false}
                  bounce={0.07}
                  fontSize="0.92rem"
                  fontWeight={600}
                  className="cert__row-counter"
                />
                <span className="cert__row-suffix">/mo</span>
              </dd>
            </div>
            <div className="cert__row">
              <dt>Effective tax rate</dt>
              <dd>
                <Counter
                  value={bestResult.effectiveRate}
                  locale="en-IN"
                  decimals={2}
                  suffix="%"
                  duration={0.55}
                  motionBlur={false}
                  bounce={0.07}
                  fontSize="0.92rem"
                  fontWeight={600}
                  className="cert__row-counter"
                />
              </dd>
            </div>
          </dl>

          <div className="cert__advantage">
            <span className="micro cert__advantage-label">{advantageLabel}</span>
            <span className="cert__advantage-value">
              <Counter
                value={savings}
                locale="en-IN"
                format={{ maximumFractionDigits: 0 }}
                prefix="₹"
                duration={0.62}
                motionBlur={false}
                bounce={0.07}
                fontSize="1.22rem"
                fontWeight={600}
                textColor="#075E59"
                className="cert__advantage-counter"
              />
              <span className="cert__advantage-suffix">/yr</span>
            </span>
          </div>
        </div>

        <div className="cert__stub">
          <span className="barcode" aria-hidden="true" />
          <span className="micro cert__stub-text">
            Gross {formatINR(gross)} · {grossLabel}
          </span>
          <span className="micro cert__stub-live">
            <span className="live-dot" aria-hidden="true" />
            Live
          </span>
        </div>
      </div>

      <p className="cert-caption">
        <span className="cert-caption__line" aria-hidden="true" />
        Updates in real time as you adjust the studio below.
      </p>
    </div>
  );
}

export function Hero({ gross, salaried, bestResult, winner, isTied, savings }: HeroProps) {
  const reducedMotion = usePrefersReducedMotion();

  return (
    <section id="cover" className="hero" aria-label="Cover">
      <div className="hero__rosette" aria-hidden="true">
        <Guilloche loops={36} />
      </div>
      <span className="crop crop--tl" aria-hidden="true" />
      <span className="crop crop--tr" aria-hidden="true" />
      <span className="crop crop--bl" aria-hidden="true" />
      <span className="crop crop--br" aria-hidden="true" />

      <div className="wrap">
        <div className="hero__grid">
          <div className="hero__copy">
            <div className="hero__eyebrow">
              <span className="micro">Vol. 02</span>
              <span className="eyebrow-rule" aria-hidden="true" />
              <span className="micro">FY 2025–26</span>
              <span className="eyebrow-diamond" aria-hidden="true">
                ◆
              </span>
              <span className="micro">Old vs New Regime</span>
            </div>

            <h1 className="sr-only">Keep more of what you earn.</h1>
            <div className="hero__title" aria-hidden="true">
              {reducedMotion ? (
                <>
                  <p className="hero__line">Keep more of</p>
                  <p className="hero__line hero__line--accent">what you earn.</p>
                </>
              ) : (
                <>
                  <BlurText
                    text="Keep more of"
                    className="hero__line"
                    animateBy="words"
                    direction="top"
                    delay={120}
                    stepDuration={0.55}
                    blur={9}
                    distance={20}
                    effect="blur"
                    trigger="view"
                    threshold={0}
                  />
                  <BlurText
                    text="what you earn."
                    className="hero__line hero__line--accent"
                    animateBy="words"
                    direction="top"
                    delay={260}
                    stepDuration={0.55}
                    blur={9}
                    distance={20}
                    effect="blur"
                    trigger="view"
                    threshold={0}
                  />
                </>
              )}
            </div>

            <p className="hero__deck">
              Run both Indian tax regimes side by side, turn the knobs on exemptions, and watch
              exactly where every rupee lands — in real time, right in your browser.
            </p>

            <div className="hero__cta-row">
              <Magnet
                padding={55}
                magnetStrength={0.22}
                maxOffset={10}
                tilt={4}
                scale={1.015}
                spring={{ stiffness: 180, damping: 18, mass: 0.6 }}
                wrapperClassName="cta-magnet"
              >
                <GlareHover
                  width="auto"
                  height="auto"
                  background="#131820"
                  borderRadius="2px"
                  borderColor="#131820"
                  glareColor="#F0B429"
                  glareOpacity={0.4}
                  glareAngle={-32}
                  glareSize={38}
                  softness={0.6}
                  variant="streak"
                  mode="hover"
                  intro
                  transitionDuration={820}
                  className="cta-glare"
                >
                  <a href="#studio" className="cta-primary">
                    <span>Open the Studio</span>
                    <ArrowDownRight className="cta-primary__arrow h-4 w-4" aria-hidden="true" />
                  </a>
                </GlareHover>
              </Magnet>
              <a href="#method" className="cta-secondary">
                Method &amp; footnotes
                <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>

            <div className="hero__stats" aria-label="Key figures at a glance">
              <div className="hero-stat">
                <div className="hero-stat__value">₹12.75L</div>
                <div className="hero-stat__label">Salaried income taxed at zero under the new regime</div>
              </div>
              <div className="hero-stat">
                <div className="hero-stat__value">7 / 4</div>
                <div className="hero-stat__label">Slabs in the new and old regimes</div>
              </div>
              <div className="hero-stat">
                <div className="hero-stat__value">4%</div>
                <div className="hero-stat__label">Health &amp; education cess on tax plus surcharge</div>
              </div>
            </div>
          </div>

          <div className="hero__certificate">
            <CertificateOfEstimate
              gross={gross}
              salaried={salaried}
              bestResult={bestResult}
              winner={winner}
              isTied={isTied}
              savings={savings}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
