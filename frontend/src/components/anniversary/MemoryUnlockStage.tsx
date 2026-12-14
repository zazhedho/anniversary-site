export type UnlockMemoryCard = {
  id: string;
  title: string;
  summary: string;
  note: string;
};

type TranslateFn = (key: string, vars?: Record<string, string | number>) => string;

type MemoryUnlockStageProps = {
  t: TranslateFn;
  cards: UnlockMemoryCard[];
  revealedIds: string[];
  requiredCount: number;
  focusedCard?: UnlockMemoryCard;
  onReveal: (id: string) => void;
};

export default function MemoryUnlockStage({ t, cards, revealedIds, requiredCount, focusedCard, onReveal }: MemoryUnlockStageProps) {
  const canRevealMore = revealedIds.length < requiredCount;

  if (cards.length === 0) {
    return <p className="chapter-empty">{t("showcase.game.unlockEmpty")}</p>;
  }

  return (
    <div>
      <p className="chapter-copy">{t("showcase.game.unlockPrompt")}</p>
      <p className="unlock-progress" aria-live="polite">
        {t("showcase.game.unlockCounter", { revealed: revealedIds.length, required: requiredCount })}
      </p>
      <ol className="unlock-list">
        {cards.map((card, index) => {
          const revealed = revealedIds.includes(card.id);
          const disabled = revealed || !canRevealMore;
          return (
            <li key={card.id}>
              <button
                type="button"
                onClick={() => onReveal(card.id)}
                disabled={disabled}
                aria-pressed={revealed}
                className="unlock-option"
              >
                <span className="unlock-number">{String(index + 1).padStart(2, "0")}</span>
                <span>
                  <strong>{revealed ? card.title : t("showcase.game.unlockCardTitle")}</strong>
                  <span>{revealed ? card.summary : t("showcase.game.unlockCardHint")}</span>
                  <span className="sr-only">{revealed ? t("showcase.game.unlockRevealed") : t("showcase.game.unlockLocked")}</span>
                </span>
                <span className="unlock-mark">
                  {revealed ? (
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 13 4.2 4L20 6" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  ) : null}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="unlock-note">
        <p>{focusedCard?.note || t("showcase.game.unlockNotePlaceholder")}</p>
      </div>
    </div>
  );
}
