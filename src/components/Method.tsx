import { useState } from "react";
import {
  ArrowUp,
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronUp,
  Code2,
  Copy,
} from "lucide-react";
import ScrollReveal from "./reactbits/ScrollReveal";
import { Guilloche } from "./Guilloche";
import { PORTFOLIO_URL } from "../data/calculator";
import { ORIGINAL_C_SOURCE } from "../data/originalSource";

const NOTES = [
  {
    title: "New regime · FY 2025–26",
    body: "Seven slabs: nil up to ₹4L, then 5%, 10%, 15%, 20%, 25% and 30% above ₹24L. A ₹75,000 standard deduction applies to salaried income.",
  },
  {
    title: "Old regime",
    body: "Four slabs: nil up to ₹2.5L, 5% to ₹5L, 20% to ₹10L and 30% above. A ₹50,000 standard deduction applies to salaried income.",
  },
  {
    title: "Section 87A rebate",
    body: "New regime: full rebate when taxable income is up to ₹12L, with marginal relief just above it. Old regime: full rebate up to ₹5L taxable.",
  },
  {
    title: "Surcharge & cess",
    body: "Surcharge of 10% above ₹50L, 15% above ₹1Cr and 25% above ₹2Cr (37% above ₹5Cr in the old regime), capped at 70% of income over the threshold. Health & education cess is 4% of tax plus surcharge.",
  },
  {
    title: "Chapter VI-A caps",
    body: "80C ₹1.5L, 80D ₹1L, NPS 80CCD(1B) ₹50K, home-loan interest ₹2L; HRA is taken as entered. These deductions reduce old-regime taxable income only.",
  },
  {
    title: "An estimate, not advice",
    body: "Professional tax, HRA reasonableness tests and other exemptions are not modelled. Figures are rounded to the nearest rupee; verify before filing.",
  },
];

const KEY_FIGURES = [
  { label: "New regime slabs", value: "7" },
  { label: "Old regime slabs", value: "4" },
  { label: "Standard deduction (new / old)", value: "₹75K / ₹50K" },
  { label: "87A rebate ceiling (new)", value: "₹12L taxable" },
  { label: "87A rebate ceiling (old)", value: "₹5L taxable" },
  { label: "Health & education cess", value: "4%" },
  { label: "Surcharge begins", value: "Above ₹50L" },
];

const C_SOURCE_LINES = ORIGINAL_C_SOURCE.split("\n");

export function Method() {
  const [cDrawerOpen, setCDrawerOpen] = useState(false);
  const [sourceCopied, setSourceCopied] = useState(false);

  const handleCopySource = async () => {
    try {
      await navigator.clipboard.writeText(ORIGINAL_C_SOURCE);
      setSourceCopied(true);
      window.setTimeout(() => setSourceCopied(false), 2000);
    } catch {
      setSourceCopied(false);
    }
  };

  return (
    <section id="method" className="method" aria-labelledby="method-title">
      <div className="wrap section-pad">
        <header className="section-head">
          <div className="section-head__index" aria-hidden="true">
            03
          </div>
          <div className="section-head__main">
            <div className="micro micro--vermilion">Method &amp; Sources</div>
            <h2 id="method-title" className="section-title">
              The working behind <em>the numbers.</em>
            </h2>
          </div>
          <p className="section-head__deck">
            Every figure here follows the FY 2025–26 slabs, rebates and caps — laid out in the open
            so you can check the arithmetic yourself.
          </p>
        </header>

        <div className="pull-quote-wrap">
          <ScrollReveal
            containerClassName="pull-quote"
            textClassName="pull-quote-text"
            enableBlur
            blurStrength={5}
            baseOpacity={0.18}
            baseRotation={0.4}
            baseOffset={10}
            splitBy="words"
            effect="rise"
            mode="enter"
            duration={0.9}
            stagger={0.035}
            highlightColor="#E2542C"
          >
            {
              "An estimate is only as honest as its footnotes. Tax Calculator runs both regimes side by side in your browser — no accounts, no tracking, no server round-trip."
            }
          </ScrollReveal>
        </div>

        <div className="method__grid">
          <div className="notes-block">
            <div className="block-heading">
              <span className="micro micro--vermilion">Notes &amp; assumptions</span>
              <span className="block-heading__rule" aria-hidden="true" />
            </div>
            <ol className="notes-list">
              {NOTES.map((note, index) => (
                <li key={note.title} className="note-item">
                  <span className="note-item__index" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="note-item__title">{note.title}</h3>
                    <p className="note-item__body">{note.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <aside className="key-figures" aria-label="Key figures at a glance">
            <Guilloche className="key-figures__rosette" loops={26} strokeWidth={1.1} />
            <div className="micro key-figures__kicker">Key figures · FY 2025–26</div>
            <h3 className="key-figures__title">At a glance</h3>
            <dl className="kv-list">
              {KEY_FIGURES.map((row) => (
                <div key={row.label} className="kv-row">
                  <dt>{row.label}</dt>
                  <dd>{row.value}</dd>
                </div>
              ))}
            </dl>
            <p className="key-figures__note">
              Both regimes are computed independently, then compared rupee for rupee.
            </p>
          </aside>
        </div>

        <section className="archive" aria-label="Original C implementation archive">
          <button
            type="button"
            className="archive__toggle"
            onClick={() => setCDrawerOpen((open) => !open)}
            aria-expanded={cDrawerOpen}
            aria-controls="c-archive-panel"
          >
            <span className="archive__icon" aria-hidden="true">
              <Code2 className="h-4 w-4" />
            </span>
            <span className="archive__toggle-text">
              <span className="micro archive__kicker">From the archive · Legacy CLI artifact</span>
              <span className="archive__title">View Original C Implementation</span>
            </span>
            <span className="archive__chevron" aria-hidden="true">
              {cDrawerOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </span>
          </button>

          {cDrawerOpen && (
            <div id="c-archive-panel" className="archive__body">
              <div className="code-head">
                <span className="code-head__file">
                  tax_calculator_cli.c
                  <span className="code-head__meta"> · {C_SOURCE_LINES.length} lines · C</span>
                </span>
                <button
                  type="button"
                  className="code-copy"
                  onClick={handleCopySource}
                  aria-label="Copy original C source"
                >
                  {sourceCopied ? (
                    <Check className="h-3 w-3" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3 w-3" aria-hidden="true" />
                  )}
                  {sourceCopied ? "Copied" : "Copy source"}
                </button>
              </div>
              <pre className="code-block" tabIndex={0} aria-label="Original C implementation source code">
                <code>
                  {C_SOURCE_LINES.map((line, index) => (
                    <span key={index} className="code-line" data-line={index + 1}>
                      {line.length > 0 ? line : " "}
                    </span>
                  ))}
                </code>
              </pre>
            </div>
          )}
        </section>
      </div>

      <footer className="colophon" aria-label="Colophon">
        <div className="wrap">
          <div className="colophon__grid">
            <div>
              <div className="micro micro--vermilion">Colophon</div>
              <p className="colophon__title">The Ledger Edition</p>
              <p className="colophon__copy">
                A tactile field guide to Indian income tax for FY 2025–26 (AY 2026–27). Built as a
                single-page studio that runs entirely in your browser.
              </p>
            </div>
            <div>
              <div className="micro">Typography &amp; credits</div>
              <p className="colophon__copy">
                Set in Fraunces, Archivo and IBM Plex Mono. Crafted with React, Vite, Tailwind CSS
                and selected components from React Bits.
              </p>
            </div>
            <div className="colophon__links">
              <div className="micro">Navigate</div>
              <a className="colophon__link" href="#cover">
                <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                Back to top
              </a>
              <a className="colophon__link" href={PORTFOLIO_URL}>
                Back to portfolio
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="colophon__wordmark" aria-hidden="true">
            <span>
              Tax Calculator<em>.</em>
            </span>
          </div>

          <div className="colophon__base">
            <span className="micro">© 2026 Tax Calculator · Estimates for FY 2025–26 · Not tax advice</span>
            <span className="micro">No cookies · No tracking · Runs locally</span>
          </div>
        </div>
      </footer>
    </section>
  );
}

export default Method;
