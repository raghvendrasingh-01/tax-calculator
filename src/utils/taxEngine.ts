export interface Deductions {
  sec80C: number;
  sec80D: number;
  hra: number;
  nps: number;
  homeLoan: number;
}

export interface SlabRow {
  label: string;
  rate: number;
  taxableAmount: number;
  tax: number;
}

export interface RegimeResult {
  regime: "old" | "new";
  gross: number;
  standardDeduction: number;
  extraDeductions: number;
  taxableIncome: number;
  slabs: SlabRow[];
  baseTax: number;
  rebate87A: number;
  marginalRelief: number;
  surcharge: number;
  cess: number;
  totalTax: number;
  effectiveRate: number;
  netAnnual: number;
  netMonthly: number;
}

const computeSlabs = (
  taxable: number,
  brackets: Array<{ upTo: number; rate: number; label: string }>
): { slabs: SlabRow[]; baseTax: number } => {
  let prev = 0;
  let baseTax = 0;
  const slabs: SlabRow[] = brackets.map((b) => {
    const span = Math.max(0, Math.min(taxable, b.upTo) - prev);
    const tax = span * b.rate;
    baseTax += tax;
    prev = b.upTo;
    return { label: b.label, rate: b.rate * 100, taxableAmount: span, tax };
  });
  return { slabs, baseTax };
};

const computeSurcharge = (taxable: number, taxAfterRebate: number, isNew: boolean): number => {
  if (taxAfterRebate <= 0 || taxable <= 5000000) return 0;
  let rate = 0;
  let threshold = 5000000;
  if (taxable > 50000000 && !isNew) {
    rate = 0.37;
    threshold = 50000000;
  } else if (taxable > 20000000) {
    rate = 0.25;
    threshold = 20000000;
  } else if (taxable > 10000000) {
    rate = 0.15;
    threshold = 10000000;
  } else {
    rate = 0.1;
    threshold = 5000000;
  }
  const raw = taxAfterRebate * rate;
  const excess = taxable - threshold;
  return Math.min(raw, Math.max(0, excess * 0.7));
};

export const calculateNewRegime = (gross: number, salaried = true): RegimeResult => {
  const g = Math.max(0, gross);
  const standardDeduction = salaried ? Math.min(75000, g) : 0;
  const taxableIncome = Math.max(0, g - standardDeduction);
  const { slabs, baseTax } = computeSlabs(taxableIncome, [
    { upTo: 400000, rate: 0, label: "₹0 – ₹4L" },
    { upTo: 800000, rate: 0.05, label: "₹4L – ₹8L" },
    { upTo: 1200000, rate: 0.1, label: "₹8L – ₹12L" },
    { upTo: 1600000, rate: 0.15, label: "₹12L – ₹16L" },
    { upTo: 2000000, rate: 0.2, label: "₹16L – ₹20L" },
    { upTo: 2400000, rate: 0.25, label: "₹20L – ₹24L" },
    { upTo: Infinity, rate: 0.3, label: "Above ₹24L" },
  ]);

  let rebate87A = 0;
  let marginalRelief = 0;
  let taxAfterRebate = baseTax;

  if (taxableIncome <= 1200000) {
    rebate87A = baseTax;
    taxAfterRebate = 0;
  } else {
    const excessOver12L = taxableIncome - 1200000;
    if (baseTax > excessOver12L) {
      marginalRelief = baseTax - excessOver12L;
      taxAfterRebate = excessOver12L;
    }
  }

  const surcharge = computeSurcharge(taxableIncome, taxAfterRebate, true);
  const cess = (taxAfterRebate + surcharge) * 0.04;
  const totalTax = Math.round(taxAfterRebate + surcharge + cess);
  const netAnnual = Math.max(0, g - totalTax);

  return {
    regime: "new",
    gross: g,
    standardDeduction,
    extraDeductions: 0,
    taxableIncome,
    slabs,
    baseTax,
    rebate87A,
    marginalRelief,
    surcharge,
    cess,
    totalTax,
    effectiveRate: g > 0 ? (totalTax / g) * 100 : 0,
    netAnnual,
    netMonthly: Math.round(netAnnual / 12),
  };
};

export const calculateOldRegime = (gross: number, d: Deductions, salaried = true): RegimeResult => {
  const g = Math.max(0, gross);
  const standardDeduction = salaried ? Math.min(50000, g) : 0;
  const extraDeductions =
    Math.min(150000, Math.max(0, d.sec80C)) +
    Math.min(100000, Math.max(0, d.sec80D)) +
    Math.max(0, d.hra) +
    Math.min(50000, Math.max(0, d.nps)) +
    Math.min(200000, Math.max(0, d.homeLoan));
  const taxableIncome = Math.max(0, g - standardDeduction - extraDeductions);
  const { slabs, baseTax } = computeSlabs(taxableIncome, [
    { upTo: 250000, rate: 0, label: "₹0 – ₹2.5L" },
    { upTo: 500000, rate: 0.05, label: "₹2.5L – ₹5L" },
    { upTo: 1000000, rate: 0.2, label: "₹5L – ₹10L" },
    { upTo: Infinity, rate: 0.3, label: "Above ₹10L" },
  ]);

  const rebate87A = taxableIncome <= 500000 ? baseTax : 0;
  const taxAfterRebate = baseTax - rebate87A;
  const surcharge = computeSurcharge(taxableIncome, taxAfterRebate, false);
  const cess = (taxAfterRebate + surcharge) * 0.04;
  const totalTax = Math.round(taxAfterRebate + surcharge + cess);
  const netAnnual = Math.max(0, g - totalTax);

  return {
    regime: "old",
    gross: g,
    standardDeduction,
    extraDeductions,
    taxableIncome,
    slabs,
    baseTax,
    rebate87A,
    marginalRelief: 0,
    surcharge,
    cess,
    totalTax,
    effectiveRate: g > 0 ? (totalTax / g) * 100 : 0,
    netAnnual,
    netMonthly: Math.round(netAnnual / 12),
  };
};

export const findBreakEvenDeductions = (gross: number, salaried = true): number | null => {
  const target = calculateNewRegime(gross, salaried).totalTax;
  if (target === 0) return null;
  const zeroDed = calculateOldRegime(gross, { sec80C: 0, sec80D: 0, hra: 0, nps: 0, homeLoan: 0 }, salaried).totalTax;
  if (zeroDed <= target) return 0;
  let lo = 0;
  let hi = gross;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    const tax = calculateOldRegime(gross, { sec80C: 0, sec80D: 0, hra: mid, nps: 0, homeLoan: 0 }, salaried).totalTax;
    if (tax <= target) hi = mid;
    else lo = mid;
  }
  return Math.ceil(hi / 1000) * 1000;
};

export const formatINR = (n: number): string =>
  "₹" + Math.round(n).toLocaleString("en-IN");
