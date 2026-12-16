import { DEDUCTION_FIELDS } from "../data/calculator";
import { formatINR, type Deductions, type RegimeResult } from "../utils/taxEngine";

interface PrintReceiptProps {
  gross: number;
  salaried: boolean;
  deductions: Deductions;
  newResult: RegimeResult;
  oldResult: RegimeResult;
  claimedDeductions: number;
  breakEven: number | null;
  winner: "new" | "old";
  isTied: boolean;
  savings: number;
  heroBadgeText: string;
}

function SlabTable({ result }: { result: RegimeResult }) {
  return (
    <table className="pr-table pr-table--slabs">
      <thead>
        <tr>
          <th>Slab</th>
          <th>Rate</th>
          <th>Amount taxed</th>
          <th>Tax</th>
        </tr>
      </thead>
      <tbody>
        {result.slabs.map((slab) => (
          <tr key={slab.label}>
            <td>{slab.label}</td>
            <td>{slab.rate}%</td>
            <td>{formatINR(slab.taxableAmount)}</td>
            <td>{formatINR(slab.tax)}</td>
          </tr>
        ))}
        <tr className="pr-table__total">
          <td colSpan={3}>Base slab tax</td>
          <td>{formatINR(result.baseTax)}</td>
        </tr>
      </tbody>
    </table>
  );
}

export function PrintReceipt({
  gross,
  salaried,
  deductions,
  newResult,
  oldResult,
  claimedDeductions,
  breakEven,
  winner,
  isTied,
  savings,
  heroBadgeText,
}: PrintReceiptProps) {
  const breakEvenLine =
    breakEven === null
      ? "N/A — New Regime has zero tax under Section 87A"
      : breakEven === 0
        ? `${formatINR(0)} — Old Regime already matches or beats New Regime`
        : formatINR(breakEven);

  const compareRows: Array<{ label: string; newValue: string; oldValue: string; strong?: boolean }> = [
    { label: "Gross annual income", newValue: formatINR(gross), oldValue: formatINR(gross) },
    {
      label: "Standard deduction",
      newValue: formatINR(newResult.standardDeduction),
      oldValue: formatINR(oldResult.standardDeduction),
    },
    {
      label: "Chapter VI-A deductions",
      newValue: formatINR(newResult.extraDeductions),
      oldValue: formatINR(oldResult.extraDeductions),
    },
    {
      label: "Taxable income",
      newValue: formatINR(newResult.taxableIncome),
      oldValue: formatINR(oldResult.taxableIncome),
    },
    { label: "Base slab tax", newValue: formatINR(newResult.baseTax), oldValue: formatINR(oldResult.baseTax) },
    {
      label: "Section 87A rebate",
      newValue: newResult.rebate87A > 0 ? `-${formatINR(newResult.rebate87A)}` : formatINR(0),
      oldValue: oldResult.rebate87A > 0 ? `-${formatINR(oldResult.rebate87A)}` : formatINR(0),
    },
    {
      label: "87A marginal relief",
      newValue: newResult.marginalRelief > 0 ? `-${formatINR(newResult.marginalRelief)}` : formatINR(0),
      oldValue: oldResult.marginalRelief > 0 ? `-${formatINR(oldResult.marginalRelief)}` : formatINR(0),
    },
    { label: "Surcharge", newValue: formatINR(newResult.surcharge), oldValue: formatINR(oldResult.surcharge) },
    {
      label: "Health & education cess (4%)",
      newValue: formatINR(newResult.cess),
      oldValue: formatINR(oldResult.cess),
    },
    {
      label: "Total annual tax",
      newValue: formatINR(newResult.totalTax),
      oldValue: formatINR(oldResult.totalTax),
      strong: true,
    },
    { label: "Net annual take-home", newValue: formatINR(newResult.netAnnual), oldValue: formatINR(oldResult.netAnnual) },
    { label: "Monthly take-home", newValue: formatINR(newResult.netMonthly), oldValue: formatINR(oldResult.netMonthly) },
    {
      label: "Effective tax rate",
      newValue: `${newResult.effectiveRate.toFixed(2)}%`,
      oldValue: `${oldResult.effectiveRate.toFixed(2)}%`,
    },
  ];

  const allocationRow = (label: string, result: RegimeResult) => {
    const takeHomePct = result.gross > 0 ? (result.netAnnual / result.gross) * 100 : 100;
    const taxPct = result.gross > 0 ? (result.totalTax / result.gross) * 100 : 0;
    return (
      <tr key={label}>
        <td>{label}</td>
        <td>
          {formatINR(result.netAnnual)} ({takeHomePct.toFixed(1)}%)
        </td>
        <td>
          {formatINR(result.totalTax)} ({taxPct.toFixed(1)}%)
        </td>
      </tr>
    );
  };

  return (
    <div className="print-receipt">
      <header className="pr-head">
        <div>
          <div className="pr-brand">
            Tax Calculator<span>.</span>
          </div>
          <div className="pr-kicker">The Ledger Edition · Income Tax Studio</div>
        </div>
        <div className="pr-doc">
          <div className="pr-doc-title">Certificate of Estimate</div>
          <div className="pr-doc-meta">FY 2025–26 (AY 2026–27) · Not a filing document</div>
        </div>
      </header>

      <div className="pr-rule" />

      <section className="pr-summary">
        <div>
          <span>Gross annual income</span>
          <strong>{formatINR(gross)}</strong>
        </div>
        <div>
          <span>Taxpayer profile</span>
          <strong>{salaried ? "Salaried" : "Self-Employed"}</strong>
        </div>
        <div>
          <span>Recommendation</span>
          <strong>{heroBadgeText}</strong>
        </div>
        <div>
          <span>Old deductions claimed</span>
          <strong>{formatINR(claimedDeductions)}</strong>
        </div>
        <div>
          <span>Break-even deductions</span>
          <strong>{breakEvenLine}</strong>
        </div>
        <div>
          <span>Recommended regime</span>
          <strong>{isTied ? "Tied" : winner === "new" ? "New Regime" : "Old Regime"}</strong>
        </div>
      </section>

      <section className="pr-section">
        <h2>Side-by-side regime statement</h2>
        <table className="pr-table pr-table--compare">
          <thead>
            <tr>
              <th>Particulars</th>
              <th className="pr-num">New Regime</th>
              <th className="pr-num">Old Regime</th>
            </tr>
          </thead>
          <tbody>
            {compareRows.map((row) => (
              <tr key={row.label} className={row.strong ? "pr-table__total" : undefined}>
                <td>{row.label}</td>
                <td className="pr-num">{row.newValue}</td>
                <td className="pr-num">{row.oldValue}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="pr-section pr-two-col">
        <div>
          <h2>Old regime deductions claimed</h2>
          <table className="pr-table pr-table--slabs">
            <thead>
              <tr>
                <th>Provision</th>
                <th>Cap</th>
                <th className="pr-num">Claimed</th>
              </tr>
            </thead>
            <tbody>
              {DEDUCTION_FIELDS.map((field) => (
                <tr key={field.key}>
                  <td>
                    {field.label} <span className="pr-muted">· {field.section}</span>
                  </td>
                  <td>{field.maxLabel}</td>
                  <td className="pr-num">{formatINR(deductions[field.key])}</td>
                </tr>
              ))}
              <tr className="pr-table__total">
                <td colSpan={2}>Total allowed (capped)</td>
                <td className="pr-num">{formatINR(oldResult.extraDeductions)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div>
          <h2>Gross allocation & break-even</h2>
          <table className="pr-table pr-table--slabs">
            <thead>
              <tr>
                <th>Regime</th>
                <th className="pr-num">Take-home</th>
                <th className="pr-num">Tax outflow</th>
              </tr>
            </thead>
            <tbody>
              {allocationRow("New Regime", newResult)}
              {allocationRow("Old Regime", oldResult)}
            </tbody>
          </table>
          <p className="pr-note">
            <strong>Regime gap:</strong> {formatINR(savings)} per year
            {isTied ? " (both regimes land on the same tax)." : " in favour of the recommended regime."}
          </p>
          <p className="pr-note">
            <strong>Break-even note:</strong>{" "}
            {breakEven === null
              ? "New Regime tax is ₹0 under Section 87A, so Old Regime cannot beat it at this income."
              : breakEven === 0
                ? "Old Regime already matches or beats New Regime with ₹0 in extra deductions."
                : `Old Regime needs ${formatINR(breakEven)} in extra deductions to match or beat New Regime. ${
                    claimedDeductions >= breakEven
                      ? `Current claims exceed this by ${formatINR(claimedDeductions - breakEven)}.`
                      : `Current claims fall short by ${formatINR(breakEven - claimedDeductions)}.`
                  }`}
          </p>
        </div>
      </section>

      <section className="pr-section">
        <h2>Slab-wise computation</h2>
        <div className="pr-two-col">
          <div>
            <h3>New Regime · taxable {formatINR(newResult.taxableIncome)}</h3>
            <SlabTable result={newResult} />
          </div>
          <div>
            <h3>Old Regime · taxable {formatINR(oldResult.taxableIncome)}</h3>
            <SlabTable result={oldResult} />
          </div>
        </div>
      </section>

      <section className="pr-section pr-assumptions">
        <h2>Notes & assumptions</h2>
        <p>
          Computed for FY 2025–26 under the new regime slabs (nil up to ₹4L, then 5%, 10%, 15%, 20%, 25%
          and 30% above ₹24L; ₹75,000 salaried standard deduction) and old regime slabs (nil up to
          ₹2.5L, 5% to ₹5L, 20% to ₹10L, 30% above; ₹50,000 salaried standard deduction). Includes
          Section 87A rebate with marginal relief where applicable, surcharge above ₹50L and 4% health
          & education cess. Professional tax, HRA reasonableness tests and other exemptions are not
          modelled. This estimate is for planning only and is not tax advice.
        </p>
      </section>

      <footer className="pr-foot">
        <span>Tax Calculator · The Ledger Edition · Estimates for FY 2025–26</span>
        <span>Generated locally in your browser · Not tax advice</span>
      </footer>
    </div>
  );
}

export default PrintReceipt;
