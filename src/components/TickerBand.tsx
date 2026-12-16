const ITEMS: Array<{ text: string; tone: "serif" | "mono" }> = [
  { text: "FY 2025–26", tone: "mono" },
  { text: "New regime · 7 slabs", tone: "serif" },
  { text: "Old regime · 4 slabs", tone: "mono" },
  { text: "Section 87A rebate up to ₹60,000", tone: "serif" },
  { text: "Standard deduction ₹75,000 new / ₹50,000 old", tone: "mono" },
  { text: "4% health & education cess", tone: "serif" },
  { text: "Surcharge above ₹50L", tone: "mono" },
  { text: "Zero tax up to ₹12.75L salaried, new regime", tone: "serif" },
];

function TickerGroup({ duplicate }: { duplicate: boolean }) {
  return (
    <div className="ticker__group" aria-hidden={duplicate ? "true" : undefined}>
      {ITEMS.map((item, index) => (
        <span key={`${item.text}-${index}`} className="ticker__pair">
          <span className={`ticker__item ${item.tone === "mono" ? "ticker__item--mono" : "ticker__item--serif"}`}>
            {item.text}
          </span>
          <span className="ticker__star" aria-hidden="true">
            ✳
          </span>
        </span>
      ))}
    </div>
  );
}

export function TickerBand() {
  return (
    <div className="ticker-band no-print" aria-label="Fiscal year facts">
      <div className="ticker__track">
        <TickerGroup duplicate={false} />
        <TickerGroup duplicate />
      </div>
    </div>
  );
}

export default TickerBand;
