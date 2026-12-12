import { useMemo, useState } from "react";
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronUp,
  Code2,
  Copy,
  Printer,
  RotateCcw,
  Scale,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { AnimatedNumber } from "./components/AnimatedNumber";
import { SpotlightCard } from "./components/SpotlightCard";
import {
  calculateNewRegime,
  calculateOldRegime,
  findBreakEvenDeductions,
  formatINR,
  type Deductions,
  type RegimeResult,
} from "./utils/taxEngine";

const INITIAL_DEDUCTIONS: Deductions = {
  sec80C: 150000,
  sec80D: 25000,
  hra: 0,
  nps: 0,
  homeLoan: 0,
};

const ZERO_DEDUCTIONS: Deductions = {
  sec80C: 0,
  sec80D: 0,
  hra: 0,
  nps: 0,
  homeLoan: 0,
};

const INCOME_PRESETS = [
  { label: "₹8L", value: 800000 },
  { label: "₹12.75L", value: 1275000 },
  { label: "₹18L", value: 1800000 },
  { label: "₹24L", value: 2400000 },
  { label: "₹50L", value: 5000000 },
];

const DEDUCTION_FIELDS: Array<{
  key: keyof Deductions;
  label: string;
  section: string;
  max: number;
  step: number;
  maxLabel: string;
}> = [
  {
    key: "sec80C",
    label: "Section 80C",
    section: "EPF, PPF, ELSS, LIC",
    max: 150000,
    step: 5000,
    maxLabel: "₹1.5L",
  },
  {
    key: "sec80D",
    label: "Section 80D",
    section: "Health Insurance",
    max: 100000,
    step: 5000,
    maxLabel: "₹1L",
  },
  {
    key: "hra",
    label: "HRA Exemption",
    section: "House Rent Allowance",
    max: 600000,
    step: 10000,
    maxLabel: "₹6L",
  },
  {
    key: "nps",
    label: "NPS 80CCD(1B)",
    section: "Additional Tier-1",
    max: 50000,
    step: 5000,
    maxLabel: "₹50K",
  },
  {
    key: "homeLoan",
    label: "Home Loan 24(b)",
    section: "Self-Occupied Interest",
    max: 200000,
    step: 10000,
    maxLabel: "₹2L",
  },
];

const ORIGINAL_C_SOURCE = `#include <stdio.h>

double calculate_old_regime(double income) {
    double tax = 0;
    double taxable = income - 50000;
    
    if (taxable <= 250000) {
        tax = 0;
    } else if (taxable <= 500000) {
        tax = (taxable - 250000) * 0.05;
    } else if (taxable <= 1000000) {
        tax = 12500 + (taxable - 500000) * 0.20;
    } else {
        tax = 112500 + (taxable - 1000000) * 0.30;
    }
    
    if (taxable <= 500000) {
        tax = 0;
    }
    
    return tax;
}

double calculate_new_regime(double income) {
    double tax = 0;
    double taxable = income - 75000;
    
    if (taxable <= 400000) {
        tax = 0;
    } else if (taxable <= 800000) {
        tax = (taxable - 400000) * 0.05;
    } else if (taxable <= 1200000) {
        tax = 20000 + (taxable - 800000) * 0.10;
    } else if (taxable <= 1600000) {
        tax = 60000 + (taxable - 1200000) * 0.15;
    } else if (taxable <= 2000000) {
        tax = 120000 + (taxable - 1600000) * 0.20;
    } else if (taxable <= 2400000) {
        tax = 200000 + (taxable - 2000000) * 0.25;
    } else {
        tax = 300000 + (taxable - 2400000) * 0.30;
    }
    
    if (taxable <= 1200000) {
        tax = 0;
    }
    
    return tax;
}

double calculate_cess(double tax) {
    return tax * 0.04;
}

int main() {
    double income;
    int regime;
    
    printf("=====================================\\n");
    printf("   Income Tax Calculator FY 25-26   \\n");
    printf("=====================================\\n\\n");
    
    printf("Enter your annual income (Rs): ");
    scanf("%lf", &income);
    
    printf("\\nSelect Tax Regime:\\n");
    printf("1. Old Regime\\n");
    printf("2. New Regime\\n");
    printf("Enter your choice (1 or 2): ");
    scanf("%d", &regime);
    
    double tax = 0;
    double cess = 0;
    double total_tax = 0;
    
    printf("\\n=====================================\\n");
    printf("        Tax Calculation Summary      \\n");
    printf("=====================================\\n\\n");
    
    if (regime == 1) {
        printf("Regime: OLD REGIME\\n");
        printf("Standard Deduction: Rs. 50,000\\n");
        printf("Taxable Income: Rs. %.2lf\\n\\n", income - 50000);
        
        tax = calculate_old_regime(income);
        cess = calculate_cess(tax);
        total_tax = tax + cess;
        
        printf("Income Tax: Rs. %.2lf\\n", tax);
        printf("Health & Education Cess (4%%): Rs. %.2lf\\n", cess);
        printf("-------------------------------------\\n");
        printf("Total Tax Liability: Rs. %.2lf\\n", total_tax);
        
        if (income - 50000 <= 500000) {
            printf("\\n* You are eligible for tax rebate under Section 87A\\n");
            printf("* Income up to Rs. 5.5 Lakhs - 0 Tax\\n");
        }
    } 
    else if (regime == 2) {
        printf("Regime: NEW REGIME\\n");
        printf("Standard Deduction: Rs. 75,000\\n");
        printf("Taxable Income: Rs. %.2lf\\n\\n", income - 75000);
        
        tax = calculate_new_regime(income);
        cess = calculate_cess(tax);
        total_tax = tax + cess;
        
        printf("Income Tax: Rs. %.2lf\\n", tax);
        printf("Health & Education Cess (4%%): Rs. %.2lf\\n", cess);
        printf("-------------------------------------\\n");
        printf("Total Tax Liability: Rs. %.2lf\\n", total_tax);
        
        if (income - 75000 <= 1200000) {
            printf("\\n* You are eligible for tax rebate under Section 87A\\n");
            printf("* Income up to Rs. 12.75 Lakhs - 0 Tax\\n");
        }
    } 
    else {
        printf("Invalid choice!\\n");
        return 1;
    }
    
    printf("\\n=====================================\\n");
    printf("Note: Calculations exclude surcharge\\n");
    printf("=====================================\\n");
    
    return 0;
}`;

interface RegimeCardProps {
  title: string;
  subtitle: string;
  result: RegimeResult;
  isWinner: boolean;
  isTied: boolean;
}

function RegimeCard({ title, subtitle, result, isWinner, isTied }: RegimeCardProps) {
  const reliefTotal = result.rebate87A + result.marginalRelief;

  return (
    <SpotlightCard
      className={`p-5 print-card ${
        isWinner
          ? "border-[#00CEA8]/70 shadow-[0_0_32px_-12px_rgba(0,206,168,0.35)]"
          : "border-[#E8B86D]/20"
      }`}
    >
      <div className="flex items-start justify-between gap-2 pb-4 border-b border-[#E8B86D]/15">
        <div>
          <h3 className="font-display text-lg font-bold tracking-tight text-[#F5F0E6] print-text-dark">
            {title}
          </h3>
          <p className="text-xs text-[#B8B0A4] print-text-muted mt-0.5">{subtitle}</p>
        </div>
        {isWinner && (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold tracking-wider uppercase bg-[#00CEA8]/15 text-[#00CEA8] border border-[#00CEA8]/40">
            <Sparkles className="w-3 h-3" />
            {isTied ? "PARITY" : "OPTIMAL"}
          </span>
        )}
      </div>

      <div className="mt-4 space-y-2.5 text-sm">
        <div className="flex items-center justify-between text-[#B8B0A4] print-text-muted">
          <span>Taxable Income</span>
          <span className="font-mono tabular-nums text-[#F5F0E6] print-text-dark">
            {formatINR(result.taxableIncome)}
          </span>
        </div>

        <div className="flex items-center justify-between text-[#B8B0A4] print-text-muted">
          <span>
            Deductions ({result.regime === "new" ? "Std" : "Std + Ch.VI-A"})
          </span>
          <span className="font-mono tabular-nums text-[#F5F0E6] print-text-dark">
            {formatINR(result.standardDeduction + result.extraDeductions)}
          </span>
        </div>

        <div className="flex items-center justify-between text-[#B8B0A4] print-text-muted">
          <span>Base Slab Tax</span>
          <span className="font-mono tabular-nums text-[#F5F0E6] print-text-dark">
            {formatINR(result.baseTax)}
          </span>
        </div>

        <div className="flex items-center justify-between text-[#B8B0A4] print-text-muted">
          <span>
            {result.marginalRelief > 0
              ? "87A Marginal Relief"
              : "Section 87A Rebate"}
          </span>
          <span
            className={`font-mono tabular-nums ${
              reliefTotal > 0 ? "text-[#00CEA8]" : "text-[#B8B0A4]"
            }`}
          >
            {reliefTotal > 0 ? `-${formatINR(reliefTotal)}` : formatINR(0)}
          </span>
        </div>

        <div className="flex items-center justify-between text-[#B8B0A4] print-text-muted">
          <span>Surcharge</span>
          <span className="font-mono tabular-nums text-[#F5F0E6] print-text-dark">
            {formatINR(result.surcharge)}
          </span>
        </div>

        <div className="flex items-center justify-between text-[#B8B0A4] print-text-muted">
          <span>4% Health & Ed. Cess</span>
          <span className="font-mono tabular-nums text-[#F5F0E6] print-text-dark">
            {formatINR(result.cess)}
          </span>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-[#E8B86D]/15 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs uppercase tracking-wider font-medium text-[#B8B0A4] print-text-muted">
            Total Annual Tax
          </span>
          <span
            className={`font-mono tabular-nums text-lg font-bold ${
              result.totalTax === 0 ? "text-[#00CEA8]" : "text-[#FF7A1A]"
            }`}
          >
            {formatINR(result.totalTax)}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-xs uppercase tracking-wider font-medium text-[#B8B0A4] print-text-muted">
            Monthly Take-Home
          </span>
          <span className="font-mono tabular-nums text-base font-semibold text-[#00CEA8]">
            {formatINR(result.netMonthly)}/mo
          </span>
        </div>
      </div>
    </SpotlightCard>
  );
}

export default function App() {
  const [gross, setGross] = useState<number>(1800000);
  const [salaried, setSalaried] = useState<boolean>(true);
  const [deductions, setDeductions] = useState<Deductions>(INITIAL_DEDUCTIONS);
  const [deductionsOpen, setDeductionsOpen] = useState<boolean>(true);
  const [waterfallRegime, setWaterfallRegime] = useState<"new" | "old">("new");
  const [cDrawerOpen, setCDrawerOpen] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const newResult = useMemo(
    () => calculateNewRegime(gross, salaried),
    [gross, salaried]
  );
  const oldResult = useMemo(
    () => calculateOldRegime(gross, deductions, salaried),
    [gross, deductions, salaried]
  );
  const breakEven = useMemo(
    () => findBreakEvenDeductions(gross, salaried),
    [gross, salaried]
  );

  const isTied = newResult.totalTax === oldResult.totalTax;
  const winner: "new" | "old" =
    newResult.totalTax <= oldResult.totalTax ? "new" : "old";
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
  const maxSlabTax = useMemo(() => {
    const maxVal = Math.max(...activeWaterfall.slabs.map((s) => s.tax), 1);
    return maxVal;
  }, [activeWaterfall.slabs]);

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
      "TAXPULSE // FY 2025-26 SUMMARY",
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

  return (
    <div className="obsidian-canvas relative min-h-screen text-[#F5F0E6]">
      <div className="ambient-glow pointer-events-none fixed inset-x-0 top-0 h-[420px] no-print" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-4 pb-6 border-b border-[#E8B86D]/20 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#121110] border border-[#E8B86D]/40 font-mono text-xs font-semibold tracking-wider text-[#E8B86D]">
              <span className="w-2 h-2 rounded-full bg-[#00CEA8] no-print" />
              TAXPULSE // FY 2025–26
            </span>
            <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#F5F0E6] print-text-dark">
              Indian Income Tax Studio
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2 no-print">
            <div className="inline-flex rounded-xl bg-[#1A1816] p-1 border border-[#E8B86D]/20">
              <button
                type="button"
                onClick={() => setSalaried(true)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  salaried
                    ? "bg-[#E8B86D] text-[#09090B] font-semibold"
                    : "text-[#B8B0A4] hover:text-[#F5F0E6]"
                }`}
              >
                Salaried
              </button>
              <button
                type="button"
                onClick={() => setSalaried(false)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  !salaried
                    ? "bg-[#E8B86D] text-[#09090B] font-semibold"
                    : "text-[#B8B0A4] hover:text-[#F5F0E6]"
                }`}
              >
                Self-Employed
              </button>
            </div>

            <button
              type="button"
              onClick={handleCopySummary}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#121110] border border-[#E8B86D]/25 text-xs font-medium text-[#F5F0E6] hover:border-[#E8B86D]/60 transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#00CEA8]" />
                  <span className="text-[#00CEA8]">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[#E8B86D]" />
                  <span>Copy Summary</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#121110] border border-[#E8B86D]/25 text-xs font-medium text-[#F5F0E6] hover:border-[#E8B86D]/60 transition-colors"
            >
              <Printer className="w-3.5 h-3.5 text-[#E8B86D]" />
              <span>Print Receipt</span>
            </button>

            <a
              href="https://raghvendrasingh-01.github.io/"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#1A1816] border border-[#E8B86D]/25 text-xs font-medium text-[#B8B0A4] hover:text-[#F5F0E6] hover:border-[#E8B86D]/60 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Portfolio</span>
            </a>
          </div>
        </header>

        <div className="hidden print-only mt-4 mb-4 p-4 rounded-xl border border-zinc-300 text-xs">
          <div className="flex flex-wrap justify-between gap-2 font-mono">
            <span>Gross Annual Income: {formatINR(gross)}</span>
            <span>Profile: {salaried ? "Salaried" : "Self-Employed"}</span>
            <span>Old Deductions Claimed: {formatINR(claimedDeductions)}</span>
          </div>
        </div>

        <section className="mt-6 rounded-2xl bg-[#121110] border border-[#E8B86D]/25 p-6 print-card">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00CEA8]/10 border border-[#00CEA8]/30">
                <span className="shiny-badge font-mono text-xs sm:text-sm font-bold tracking-wider uppercase">
                  {heroBadgeText}
                </span>
              </div>
              <p className="text-sm text-[#B8B0A4] print-text-muted max-w-xl">
                Live FY 2025–26 liability across{" "}
                <span className="text-[#F5F0E6] font-mono tabular-nums print-text-dark">
                  {formatINR(gross)}
                </span>{" "}
                gross income ({salaried ? "Salaried" : "Self-Employed"}) including
                Section 87A marginal relief, surcharge & 4% cess.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 lg:gap-6">
              <div className="rounded-xl bg-[#1A1816] border border-[#E8B86D]/15 px-4 py-3 print-card">
                <div className="text-[11px] uppercase tracking-wider text-[#B8B0A4] print-text-muted">
                  Net Monthly In-Hand
                </div>
                <div className="mt-1 font-mono text-xl sm:text-2xl font-bold text-[#00CEA8]">
                  <AnimatedNumber value={bestResult.netMonthly} formatter={formatINR} />
                </div>
              </div>

              <div className="rounded-xl bg-[#1A1816] border border-[#E8B86D]/15 px-4 py-3 print-card">
                <div className="text-[11px] uppercase tracking-wider text-[#B8B0A4] print-text-muted">
                  Annual Tax ({winner === "new" ? "New" : "Old"})
                </div>
                <div
                  className={`mt-1 font-mono text-xl sm:text-2xl font-bold ${
                    bestResult.totalTax === 0 ? "text-[#00CEA8]" : "text-[#FF7A1A]"
                  }`}
                >
                  <AnimatedNumber value={bestResult.totalTax} formatter={formatINR} />
                </div>
              </div>

              <div className="rounded-xl bg-[#1A1816] border border-[#E8B86D]/15 px-4 py-3 print-card">
                <div className="text-[11px] uppercase tracking-wider text-[#B8B0A4] print-text-muted">
                  Effective Tax Rate
                </div>
                <div className="mt-1 font-mono text-xl sm:text-2xl font-bold text-[#F5F0E6] print-text-dark">
                  <AnimatedNumber
                    value={bestResult.effectiveRate}
                    formatter={(n) => `${n.toFixed(2)}%`}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        <main className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-6 no-print">
            <section className="rounded-2xl bg-[#121110] border border-[#E8B86D]/25 p-5 sm:p-6">
              <div className="flex items-center justify-between mb-3">
                <label
                  htmlFor="gross-income-input"
                  className="text-xs font-semibold uppercase tracking-wider text-[#B8B0A4]"
                >
                  Gross Annual Income
                </label>
                <span className="font-mono text-xs text-[#E8B86D] tabular-nums">
                  Std Ded: {salaried ? "₹75K New / ₹50K Old" : "₹0"}
                </span>
              </div>

              <div className="flex items-center gap-2 rounded-xl bg-[#1A1816] border border-[#E8B86D]/30 px-4 py-3 focus-within:border-[#E8B86D]">
                <span className="font-mono text-2xl font-bold text-[#E8B86D]">₹</span>
                <input
                  id="gross-income-input"
                  type="text"
                  inputMode="numeric"
                  value={gross.toLocaleString("en-IN")}
                  onChange={(e) => handleGrossInputChange(e.target.value)}
                  className="w-full bg-transparent font-mono tabular-nums text-2xl sm:text-3xl font-bold text-[#F5F0E6] outline-none"
                />
              </div>

              <div className="mt-5">
                <input
                  type="range"
                  min={300000}
                  max={10000000}
                  step={25000}
                  value={Math.min(10000000, Math.max(300000, gross))}
                  onChange={(e) => setGross(Number(e.target.value))}
                  aria-label="Gross Annual Income Slider"
                  className="fintech-slider w-full"
                />
                <div className="flex justify-between mt-2 font-mono text-[11px] text-[#B8B0A4] tabular-nums">
                  <span>₹3L</span>
                  <span>₹25L</span>
                  <span>₹50L</span>
                  <span>₹75L</span>
                  <span>₹1Cr</span>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {INCOME_PRESETS.map((preset) => {
                  const active = gross === preset.value;
                  return (
                    <button
                      key={preset.value}
                      type="button"
                      onClick={() => setGross(preset.value)}
                      className={`px-3 py-1.5 rounded-lg font-mono text-xs font-medium transition-colors border ${
                        active
                          ? "bg-[#E8B86D] text-[#09090B] border-[#E8B86D] font-semibold"
                          : "bg-[#1A1816] text-[#B8B0A4] border-[#E8B86D]/20 hover:text-[#F5F0E6] hover:border-[#E8B86D]/45"
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="rounded-2xl bg-[#121110] border border-[#E8B86D]/25 p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setDeductionsOpen((o) => !o)}
                  className="flex items-center gap-2 text-left"
                >
                  <SlidersHorizontal className="w-4 h-4 text-[#E8B86D]" />
                  <div>
                    <h2 className="font-display text-base font-bold text-[#F5F0E6]">
                      Old Regime Deductions
                    </h2>
                    <p className="text-xs font-mono tabular-nums text-[#B8B0A4]">
                      Claimed: <span className="text-[#E8B86D]">{formatINR(claimedDeductions)}</span>
                    </p>
                  </div>
                  {deductionsOpen ? (
                    <ChevronUp className="w-4 h-4 text-[#B8B0A4] ml-1" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[#B8B0A4] ml-1" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setDeductions(ZERO_DEDUCTIONS)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#1A1816] border border-[#E8B86D]/20 text-[11px] font-mono text-[#B8B0A4] hover:text-[#F5F0E6]"
                >
                  <RotateCcw className="w-3 h-3" />
                  Clear
                </button>
              </div>

              {deductionsOpen && (
                <div className="mt-5 space-y-4 pt-4 border-t border-[#E8B86D]/15">
                  {DEDUCTION_FIELDS.map((field) => (
                    <div key={field.key} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <div>
                          <span className="font-medium text-[#F5F0E6]">{field.label}</span>
                          <span className="text-[#B8B0A4] ml-1.5">· {field.section}</span>
                        </div>
                        <span className="font-mono tabular-nums text-[#E8B86D] font-semibold">
                          {formatINR(deductions[field.key])}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={field.max}
                        step={field.step}
                        value={deductions[field.key]}
                        onChange={(e) =>
                          handleDeductionChange(field.key, Number(e.target.value))
                        }
                        aria-label={field.label}
                        className="fintech-slider w-full"
                      />
                      <div className="flex justify-between font-mono text-[10px] text-[#B8B0A4]/80">
                        <span>₹0</span>
                        <span>Max {field.maxLabel}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-2xl bg-[#121110] border border-[#E8B86D]/35 p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-[#1A1816] border border-[#E8B86D]/30 text-[#E8B86D]">
                  <Scale className="w-5 h-5" />
                </div>
                <div className="space-y-1.5">
                  <div className="text-xs font-mono uppercase tracking-wider text-[#E8B86D]">
                    Break-Even Finder
                  </div>
                  {breakEven === null ? (
                    <p className="text-sm text-[#B8B0A4] leading-relaxed">
                      New Regime tax is <span className="font-mono text-[#00CEA8]">₹0</span> under
                      Section 87A. Old Regime cannot beat New Regime at{" "}
                      <span className="font-mono text-[#F5F0E6]">{formatINR(gross)}</span>.
                    </p>
                  ) : breakEven === 0 ? (
                    <p className="text-sm text-[#B8B0A4] leading-relaxed">
                      Old Regime already matches or beats New Regime with{" "}
                      <span className="font-mono text-[#00CEA8]">₹0</span> in extra deductions.
                    </p>
                  ) : (
                    <>
                      <p className="text-sm text-[#B8B0A4] leading-relaxed">
                        You need{" "}
                        <span className="font-mono font-bold text-[#F5F0E6] tabular-nums">
                          {formatINR(breakEven)}
                        </span>{" "}
                        in Old Regime deductions (beyond standard deduction) to match or beat New
                        Regime.
                      </p>
                      <p className="text-xs font-mono tabular-nums">
                        {claimedDeductions >= breakEven ? (
                          <span className="text-[#00CEA8]">
                            Exceeds break-even by {formatINR(claimedDeductions - breakEven)}
                          </span>
                        ) : (
                          <span className="text-[#FF7A1A]">
                            Short by {formatINR(breakEven - claimedDeductions)} with current claims
                          </span>
                        )}
                      </p>
                    </>
                  )}
                </div>
              </div>
            </section>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <RegimeCard
                title="New Regime"
                subtitle="Default FY 2025–26 · 7 Slabs"
                result={newResult}
                isWinner={winner === "new"}
                isTied={isTied}
              />
              <RegimeCard
                title="Old Regime"
                subtitle="Deductions Enabled · 4 Slabs"
                result={oldResult}
                isWinner={winner === "old" || isTied}
                isTied={isTied}
              />
            </section>

            <section className="rounded-2xl bg-[#121110] border border-[#E8B86D]/25 p-5 sm:p-6 print-card">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div>
                  <h2 className="font-display text-base font-bold text-[#F5F0E6] print-text-dark">
                    Gross → Take-Home vs Tax
                  </h2>
                  <p className="text-xs text-[#B8B0A4] print-text-muted">
                    Annual income allocation across both regimes
                  </p>
                </div>
                <div className="flex items-center gap-4 text-xs font-mono">
                  <span className="inline-flex items-center gap-1.5 text-[#00CEA8]">
                    <span className="w-2.5 h-2.5 rounded-sm bg-[#00CEA8]" />
                    Take-Home
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[#FF7A1A]">
                    <span className="w-2.5 h-2.5 rounded-sm bg-[#FF7A1A]" />
                    Tax Outflow
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                {[
                  { label: "New Regime", res: newResult },
                  { label: "Old Regime", res: oldResult },
                ].map(({ label, res }) => {
                  const takeHomePct =
                    res.gross > 0 ? (res.netAnnual / res.gross) * 100 : 100;
                  const taxPct = res.gross > 0 ? (res.totalTax / res.gross) * 100 : 0;

                  return (
                    <div key={label} className="space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-[#F5F0E6] print-text-dark">
                          {label}
                        </span>
                        <span className="font-mono tabular-nums text-[#B8B0A4] print-text-muted">
                          <span className="text-[#00CEA8]">{formatINR(res.netAnnual)}</span>{" "}
                          ({takeHomePct.toFixed(1)}%) ·{" "}
                          <span className="text-[#FF7A1A]">{formatINR(res.totalTax)}</span>{" "}
                          ({taxPct.toFixed(1)}%)
                        </span>
                      </div>
                      <div className="h-3.5 w-full rounded-full bg-[#1A1816] overflow-hidden flex border border-[#E8B86D]/15">
                        <div
                          className="h-full bg-[#00CEA8] transition-all duration-300"
                          style={{ width: `${takeHomePct}%` }}
                        />
                        <div
                          className="h-full bg-[#FF7A1A] transition-all duration-300"
                          style={{ width: `${taxPct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="rounded-2xl bg-[#121110] border border-[#E8B86D]/25 p-5 sm:p-6 print-card">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div>
                  <h2 className="font-display text-base font-bold text-[#F5F0E6] print-text-dark">
                    Interactive Slab Waterfall
                  </h2>
                  <p className="text-xs text-[#B8B0A4] print-text-muted">
                    Marginal tax breakdown for{" "}
                    <span className="font-mono text-[#F5F0E6] print-text-dark">
                      {formatINR(activeWaterfall.taxableIncome)}
                    </span>{" "}
                    taxable income
                  </p>
                </div>

                <div className="inline-flex rounded-xl bg-[#1A1816] p-1 border border-[#E8B86D]/20 no-print">
                  <button
                    type="button"
                    onClick={() => setWaterfallRegime("new")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      waterfallRegime === "new"
                        ? "bg-[#E8B86D] text-[#09090B] font-semibold"
                        : "text-[#B8B0A4] hover:text-[#F5F0E6]"
                    }`}
                  >
                    New Regime
                  </button>
                  <button
                    type="button"
                    onClick={() => setWaterfallRegime("old")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      waterfallRegime === "old"
                        ? "bg-[#E8B86D] text-[#09090B] font-semibold"
                        : "text-[#B8B0A4] hover:text-[#F5F0E6]"
                    }`}
                  >
                    Old Regime
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {activeWaterfall.slabs.map((slab) => {
                  const barPct =
                    slab.tax > 0 ? Math.max(4, (slab.tax / maxSlabTax) * 100) : 0;
                  return (
                    <div
                      key={slab.label}
                      className="grid grid-cols-12 items-center gap-2 sm:gap-3 text-xs"
                    >
                      <div className="col-span-4 sm:col-span-3 flex items-center gap-2">
                        <span className="font-mono text-[#F5F0E6] print-text-dark truncate">
                          {slab.label}
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-[#1A1816] border border-[#E8B86D]/20 font-mono text-[10px] text-[#E8B86D] print-text-dark">
                          {slab.rate}%
                        </span>
                      </div>

                      <div className="col-span-5 sm:col-span-6">
                        <div className="h-2.5 w-full rounded-full bg-[#1A1816] overflow-hidden border border-[#E8B86D]/10">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              slab.rate === 0 ? "bg-[#00CEA8]/40" : "bg-[#FF7A1A]"
                            }`}
                            style={{ width: `${barPct}%` }}
                          />
                        </div>
                        <div className="mt-0.5 font-mono text-[10px] text-[#B8B0A4] tabular-nums print-text-muted">
                          Taxed: {formatINR(slab.taxableAmount)}
                        </div>
                      </div>

                      <div className="col-span-3 text-right font-mono tabular-nums font-semibold text-[#F5F0E6] print-text-dark">
                        {formatINR(slab.tax)}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-5 pt-4 border-t border-[#E8B86D]/15 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono tabular-nums">
                <div>
                  <span className="text-[#B8B0A4] block print-text-muted">Base Tax</span>
                  <span className="text-[#F5F0E6] font-semibold print-text-dark">
                    {formatINR(activeWaterfall.baseTax)}
                  </span>
                </div>
                <div>
                  <span className="text-[#B8B0A4] block print-text-muted">
                    87A / Relief
                  </span>
                  <span className="text-[#00CEA8] font-semibold">
                    -{formatINR(activeWaterfall.rebate87A + activeWaterfall.marginalRelief)}
                  </span>
                </div>
                <div>
                  <span className="text-[#B8B0A4] block print-text-muted">
                    Surcharge + Cess
                  </span>
                  <span className="text-[#F5F0E6] font-semibold print-text-dark">
                    {formatINR(activeWaterfall.surcharge + activeWaterfall.cess)}
                  </span>
                </div>
                <div>
                  <span className="text-[#B8B0A4] block print-text-muted">Final Tax</span>
                  <span
                    className={`font-bold ${
                      activeWaterfall.totalTax === 0 ? "text-[#00CEA8]" : "text-[#FF7A1A]"
                    }`}
                  >
                    {formatINR(activeWaterfall.totalTax)}
                  </span>
                </div>
              </div>
            </section>

            <section className="rounded-2xl bg-[#121110] border border-[#E8B86D]/20 overflow-hidden no-print">
              <button
                type="button"
                onClick={() => setCDrawerOpen((o) => !o)}
                className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-[#1A1816]/60 transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <Code2 className="w-4 h-4 text-[#E8B86D]" />
                  <span className="font-display text-sm font-bold text-[#F5F0E6]">
                    View Original C Implementation
                  </span>
                  <span className="font-mono text-[11px] text-[#B8B0A4] hidden sm:inline">
                    Legacy CLI Artifact
                  </span>
                </div>
                {cDrawerOpen ? (
                  <ChevronUp className="w-4 h-4 text-[#B8B0A4]" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#B8B0A4]" />
                )}
              </button>

              {cDrawerOpen && (
                <div className="px-5 pb-5 border-t border-[#E8B86D]/15">
                  <pre className="mt-4 max-h-96 overflow-auto rounded-xl bg-[#09090B] border border-[#E8B86D]/15 p-4 font-mono text-xs text-[#B8B0A4] leading-relaxed">
                    {ORIGINAL_C_SOURCE}
                  </pre>
                </div>
              )}
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
