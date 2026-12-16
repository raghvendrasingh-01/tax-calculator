import { useMemo, useState } from "react";
import ClickSpark from "./components/reactbits/ClickSpark";
import Masthead from "./components/Masthead";
import Hero from "./components/Hero";
import TickerBand from "./components/TickerBand";
import Studio from "./components/Studio";
import NightLedger from "./components/NightLedger";
import Method from "./components/Method";
import PrintReceipt from "./components/PrintReceipt";
import LedgerDock from "./components/LedgerDock";
import { INITIAL_DEDUCTIONS, ZERO_DEDUCTIONS } from "./data/calculator";
import { useActiveSection } from "./hooks/useUi";
import {
  calculateNewRegime,
  calculateOldRegime,
  findBreakEvenDeductions,
  formatINR,
  type Deductions,
} from "./utils/taxEngine";

const SECTION_IDS = ["cover", "studio", "slabs", "method"] as const;

export default function App() {
  const [gross, setGross] = useState<number>(1800000);
  const [salaried, setSalaried] = useState<boolean>(true);
  const [deductions, setDeductions] = useState<Deductions>(INITIAL_DEDUCTIONS);
  const [deductionsOpen, setDeductionsOpen] = useState<boolean>(true);
  const [waterfallRegime, setWaterfallRegime] = useState<"new" | "old">("new");
  const [copied, setCopied] = useState<boolean>(false);

  const activeSection = useActiveSection(SECTION_IDS);

  const newResult = useMemo(() => calculateNewRegime(gross, salaried), [gross, salaried]);
  const oldResult = useMemo(
    () => calculateOldRegime(gross, deductions, salaried),
    [gross, deductions, salaried]
  );
  const breakEven = useMemo(() => findBreakEvenDeductions(gross, salaried), [gross, salaried]);

  const isTied = newResult.totalTax === oldResult.totalTax;
  const winner: "new" | "old" = newResult.totalTax <= oldResult.totalTax ? "new" : "old";
  const bestResult = winner === "new" ? newResult : oldResult;
  const savings = Math.abs(newResult.totalTax - oldResult.totalTax);

  const heroBadgeText = useMemo(() => {
    if (bestResult.totalTax === 0 && isTied) {
      return "ZERO TAX UNDER SECTION 87A";
    }
    if (isTied) {
      return `BOTH REGIMES EQUAL AT ${formatINR(bestResult.totalTax)}/YR`;
    }
    const label = winner === "new" ? "NEW REGIME" : "OLD REGIME";
    if (bestResult.totalTax === 0) {
      return `${label} SAVES ${formatINR(savings)}/YR · ZERO TAX (87A)`;
    }
    return `${label} SAVES ${formatINR(savings)}/YR`;
  }, [bestResult.totalTax, isTied, savings, winner]);

  const activeWaterfall = waterfallRegime === "new" ? newResult : oldResult;
  const claimedDeductions = oldResult.extraDeductions;

  const handleGrossInputChange = (raw: string) => {
    const cleaned = raw.replace(/[^0-9]/g, "");
    if (!cleaned) {
      setGross(0);
      return;
    }
    const parsed = Number(cleaned);
    if (Number.isFinite(parsed)) {
      setGross(Math.min(100000000, parsed));
    }
  };

  const handleDeductionChange = (key: keyof Deductions, value: number) => {
    setDeductions((prev) => ({ ...prev, [key]: value }));
  };

  const handleCopySummary = async () => {
    const lines = [
      "TAX CALCULATOR // FY 2025-26 SUMMARY",
      `Category: ${salaried ? "Salaried" : "Self-Employed"}`,
      `Gross Annual Income: ${formatINR(gross)}`,
      `Recommendation: ${heroBadgeText}`,
      "",
      `New Regime Tax: ${formatINR(newResult.totalTax)} (Net: ${formatINR(newResult.netMonthly)}/mo)`,
      `Old Regime Tax: ${formatINR(oldResult.totalTax)} (Net: ${formatINR(oldResult.netMonthly)}/mo)`,
      `Old Deductions Claimed: ${formatINR(claimedDeductions)}`,
      breakEven === null
        ? "Break-Even Deductions: N/A (New Regime has zero tax under 87A)"
        : `Break-Even Deductions: ${formatINR(breakEven)}`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <>
      <a href="#studio" className="skip-link no-print">
        Skip to the calculator
      </a>

      <ClickSpark
        sparkColor={["#E2542C", "#0C7C75", "#F0B429", "#131820"]}
        sparkSize={11}
        sparkRadius={20}
        sparkCount={10}
        sparkWidth={1.8}
        duration={520}
        easing="ease-out"
        shape="streak"
        randomness={0.4}
        gravity={-0.06}
        glow={0.35}
        layer="front"
        className="screen-app paper-surface"
      >
        <Masthead
          heroBadgeText={heroBadgeText}
          copied={copied}
          activeSection={activeSection}
          onCopySummary={handleCopySummary}
          onPrint={handlePrint}
        />

        <main>
          <Hero
            gross={gross}
            salaried={salaried}
            bestResult={bestResult}
            winner={winner}
            isTied={isTied}
            savings={savings}
          />
          <TickerBand />
          <Studio
            gross={gross}
            salaried={salaried}
            deductions={deductions}
            deductionsOpen={deductionsOpen}
            claimedDeductions={claimedDeductions}
            breakEven={breakEven}
            newResult={newResult}
            oldResult={oldResult}
            bestResult={bestResult}
            winner={winner}
            isTied={isTied}
            savings={savings}
            onGrossInputChange={handleGrossInputChange}
            onGrossSliderChange={setGross}
            onPreset={setGross}
            onSalariedChange={setSalaried}
            onDeductionChange={handleDeductionChange}
            onClearDeductions={() => setDeductions(ZERO_DEDUCTIONS)}
            onToggleDeductions={() => setDeductionsOpen((open) => !open)}
          />
          <NightLedger
            activeWaterfall={activeWaterfall}
            waterfallRegime={waterfallRegime}
            onWaterfallRegimeChange={setWaterfallRegime}
          />
          <Method />
        </main>

        <LedgerDock
          activeSection={activeSection}
          copied={copied}
          onCopySummary={handleCopySummary}
          onPrint={handlePrint}
        />
      </ClickSpark>

      <PrintReceipt
        gross={gross}
        salaried={salaried}
        deductions={deductions}
        newResult={newResult}
        oldResult={oldResult}
        claimedDeductions={claimedDeductions}
        breakEven={breakEven}
        winner={winner}
        isTied={isTied}
        savings={savings}
        heroBadgeText={heroBadgeText}
      />
    </>
  );
}
