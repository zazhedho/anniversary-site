import type { ReactNode } from "react";
import TapeCounter from "./TapeCounter";
import type { TapeCounterValue } from "./TapeCounter";

type TranslateFn = (key: string) => string;

type CassetteCoverProps = {
  t: TranslateFn;
  brand: string;
  title: string;
  note: string;
  cta: string;
  elapsed: TapeCounterValue;
  onPlay: () => void;
};

export function CassetteShell({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`cassette-shell${className ? ` ${className}` : ""}`}>
      <div className="cassette-screw cassette-screw-top-left" aria-hidden="true" />
      <div className="cassette-screw cassette-screw-top-right" aria-hidden="true" />
      <div className="cassette-screw cassette-screw-bottom-left" aria-hidden="true" />
      <div className="cassette-screw cassette-screw-bottom-right" aria-hidden="true" />
      {children}
    </div>
  );
}

export function CassetteReelWindow() {
  return (
    <div className="cassette-window" aria-hidden="true">
      <svg viewBox="0 0 320 96" role="presentation">
        <rect x="1" y="1" width="318" height="94" rx="13" fill="#11141d" stroke="#667080" strokeWidth="2" />
        <path d="M82 48h156" stroke="#8a4a32" strokeWidth="7" strokeLinecap="round" opacity=".9" />
        <path d="M82 48h156" stroke="#d58b62" strokeWidth="2" strokeLinecap="round" opacity=".7" />
        {[82, 238].map((x) => (
          <g key={x} transform={`translate(${x} 48)`}>
            <circle r="34" fill="#242936" stroke="#a1aaba" strokeWidth="2" />
            <g className="cassette-reel-spin">
              <circle r="24" fill="#404856" stroke="#c6ced7" strokeWidth="2" />
              <path d="M0-21v12m0 18v12m21-21H9m-18 0h-12m15-15 8 8m12 12 8 8m0-28-8 8m-12 12-8 8" stroke="#f3f7fc" strokeWidth="3" strokeLinecap="round" />
              <circle r="7" fill="#e94d40" />
            </g>
          </g>
        ))}
      </svg>
    </div>
  );
}

export default function CassetteCover({ t, brand, title, note, cta, elapsed, onPlay }: CassetteCoverProps) {
  return (
    <section className="cassette-cover" aria-label={t("public.coverTitle")}>
      <CassetteShell>
        <p className="tape-label cassette-brand">{brand}</p>
        <div className="cassette-sticker">
          <h1 className="font-hand cassette-title">{title}</h1>
          <p className="font-hand cassette-note">{note}</p>
        </div>
        <CassetteReelWindow />
        <TapeCounter t={t} title={t("public.counterTitle")} value={elapsed} />
      </CassetteShell>

      <button type="button" className="play-key" onClick={onPlay} aria-label={t("public.playAction")}>
        <span className="play-key-label">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
          {t("public.playLabel")}
        </span>
        <span className="play-key-caption">{cta}</span>
      </button>
    </section>
  );
}
