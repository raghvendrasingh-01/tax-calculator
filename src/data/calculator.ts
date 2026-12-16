import type { Deductions } from "../utils/taxEngine";

export const INITIAL_DEDUCTIONS: Deductions = {
  sec80C: 150000,
  sec80D: 25000,
  hra: 0,
  nps: 0,
  homeLoan: 0,
};

export const ZERO_DEDUCTIONS: Deductions = {
  sec80C: 0,
  sec80D: 0,
  hra: 0,
  nps: 0,
  homeLoan: 0,
};

export const INCOME_PRESETS = [
  { label: "₹8L", value: 800000 },
  { label: "₹12.75L", value: 1275000 },
  { label: "₹18L", value: 1800000 },
  { label: "₹24L", value: 2400000 },
  { label: "₹50L", value: 5000000 },
];

export interface DeductionField {
  key: keyof Deductions;
  label: string;
  section: string;
  max: number;
  step: number;
  maxLabel: string;
}

export const DEDUCTION_FIELDS: DeductionField[] = [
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

export const SLAB_RATE_COLORS: Record<number, string> = {
  0: "#2E8C84",
  5: "#E8C25A",
  10: "#F0B429",
  15: "#F08B3E",
  20: "#E2542C",
  25: "#C9482A",
  30: "#A93226",
};

export const PORTFOLIO_URL = "https://raghvendrasingh-01.github.io/";
