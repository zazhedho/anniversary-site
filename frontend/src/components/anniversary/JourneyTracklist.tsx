import { useMemo } from "react";
import { isJourneyTrackVisited, type JourneyTrackId } from "./journeyTrackHistory";

type TranslateFn = (key: string) => string;

type Track = { id: JourneyTrackId; key: string };

export const journeyTrackSides: { titleKey: string; tracks: Track[] }[] = [
  {
    titleKey: "public.sideA",
    tracks: [
      { id: "surprise", key: "showcase.game.chapterSurprise" },
      { id: "voice", key: "showcase.game.chapterVoice" },
      { id: "unlock", key: "showcase.game.chapterUnlock" },
    ],
  },
  {
    titleKey: "public.sideB",
    tracks: [
      { id: "photos", key: "showcase.game.chapterPhotos" },
      { id: "videos", key: "showcase.game.chapterVideos" },
      { id: "letter", key: "showcase.letter" },
    ],
  },
];

function readVisitedTracks(tenantSlug: string): Set<JourneyTrackId> {
  return new Set(journeyTrackSides.flatMap(({ tracks }) => tracks).filter(({ id }) => isJourneyTrackVisited(id, tenantSlug)).map(({ id }) => id));
}

export default function JourneyTracklist({ t, tenantSlug }: { t: TranslateFn; tenantSlug: string }) {
  const visited = useMemo(() => readVisitedTracks(tenantSlug), [tenantSlug]);
  const playedThrough = journeyTrackSides.every(({ tracks }) => tracks.every(({ id }) => visited.has(id)));

  return (
    <section className="tracklist" aria-labelledby="journey-tracklist-title" data-played-through={playedThrough}>
      <h2 id="journey-tracklist-title" className="font-display tracklist-title">{t("public.tracklistHeading")}</h2>
      {journeyTrackSides.map((side, sideIndex) => (
        <div className="tracklist-side" key={side.titleKey}>
          <p className="tracklist-side-title">{t(side.titleKey)}</p>
          <ol>
            {side.tracks.map(({ id, key }, index) => {
              const hasVisited = visited.has(id);
              return (
                <li className={`tracklist-row${playedThrough ? " tracklist-row-complete" : ""}`} key={id}>
                  <span className="tracklist-number">{String(sideIndex * 3 + index + 1).padStart(2, "0")}</span>
                  <h3 className="tracklist-name">{t(key)}</h3>
                  {!playedThrough ? (
                    <span className="tracklist-mark">
                      {hasVisited ? (
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path d="m4 13 4.2 4L20 6" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      ) : null}
                      <span className="sr-only">{t(hasVisited ? "public.trackVisited" : "public.trackNotVisited")}</span>
                    </span>
                  ) : null}
                </li>
              );
            })}
          </ol>
        </div>
      ))}
      {playedThrough ? <p className="tracklist-played-through"><span className="tape-label">{t("public.playedThrough")}</span></p> : null}
    </section>
  );
}
