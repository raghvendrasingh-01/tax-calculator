import { ArrowLeft, Check, Copy, Printer } from "lucide-react";
import ShinyText from "./reactbits/ShinyText";
import { Guilloche } from "./Guilloche";
import { PORTFOLIO_URL } from "../data/calculator";

const NAV_ITEMS = [
  { id: "cover", label: "Cover", index: "00" },
  { id: "studio", label: "Studio", index: "01" },
  { id: "slabs", label: "Slabs", index: "02" },
  { id: "method", label: "Method", index: "03" },
];

interface MastheadProps {
  heroBadgeText: string;
  copied: boolean;
  activeSection: string;
  onCopySummary: () => void;
  onPrint: () => void;
}

export function Masthead({ heroBadgeText, copied, activeSection, onCopySummary, onPrint }: MastheadProps) {
  return (
    <>
      <div className="topstrip no-print">
        <div className="wrap topstrip__inner">
          <span className="micro topstrip__meta">
            <span className="live-dot" aria-hidden="true" />
            <span className="hidden sm:inline">Vol. 02 · The Ledger Edition</span>
            <span className="sm:hidden">FY 2025–26</span>
          </span>
          <ShinyText
            text={heroBadgeText}
            className="topstrip__phrase"
            color="#D8D1C2"
            shineColor="#F0B429"
            speed={4}
            angle={108}
            shineWidth={58}
            softness={0.85}
            trigger="loop"
          />
          <span className="micro topstrip__meta topstrip__meta--right hidden md:flex">
            AY 2026–27 <span className="topstrip__sep">/</span> ₹ INR
          </span>
        </div>
      </div>

      <header className="masthead no-print">
        <div className="wrap masthead__inner">
          <a className="brand" href="#cover" aria-label="Tax Calculator — The Ledger Edition, back to cover">
            <span className="brand__seal" aria-hidden="true">
              <Guilloche loops={22} strokeWidth={1.5} />
            </span>
            <span className="brand__text">
              <span className="brand__name">
                Tax Calculator<span className="brand__dot">.</span>
              </span>
              <span className="brand__sub">The Ledger Edition</span>
            </span>
          </a>

          <nav className="masthead__nav" aria-label="Section navigation">
            {NAV_ITEMS.map((item) => {
              const active = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className={`nav-link${active ? " is-active" : ""}`}
                  aria-current={active ? "location" : undefined}
                >
                  <span className="nav-link__index">{item.index}</span>
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="masthead__actions">
            <button
              type="button"
              onClick={onCopySummary}
              className={`btn btn--ink${copied ? " btn--is-done" : ""}`}
              aria-label="Copy summary to clipboard"
            >
              {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
              <span className="hidden sm:inline">{copied ? "Copied" : "Copy Summary"}</span>
              <span className="sm:hidden">{copied ? "Copied" : "Copy"}</span>
            </button>

            <button type="button" onClick={onPrint} className="btn" aria-label="Print receipt">
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Print Receipt</span>
              <span className="sm:hidden">Print</span>
            </button>

            <a href={PORTFOLIO_URL} className="btn btn--ghost" aria-label="Back to Portfolio">
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden md:inline">Back to Portfolio</span>
              <span className="md:hidden">Portfolio</span>
            </a>
          </div>
        </div>
      </header>
    </>
  );
}

export default Masthead;
