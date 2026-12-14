type TranslateFn = (key: string) => string;
type MediaKind = "photo" | "video" | "voice";

type SyntheticMediaPlaceholderProps = {
  t: TranslateFn;
  kind: MediaKind;
  title: string;
  description: string;
};

export default function SyntheticMediaPlaceholder({ t, kind, title, description }: SyntheticMediaPlaceholderProps) {
  return (
    <div className={`synthetic-media synthetic-media-${kind}`}>
      {kind !== "voice" ? (
        <svg viewBox="0 0 320 180" aria-hidden="true" focusable="false">
          {kind === "photo" ? (
            <>
              <rect x="32" y="18" width="256" height="144" rx="4" fill="#f3f7fc" />
              <rect x="46" y="32" width="228" height="116" fill="#1734c3" />
              <circle cx="220" cy="62" r="18" fill="#f04d3f" />
              <path d="m52 130 62-56 38 34 28-22 42 44H52Z" fill="#83b8da" />
              <path d="m78 130 38-34 22 20 15-12 26 26H78Z" fill="#f04d3f" />
            </>
          ) : null}
          {kind === "video" ? (
            <>
              <rect x="46" y="24" width="228" height="132" rx="8" fill="#17191f" stroke="#f3f7fc" strokeWidth="3" />
              <path d="M48 29 270 29 250 60 46 60Z" fill="#f04d3f" />
              <path d="M85 28 103 28 83 60 65 60Zm52 0h18l-20 32h-18Zm53 0h18l-20 32h-18Z" fill="#f3f7fc" />
              <path d="m145 82 42 25-42 25Z" fill="#f3f7fc" />
            </>
          ) : null}
        </svg>
      ) : null}
      <p className="tape-label synthetic-media-label">{t("showcase.game.syntheticArtwork")}</p>
      <h2 className="font-hand synthetic-media-title">{title}</h2>
      <p className="synthetic-media-description">{description}</p>
    </div>
  );
}
