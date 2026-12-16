import type { CSSProperties } from "react";
import { Sparkles } from "lucide-react";
import SpotlightCard from "./reactbits/SpotlightCard";
import Counter from "./reactbits/Counter";
import { formatINR, type RegimeResult } from "../utils/taxEngine";

interface RegimeSheetProps {
  title: string;
  subtitle: string;
  result: RegimeResult;
  isWinner: boolean;
  isTied: boolean;
  accent: "vermilion" | "peacock";
}

export function RegimeSheet({ title, subtitle, result, isWinner, isTied, accent }: RegimeSheetProps) {
  const reliefTotal = result.rebate87A + result.marginalRelief;
  const style = {
    "--spotlight-card-surface": "#FBF7EE",
    "--spotlight-card-border": isWinner ? "rgba(19, 24, 32, 0.86)" : "rgba(19, 24, 32, 0.24)",
    "--spotlight-card-shadow": isWinner ? "7px 7px 0 rgba(19, 24, 32, 0.13)" : "4px 4px 0 rgba(19, 24, 32, 0.06)",
  } as CSSProperties;

  return (
    <SpotlightCard
      theme="light"
      className={`regime-sheet regime-sheet--${accent}`}
      style={style}
      spotlightColor={accent === "vermilion" ? "#E2542C" : "#0C7C75"}
      intensity={0.17}
      spotlightSize={340}
      softness={0.72}
      proximity={120}
      smoothing={0.35}
      borderGlow={0.5}
      grain={0}
      flare
      aria-label={`${title} tax estimate`}
    >
      <div className="regime-sheet__inner">
        <div className="regime-sheet__bar" aria-hidden="true" />
        <div className="regime-sheet__head">
          <div>
            <h3 className="regime-sheet__title">{title}</h3>
            <p className="regime-sheet__sub">{subtitle}</p>
          </div>
          {isWinner && (
            <span className="sheet-tag" aria-label={isTied ? "Regimes tied" : "Recommended regime"}>
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              {isTied ? "Parity" : "Advised"}
            </span>
          )}
        </div>

        <div className="regime-sheet__body">
          <div className="sheet-row">
            <span className="sheet-row__label">Taxable Income</span>
            <span className="sheet-row__value">{formatINR(result.taxableIncome)}</span>
          </div>
          <div className="sheet-row">
            <span className="sheet-row__label">
              Deductions ({result.regime === "new" ? "Std" : "Std + Ch.VI-A"})
            </span>
            <span className="sheet-row__value">
              {formatINR(result.standardDeduction + result.extraDeductions)}
            </span>
          </div>
          <div className="sheet-row">
            <span className="sheet-row__label">Base Slab Tax</span>
            <span className="sheet-row__value">{formatINR(result.baseTax)}</span>
          </div>
          <div className="sheet-row">
            <span className="sheet-row__label">
              {result.marginalRelief > 0 ? "87A Marginal Relief" : "Section 87A Rebate"}
            </span>
            <span className={`sheet-row__value${reliefTotal > 0 ? " is-relief" : ""}`}>
              {reliefTotal > 0 ? `-${formatINR(reliefTotal)}` : formatINR(0)}
            </span>
          </div>
          <div className="sheet-row">
            <span className="sheet-row__label">Surcharge</span>
            <span className="sheet-row__value">{formatINR(result.surcharge)}</span>
          </div>
          <div className="sheet-row">
            <span className="sheet-row__label">4% Health &amp; Ed. Cess</span>
            <span className="sheet-row__value">{formatINR(result.cess)}</span>
          </div>
        </div>

        <div className="regime-sheet__foot">
          <div className="sheet-total">
            <span className="micro sheet-total__label">Total Annual Tax</span>
            <Counter
              value={result.totalTax}
              locale="en-IN"
              format={{ maximumFractionDigits: 0 }}
              prefix="₹"
              duration={0.58}
              motionBlur={false}
              bounce={0.07}
              fontSize="clamp(1.65rem, 2.4vw, 2rem)"
              fontWeight={600}
              textColor={result.totalTax === 0 ? "#075E59" : "#B83A18"}
              className="sheet-total__counter"
            />
          </div>
          <div className="sheet-monthly">
            <span className="micro sheet-monthly__label">Monthly Take-Home</span>
            <span className="sheet-monthly__value">
              <Counter
                value={result.netMonthly}
                locale="en-IN"
                format={{ maximumFractionDigits: 0 }}
                prefix="₹"
                duration={0.58}
                motionBlur={false}
                bounce={0.07}
                fontSize="0.98rem"
                fontWeight={600}
                textColor="#075E59"
                className="sheet-monthly__counter"
              />
              <span className="sheet-monthly__suffix">/mo</span>
            </span>
          </div>
        </div>
      </div>
    </SpotlightCard>
  );
}

export default RegimeSheet;
