import type { CSSProperties, ReactNode } from "react";
import {
  ArrowLeft,
  BarChart3,
  BookOpenText,
  Check,
  Copy,
  Home,
  Printer,
  SlidersHorizontal,
} from "lucide-react";
import Dock, { type DockItemData } from "./reactbits/Dock";
import { PORTFOLIO_URL } from "../data/calculator";
import { useMediaQuery } from "../hooks/useUi";

interface LedgerDockProps {
  activeSection: string;
  copied: boolean;
  onCopySummary: () => void;
  onPrint: () => void;
}

const DOCK_TOKENS = {
  "--dock-panel": "rgba(19, 24, 32, 0.94)",
  "--dock-panel-edge": "rgba(243, 238, 226, 0.18)",
  "--dock-panel-highlight": "rgba(255, 255, 255, 0.08)",
  "--dock-panel-shadow": "0 18px 40px -16px rgba(19, 24, 32, 0.55), 0 4px 10px -4px rgba(19, 24, 32, 0.3)",
  "--dock-tile": "linear-gradient(180deg, #2C3541 0%, #1A222C 100%)",
  "--dock-tile-edge": "rgba(243, 238, 226, 0.16)",
  "--dock-tile-highlight": "rgba(255, 255, 255, 0.1)",
  "--dock-tile-shadow": "0 3px 8px -3px rgba(0, 0, 0, 0.5)",
  "--dock-ink": "#F3EEE2",
  "--dock-label": "#F3EEE2",
  "--dock-label-ink": "#131820",
  "--dock-dot": "#F0B429",
  "--dock-separator": "rgba(243, 238, 226, 0.2)",
  "--dock-press": "brightness(0.82)",
  "--dock-menu": "#1A222C",
  "--dock-menu-edge": "rgba(243, 238, 226, 0.16)",
  "--dock-menu-ink": "#F3EEE2",
  "--dock-menu-muted": "rgba(243, 238, 226, 0.5)",
  "--dock-menu-separator": "rgba(243, 238, 226, 0.12)",
  "--dock-menu-shadow": "0 18px 40px -12px rgba(0, 0, 0, 0.6), 0 3px 10px rgba(0, 0, 0, 0.3)",
} as CSSProperties;

export function LedgerDock({ activeSection, copied, onCopySummary, onPrint }: LedgerDockProps) {
  const compact = useMediaQuery("(max-width: 767px)");

  const scrollTo = (id: string) => {
    const element = document.getElementById(id);
    if (!element) return;
    const reduce =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  };

  const glyph = (icon: ReactNode, active = false) => (
    <span className={`dock-glyph${active ? " dock-glyph--active" : ""}`}>{icon}</span>
  );
  const iconClass = "h-[18px] w-[18px]";

  const items: DockItemData[] = [
    {
      icon: glyph(<Home className={iconClass} />, activeSection === "cover"),
      label: "Cover",
      active: activeSection === "cover",
      onClick: () => scrollTo("cover"),
    },
    {
      icon: glyph(<SlidersHorizontal className={iconClass} />, activeSection === "studio"),
      label: "The Studio",
      active: activeSection === "studio",
      onClick: () => scrollTo("studio"),
    },
    {
      icon: glyph(<BarChart3 className={iconClass} />, activeSection === "slabs"),
      label: "Slab Waterfall",
      active: activeSection === "slabs",
      onClick: () => scrollTo("slabs"),
    },
    {
      icon: glyph(<BookOpenText className={iconClass} />, activeSection === "method"),
      label: "Method & Sources",
      active: activeSection === "method",
      onClick: () => scrollTo("method"),
    },
    { separator: true },
    {
      icon: glyph(copied ? <Check className={iconClass} /> : <Copy className={iconClass} />),
      label: copied ? "Copied to clipboard" : "Copy Summary",
      onClick: onCopySummary,
    },
    {
      icon: glyph(<Printer className={iconClass} />),
      label: "Print Receipt",
      onClick: onPrint,
    },
    {
      icon: glyph(<ArrowLeft className={iconClass} />),
      label: "Back to Portfolio",
      onClick: () => {
        window.location.href = PORTFOLIO_URL;
      },
    },
  ];

  return (
    <div className="dock-shell no-print">
      <Dock
        position="bottom"
        items={items}
        theme="dark"
        baseItemSize={compact ? 37 : 42}
        magnification={compact ? 50 : 60}
        distance={130}
        panelHeight={compact ? 49 : 55}
        gap={compact ? 4 : 7}
        roundness={0.26}
        bounce
        spring={{ mass: 0.08, stiffness: 180, damping: 14 }}
        showLabels
        showIndicators
        showBadges={false}
        accentColor="#E2542C"
        badgeColor="#E2542C"
        className="ledger-dock"
        style={DOCK_TOKENS}
      />
    </div>
  );
}

export default LedgerDock;
