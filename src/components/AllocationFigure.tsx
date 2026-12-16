import { formatINR } from "../utils/taxEngine";

interface AllocationFigureProps {
  newTax: number;
  newNet: number;
  oldTax: number;
  oldNet: number;
  gross: number;
}

const ROWS = [
  { key: "new", label: "New Regime", note: "Default slabs" },
  { key: "old", label: "Old Regime", note: "With Chapter VI-A" },
] as const;

export function AllocationFigure({ newTax, newNet, oldTax, oldNet, gross }: AllocationFigureProps) {
  const data = {
    new: { tax: newTax, net: newNet },
    old: { tax: oldTax, net: oldNet },
  };

  return (
    <figure className="figure-panel">
      <div className="figure__head">
        <div>
          <div className="micro micro--vermilion">Fig. 01 — Allocation</div>
          <h3 className="figure__title">Gross → take-home vs tax</h3>
          <p className="figure__deck">Annual income allocation across both regimes</p>
        </div>
        <div className="figure__legend" aria-hidden="true">
          <span className="figure__legend-item">
            <span className="swatch swatch--takehome" /> Take-home
          </span>
          <span className="figure__legend-item">
            <span className="swatch swatch--tax" /> Tax outflow
          </span>
        </div>
      </div>

      <div className="figure__rows">
        {ROWS.map((row) => {
          const values = data[row.key];
          const takeHomePct = gross > 0 ? (values.net / gross) * 100 : 100;
          const taxPct = gross > 0 ? (values.tax / gross) * 100 : 0;
          return (
            <div key={row.key} className="alloc-row">
              <div className="alloc-row__meta">
                <div className="alloc-row__name">
                  <span>{row.label}</span>
                  <span className="alloc-row__note">{row.note}</span>
                </div>
                <div className="alloc-row__numbers">
                  <span className="alloc-row__take">
                    {formatINR(values.net)} <span>({takeHomePct.toFixed(1)}%)</span>
                  </span>
                  <span className="alloc-row__slash" aria-hidden="true">
                    ·
                  </span>
                  <span className="alloc-row__tax">
                    {formatINR(values.tax)} <span>({taxPct.toFixed(1)}%)</span>
                  </span>
                </div>
              </div>
              <div
                className="alloc-bar"
                role="img"
                aria-label={`${row.label}: take-home ${takeHomePct.toFixed(1)} percent, tax outflow ${taxPct.toFixed(1)} percent`}
              >
                <div className="alloc-bar__take" style={{ width: `${takeHomePct}%` }} />
                <div className="alloc-bar__tax" style={{ width: `${taxPct}%` }} />
              </div>
            </div>
          );
        })}
      </div>

      <figcaption className="figure__caption">
        <span>Fig. 01</span>
        <span className="figure__caption-rule" aria-hidden="true" />
        <span>Share of gross annual income · computed live</span>
      </figcaption>
    </figure>
  );
}

export default AllocationFigure;
