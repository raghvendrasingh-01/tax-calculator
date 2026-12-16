import type { CSSProperties } from "react";
import { ChevronDown, ChevronUp, RotateCcw, Scale, SlidersHorizontal } from "lucide-react";
import AnimatedContent from "./reactbits/AnimatedContent";
import Counter from "./reactbits/Counter";
import AllocationFigure from "./AllocationFigure";
import RegimeSheet from "./RegimeSheet";
import { DEDUCTION_FIELDS, INCOME_PRESETS } from "../data/calculator";
import { formatINR, type Deductions, type RegimeResult } from "../utils/taxEngine";

interface StudioProps {
  gross: number;
  salaried: boolean;
  deductions: Deductions;
  deductionsOpen: boolean;
  claimedDeductions: number;
  breakEven: number | null;
  newResult: RegimeResult;
  oldResult: RegimeResult;
  bestResult: RegimeResult;
  winner: "new" | "old";
  isTied: boolean;
  savings: number;
  onGrossInputChange: (raw: string) => void;
  onGrossSliderChange: (value: number) => void;
  onPreset: (value: number) => void;
  onSalariedChange: (value: boolean) => void;
  onDeductionChange: (key: keyof Deductions, value: number) => void;
  onClearDeductions: () => void;
  onToggleDeductions: () => void;
}

const GROSS_MIN = 300000;
const GROSS_MAX = 10000000;

export function Studio({
  gross,
  salaried,
  deductions,
  deductionsOpen,
  claimedDeductions,
  breakEven,
  newResult,
  oldResult,
  bestResult,
  winner,
  isTied,
  savings,
  onGrossInputChange,
  onGrossSliderChange,
  onPreset,
  onSalariedChange,
  onDeductionChange,
  onClearDeductions,
  onToggleDeductions,
}: StudioProps) {
  const sliderValue = Math.min(GROSS_MAX, Math.max(GROSS_MIN, gross));
  const grossFill = ((sliderValue - GROSS_MIN) / (GROSS_MAX - GROSS_MIN)) * 100;
  const winnerLabel = winner === "new" ? "New Regime" : "Old Regime";
  const taxTone = bestResult.totalTax === 0 ? "#075E59" : "#B83A18";

  const verdictHeadline =
    isTied && bestResult.totalTax === 0 ? (
      <>
        Both regimes land at <span className="verdict__amount">zero tax</span>.
      </>
    ) : isTied ? (
      <>
        Both regimes tie at{" "}
        <span className="verdict__amount">
          <Counter
            value={bestResult.totalTax}
            locale="en-IN"
            format={{ maximumFractionDigits: 0 }}
            prefix="₹"
            duration={0.58}
            motionBlur={false}
            bounce={0.07}
            fontSize="0.96em"
            fontWeight={500}
          />
        </span>
        .
      </>
    ) : (
      <>
        {winnerLabel} wins by{" "}
        <span className="verdict__amount">
          <Counter
            value={savings}
            locale="en-IN"
            format={{ maximumFractionDigits: 0 }}
            prefix="₹"
            duration={0.62}
            motionBlur={false}
            bounce={0.07}
            fontSize="0.96em"
            fontWeight={500}
          />
        </span>{" "}
        a year.
      </>
    );

  const verdictSub =
    isTied && bestResult.totalTax === 0
      ? `Section 87A wipes out the liability at ${formatINR(gross)} gross.`
      : isTied
        ? `Either regime leaves you with the same take-home at ${formatINR(gross)} gross.`
        : bestResult.totalTax === 0
          ? `Zero tax under Section 87A at ${formatINR(gross)} gross, as ${salaried ? "salaried" : "self-employed"}.`
          : `At ${formatINR(gross)} gross, the ${winnerLabel.toLowerCase()} leaves more in your hands after tax.`;

  return (
    <section id="studio" className="studio section-pad" aria-labelledby="studio-title">
      <div className="wrap">
        <header className="section-head">
          <div className="section-head__index" aria-hidden="true">
            01
          </div>
          <div className="section-head__main">
            <div className="micro micro--vermilion">The Return Studio</div>
            <h2 id="studio-title" className="section-title">
              Your return, <em>in plain ink.</em>
            </h2>
          </div>
          <p className="section-head__deck">
            Two regimes, one income. Set the figures on the left; the verdict, the sheets and the
            figures redraw themselves.
          </p>
        </header>

        <div className="studio__grid">
          <div className="studio__controls">
            <section className="input-panel" aria-labelledby="inputs-title">
              <div className="panel-head">
                <div>
                  <p className="micro panel-head__kicker">Form 25–26 · Part A</p>
                  <h3 id="inputs-title" className="panel-head__title">
                    Assessment inputs
                  </h3>
                </div>
                <span className="panel-live micro">
                  <span className="live-dot" aria-hidden="true" />
                  Live
                </span>
              </div>

              <div className="panel-block">
                <div className="field-label-row">
                  <span className="field-label">Taxpayer profile</span>
                  <span className="micro field-hint">Standard deduction differs</span>
                </div>
                <div className="seg-toggle" role="group" aria-label="Taxpayer profile">
                  <button
                    type="button"
                    aria-pressed={salaried}
                    onClick={() => onSalariedChange(true)}
                    className={`seg-btn${salaried ? " is-active" : ""}`}
                  >
                    Salaried
                  </button>
                  <button
                    type="button"
                    aria-pressed={!salaried}
                    onClick={() => onSalariedChange(false)}
                    className={`seg-btn${!salaried ? " is-active" : ""}`}
                  >
                    Self-Employed
                  </button>
                </div>
              </div>

              <div className="panel-block">
                <div className="field-label-row">
                  <label htmlFor="gross-income-input" className="field-label">
                    Gross annual income
                  </label>
                  <span className="micro field-hint">
                    Std. ded. {salaried ? "₹75K new / ₹50K old" : "₹0"}
                  </span>
                </div>

                <div className="income-field">
                  <span className="income-currency" aria-hidden="true">
                    ₹
                  </span>
                  <input
                    id="gross-income-input"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    value={gross.toLocaleString("en-IN")}
                    onChange={(event) => onGrossInputChange(event.target.value)}
                    className="income-input"
                    aria-label="Gross annual income in rupees"
                  />
                </div>

                <div className="range-block">
                  <input
                    type="range"
                    min={GROSS_MIN}
                    max={GROSS_MAX}
                    step={25000}
                    value={sliderValue}
                    onChange={(event) => onGrossSliderChange(Number(event.target.value))}
                    aria-label="Gross Annual Income Slider"
                    className="ledger-range"
                    style={{ "--fill": `${grossFill}%` } as CSSProperties}
                  />
                  <div className="range-ticks" aria-hidden="true">
                    <span>₹3L</span>
                    <span>₹25L</span>
                    <span>₹50L</span>
                    <span>₹75L</span>
                    <span>₹1Cr</span>
                  </div>
                </div>

                <div className="preset-row">
                  <span className="micro preset-label">Quick set</span>
                  <div className="preset-list">
                    {INCOME_PRESETS.map((preset) => {
                      const active = gross === preset.value;
                      return (
                        <button
                          key={preset.value}
                          type="button"
                          onClick={() => onPreset(preset.value)}
                          aria-pressed={active}
                          className={`preset-chip${active ? " is-active" : ""}`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="panel-block panel-block--last">
                <div className="deductions-head">
                  <button
                    type="button"
                    className="deductions-toggle"
                    onClick={onToggleDeductions}
                    aria-expanded={deductionsOpen}
                    aria-controls="deductions-panel"
                  >
                    <SlidersHorizontal className="h-4 w-4 deductions-toggle__icon" aria-hidden="true" />
                    <span className="deductions-toggle__text">
                      <span className="field-label">Old Regime Deductions</span>
                      <span className="micro deductions-toggle__sub">
                        Claimed: <span className="deductions-claimed">{formatINR(claimedDeductions)}</span>
                      </span>
                    </span>
                    {deductionsOpen ? (
                      <ChevronUp className="h-4 w-4 deductions-toggle__chevron" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-4 w-4 deductions-toggle__chevron" aria-hidden="true" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={onClearDeductions}
                    className="clear-btn"
                    aria-label="Clear all deductions"
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                    Clear
                  </button>
                </div>

                {deductionsOpen && (
                  <div id="deductions-panel" className="deductions-list">
                    {DEDUCTION_FIELDS.map((field) => {
                      const value = deductions[field.key];
                      const fill = Math.min(100, Math.max(0, (value / field.max) * 100));
                      return (
                        <div key={field.key} className="deduction-row">
                          <div className="deduction-row__top">
                            <label htmlFor={`deduction-${field.key}`} className="deduction-row__label">
                              <span className="deduction-row__name">{field.label}</span>
                              <span className="deduction-row__section">· {field.section}</span>
                            </label>
                            <span className="deduction-row__value">{formatINR(value)}</span>
                          </div>
                          <input
                            id={`deduction-${field.key}`}
                            type="range"
                            min={0}
                            max={field.max}
                            step={field.step}
                            value={value}
                            onChange={(event) => onDeductionChange(field.key, Number(event.target.value))}
                            aria-label={field.label}
                            className="ledger-range ledger-range--teal"
                            style={{ "--fill": `${fill}%` } as CSSProperties}
                          />
                          <div className="range-ticks range-ticks--deduction" aria-hidden="true">
                            <span>₹0</span>
                            <span>Max {field.maxLabel}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>

            <section className="breakeven" aria-labelledby="breakeven-title">
              <div className="breakeven__icon" aria-hidden="true">
                <Scale className="h-5 w-5" />
              </div>
              <div className="breakeven__content">
                <h3 id="breakeven-title" className="micro breakeven__kicker">
                  Break-Even Finder
                </h3>
                {breakEven === null ? (
                  <p className="breakeven__text">
                    New Regime tax is <span className="breakeven__zero">₹0</span> under Section 87A.
                    Old Regime cannot beat New Regime at{" "}
                    <span className="breakeven__inline">{formatINR(gross)}</span>.
                  </p>
                ) : breakEven === 0 ? (
                  <p className="breakeven__text">
                    Old Regime already matches or beats New Regime with{" "}
                    <span className="breakeven__zero">₹0</span> in extra deductions.
                  </p>
                ) : (
                  <>
                    <p className="breakeven__text">
                      You need <span className="breakeven__figure">{formatINR(breakEven)}</span> in
                      Old Regime deductions (beyond standard deduction) to match or beat New Regime.
                    </p>
                    <p className="breakeven__status">
                      {claimedDeductions >= breakEven ? (
                        <span className="is-good">
                          Exceeds break-even by {formatINR(claimedDeductions - breakEven)}
                        </span>
                      ) : (
                        <span className="is-short">
                          Short by {formatINR(breakEven - claimedDeductions)} with current claims
                        </span>
                      )}
                    </p>
                  </>
                )}
              </div>
            </section>
          </div>

          <AnimatedContent
            className="studio__results"
            distance={44}
            duration={0.62}
            ease="power3.out"
            blur={3}
            threshold={0.04}
            once
          >
            <div className="verdict">
              <div className="verdict__top">
                <span className="micro micro--vermilion">The verdict</span>
                <span className="micro verdict__live">
                  <span className="live-dot" aria-hidden="true" />
                  Live estimate · {salaried ? "Salaried" : "Self-employed"}
                </span>
              </div>
              <h3 className="verdict__headline">{verdictHeadline}</h3>
              <p className="verdict__sub">{verdictSub}</p>

              <div className="verdict__metrics">
                <div className="metric">
                  <span className="micro metric__label">Net Monthly In-Hand</span>
                  <div className="metric__value metric__value--teal">
                    <Counter
                      value={bestResult.netMonthly}
                      locale="en-IN"
                      format={{ maximumFractionDigits: 0 }}
                      prefix="₹"
                      duration={0.58}
                      motionBlur={false}
                      bounce={0.07}
                      fontSize="clamp(1.35rem, 2.25vw, 1.9rem)"
                      fontWeight={600}
                      className="metric__counter"
                    />
                  </div>
                  <span className="metric__note">Take-home, best regime</span>
                </div>

                <div className="metric">
                  <span className="micro metric__label">
                    Annual Tax ({winner === "new" ? "New" : "Old"})
                  </span>
                  <div className="metric__value" style={{ color: taxTone }}>
                    <Counter
                      value={bestResult.totalTax}
                      locale="en-IN"
                      format={{ maximumFractionDigits: 0 }}
                      prefix="₹"
                      duration={0.58}
                      motionBlur={false}
                      bounce={0.07}
                      fontSize="clamp(1.35rem, 2.25vw, 1.9rem)"
                      fontWeight={600}
                      className="metric__counter"
                    />
                  </div>
                  <span className="metric__note">
                    {bestResult.totalTax === 0 ? "Zero tax · Section 87A" : "Per year, incl. cess"}
                  </span>
                </div>

                <div className="metric">
                  <span className="micro metric__label">Effective Tax Rate</span>
                  <div className="metric__value">
                    <Counter
                      value={bestResult.effectiveRate}
                      locale="en-IN"
                      decimals={2}
                      suffix="%"
                      duration={0.58}
                      motionBlur={false}
                      bounce={0.07}
                      fontSize="clamp(1.35rem, 2.25vw, 1.9rem)"
                      fontWeight={600}
                      className="metric__counter"
                    />
                  </div>
                  <span className="metric__note">Tax as share of gross</span>
                </div>
              </div>
            </div>

            <div className="regime-sheets">
              <RegimeSheet
                title="New Regime"
                subtitle="Default FY 2025–26 · 7 Slabs"
                result={newResult}
                isWinner={winner === "new"}
                isTied={isTied}
                accent="vermilion"
              />
              <RegimeSheet
                title="Old Regime"
                subtitle="Deductions Enabled · 4 Slabs"
                result={oldResult}
                isWinner={winner === "old" || isTied}
                isTied={isTied}
                accent="peacock"
              />
            </div>

            <AllocationFigure
              newTax={newResult.totalTax}
              newNet={newResult.netAnnual}
              oldTax={oldResult.totalTax}
              oldNet={oldResult.netAnnual}
              gross={gross}
            />
          </AnimatedContent>
        </div>
      </div>
    </section>
  );
}

export default Studio;
