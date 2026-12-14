type SurpriseEnvelopeProps = {
  ctaLabel: string;
  isOpen: boolean;
  note: string;
  onNext: () => void;
};

export default function SurpriseEnvelope({ ctaLabel, isOpen, note, onNext }: SurpriseEnvelopeProps) {
  return (
    <div className="surprise-stage">
      <div className="surprise-envelope-wrap">
        <svg viewBox="0 0 320 190" aria-hidden="true" focusable="false">
          <rect x="24" y="26" width="272" height="138" rx="8" fill="#17191f" stroke="#8993a1" strokeWidth="3" />
          <path d="M30 43 160 126 290 43v108H30Z" fill="#f14f40" />
          <path d="m31 45 90 64m168-64-90 64" fill="none" stroke="#ffd0ca" strokeWidth="3" />
          <rect x="112" y="12" width="96" height="26" rx="2" fill="#f3f7fc" />
          <path d="M129 25h62" stroke="#17191f" strokeWidth="3" />
        </svg>
        <div className="surprise-note" data-open={isOpen}>
          <p>{note}</p>
        </div>
      </div>
      <button type="button" onClick={onNext} disabled={!isOpen} aria-expanded={isOpen} className="tape-button tape-button-primary">
        {ctaLabel}
      </button>
    </div>
  );
}
