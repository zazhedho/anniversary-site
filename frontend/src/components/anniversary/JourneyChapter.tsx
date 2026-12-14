import { useLayoutEffect, useMemo, useRef, useState } from "react";
import type { JourneyPhoto, JourneyVideo } from "../../data/romanceJourney";
import MemoryUnlockStage, { type UnlockMemoryCard } from "./MemoryUnlockStage";
import SurpriseEnvelope from "./SurpriseEnvelope";
import SyntheticMediaPlaceholder from "./SyntheticMediaPlaceholder";
import VoiceNoteStage from "./VoiceNoteStage";
import { journeyTrackSides } from "./JourneyTracklist";
import { isJourneyTrackVisited } from "./journeyTrackHistory";

type TranslateFn = (key: string, vars?: Record<string, string | number>) => string;

export type JourneyStage = "surprise" | "voice" | "unlock" | "photos" | "videos";
export type JourneyDirection = "next" | "prev";

type JourneyChapterProps = {
  t: TranslateFn;
  stage: JourneyStage;
  tenantSlug: string;
  direction: JourneyDirection;
  photos: JourneyPhoto[];
  photoIndex: number;
  onPreviousPhoto: () => void;
  onNextPhoto: () => void;
  onSelectPhoto: (index: number) => void;
  videos: JourneyVideo[];
  videoIndex: number;
  onSelectVideo: (index: number) => void;
  hasVideos: boolean;
  surpriseLine: string;
  isEnvelopeOpen: boolean;
  onOpenAnotherMessage: () => void;
  voiceNoteUrl?: string;
  unlockCards: UnlockMemoryCard[];
  revealedUnlockIds: string[];
  unlockRequiredCount: number;
  focusedUnlockCard?: UnlockMemoryCard;
  onRevealUnlockCard: (id: string) => void;
  canGoNext: boolean;
  canGoPrevious: boolean;
  isLast: boolean;
  onNextStage: () => void;
  onPreviousStage: () => void;
  onPreviousFromStart: () => void;
  onFinish: () => void;
};

export default function JourneyChapter({
  t,
  stage,
  tenantSlug,
  direction,
  photos,
  photoIndex,
  onPreviousPhoto,
  onNextPhoto,
  onSelectPhoto,
  videos,
  videoIndex,
  onSelectVideo,
  hasVideos,
  surpriseLine,
  isEnvelopeOpen,
  onOpenAnotherMessage,
  voiceNoteUrl,
  unlockCards,
  revealedUnlockIds,
  unlockRequiredCount,
  focusedUnlockCard,
  onRevealUnlockCard,
  canGoNext,
  canGoPrevious,
  isLast,
  onNextStage,
  onPreviousStage,
  onPreviousFromStart,
  onFinish,
}: JourneyChapterProps) {
  const chapterTitle = useMemo(() => {
    if (stage === "surprise") return t("showcase.game.chapterSurprise");
    if (stage === "voice") return t("showcase.game.chapterVoice");
    if (stage === "unlock") return t("showcase.game.chapterUnlock");
    if (stage === "photos") return t("showcase.game.chapterPhotos");
    return t("showcase.game.chapterVideos");
  }, [stage, t]);
  const chapterSubtitle = useMemo(() => {
    if (stage === "surprise") return t("showcase.game.chapterSubtitleSurprise");
    if (stage === "voice") return t("showcase.game.chapterSubtitleVoice");
    if (stage === "unlock") return t("showcase.game.chapterSubtitleUnlock");
    if (stage === "photos") return t("showcase.game.chapterSubtitlePhotos");
    return t("showcase.game.chapterSubtitleVideos");
  }, [stage, t]);
  const canShowPrevious = canGoPrevious || stage === "surprise";
  const safePhotoIndex = Math.min(photoIndex, Math.max(0, photos.length - 1));
  const safeVideoIndex = Math.min(videoIndex, Math.max(0, videos.length - 1));
  const [failedPhotoUrls, setFailedPhotoUrls] = useState<Set<string>>(() => new Set());
  const [photoReveal, setPhotoReveal] = useState({ photoId: "", animate: false, loadedBeforePaint: false });
  const photoRef = useRef<HTMLImageElement>(null);
  const activePhoto = photos[safePhotoIndex];
  const tracks = journeyTrackSides.flatMap(({ tracks: sideTracks }) => sideTracks);
  const currentTrackNumber = tracks.findIndex(({ id }) => id === stage) + 1;

  useLayoutEffect(() => {
    const image = photoRef.current;
    if (stage === "photos" && activePhoto && image?.complete && image.naturalWidth > 0) {
      setPhotoReveal({ photoId: activePhoto.id, animate: false, loadedBeforePaint: true });
    } else {
      setPhotoReveal({ photoId: "", animate: false, loadedBeforePaint: false });
    }
  }, [activePhoto?.id, stage]);
  const handlePrevious = () => {
    if (canGoPrevious) {
      onPreviousStage();
      return;
    }
    onPreviousFromStart();
  };

  return (
    <article className="chapter-card">
      <h1 className="chapter-heading">{chapterTitle}</h1>
      <p className="chapter-copy">{chapterSubtitle}</p>

      <div className="chapter-tape-head">
        <svg className="chapter-tape-reels" viewBox="0 0 160 48" aria-hidden="true" focusable="false">
          <rect x="1" y="1" width="158" height="46" rx="5" fill="#11141d" stroke="#77808d" strokeWidth="2" />
          <path d="M35 24h90" stroke="#8b4b35" strokeWidth="4" strokeLinecap="round" />
          {[35, 125].map((x) => (
            <g key={x} transform={`translate(${x} 24)`}>
              <circle r="15" fill="#343b47" stroke="#d9e2ff" strokeWidth="2" />
              <g className="cassette-reel-spin">
                <circle r="9" fill="#515b6b" stroke="#f3f7fc" strokeWidth="1.5" />
                <path d="M0-7v4m0 6v4m7-7H3m-6 0h-4m2-5 3 3m4 4 3 3m0-10-3 3m-4 4-3 3" stroke="#f3f7fc" strokeWidth="1.5" strokeLinecap="round" />
                <circle r="2.5" fill="#f14f40" />
              </g>
            </g>
          ))}
        </svg>
        <span className="chapter-track-counter">
          {t("showcase.game.trackPosition", { current: currentTrackNumber, total: tracks.length })}
        </span>
      </div>

      <div className="chapter-track-groups" role="group" aria-label={t("public.tracklistHeading")}>
        {journeyTrackSides.map(({ titleKey, tracks: sideTracks }, sideIndex) => (
          <div className="chapter-track-side" key={titleKey}>
            <span className="chapter-track-side-title">{t(titleKey)}</span>
            <ol>
              {sideTracks.map(({ id, key }, index) => {
                const visited = id === stage || isJourneyTrackVisited(id, tenantSlug);
                return (
                  <li className="chapter-track-row" key={id} aria-current={id === stage ? "step" : undefined}>
                    <span className="chapter-track-number">{String(sideIndex * 3 + index + 1).padStart(2, "0")}</span>
                    <span className="chapter-track-name">{t(key)}</span>
                    <span className="chapter-track-mark" aria-hidden="true">
                      {visited ? <svg viewBox="0 0 24 24"><path d="m4 13 4.2 4L20 6" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg> : null}
                    </span>
                    <span className="sr-only">{t(visited ? "public.trackVisited" : "public.trackNotVisited")}</span>
                  </li>
                );
              })}
            </ol>
          </div>
        ))}
      </div>

      <div key={`${stage}-${direction}`} className={`chapter-stage ${direction === "next" ? "chapter-change-next" : "chapter-change-prev"}`}>
        {stage === "photos" ? (
          photos.length > 0 ? (
            <div>
              {failedPhotoUrls.has(photos[safePhotoIndex].image_url) ? (
                <SyntheticMediaPlaceholder
                  t={t}
                  kind="photo"
                  title={t("showcase.game.photoFailedTitle")}
                  description={t("showcase.game.photoFailedDescription")}
                />
              ) : (
                <div className="chapter-media-frame">
                  <img
                    key={activePhoto.id}
                    ref={photoRef}
                    src={activePhoto.image_url}
                    alt={activePhoto.title}
                    loading="lazy"
                    decoding="async"
                    className={`chapter-photo${photoReveal.photoId === activePhoto.id && photoReveal.animate ? " photo-develop" : ""}`}
                    onLoad={() => setPhotoReveal((current) => current.loadedBeforePaint && current.photoId === activePhoto.id
                      ? current
                      : { photoId: activePhoto.id, animate: true, loadedBeforePaint: false })}
                    onError={() => setFailedPhotoUrls((failed) => new Set(failed).add(activePhoto.image_url))}
                  />
                </div>
              )}
              <h2 className="photo-title">{photos[safePhotoIndex].title}</h2>
              <p className="photo-caption">{photos[safePhotoIndex].caption || t("showcase.game.photoCaptionDefault")}</p>
              <div className="photo-strip">
                {photos.length > 1 ? (
                  <div className="photo-thumbnails">
                    {photos.map((photo, index) => (
                      <button
                        key={photo.id}
                        type="button"
                        onClick={() => onSelectPhoto(index)}
                        aria-label={photo.title}
                        aria-current={safePhotoIndex === index}
                        className="photo-thumbnail"
                      >
                        {failedPhotoUrls.has(photo.image_url) ? (
                          <span className="photo-thumbnail-fallback" aria-hidden="true">
                            <svg viewBox="0 0 320 180" focusable="false">
                              <rect width="320" height="180" fill="#1734c3" />
                              <circle cx="220" cy="62" r="18" fill="#f14f40" />
                              <path d="m0 130 62-56 38 34 28-22 42 44H0Z" fill="#83b8da" />
                              <path d="m78 130 38-34 22 20 15-12 26 26H78Z" fill="#f14f40" />
                            </svg>
                          </span>
                        ) : (
                          <img
                            src={photo.image_url}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            onError={() => setFailedPhotoUrls((failed) => new Set(failed).add(photo.image_url))}
                          />
                        )}
                      </button>
                    ))}
                  </div>
                ) : null}
                <div className="photo-pager">
                  <span className="photo-pager-count" aria-live="polite" aria-atomic="true">
                    {t("showcase.game.photoPosition", { current: safePhotoIndex + 1, total: photos.length })}
                  </span>
                  <div className="photo-controls">
                    <button type="button" onClick={onPreviousPhoto} aria-label={t("showcase.game.previousPhoto")} className="tape-button photo-arrow">
                      <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12.8 4.6 7.4 10l5.4 5.4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    </button>
                    <button type="button" onClick={onNextPhoto} aria-label={t("showcase.game.nextPhoto")} className="tape-button photo-arrow">
                      <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m7.2 4.6 5.4 5.4-5.4 5.4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <SyntheticMediaPlaceholder
              t={t}
              kind="photo"
              title={t("showcase.game.photosUnavailable")}
              description={t("showcase.game.photoPlaceholderDescription")}
            />
          )
        ) : null}

        {stage === "videos" ? (
          hasVideos ? (
            <div className="video-layout">
              <div className="chapter-media-frame">
                <video
                  key={videos[safeVideoIndex].id}
                  src={videos[safeVideoIndex].video_url}
                  poster={videos[safeVideoIndex].poster_url}
                  controls
                  playsInline
                  preload="metadata"
                  aria-label={videos[safeVideoIndex].title}
                  className="chapter-photo"
                />
              </div>
              <div className="video-list">
                {videos.map((video, index) => (
                  <button key={video.id} type="button" aria-pressed={safeVideoIndex === index} onClick={() => onSelectVideo(index)}>
                    <strong>{video.title}</strong>
                    <span>{video.description || t("showcase.game.videoDescriptionDefault")}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <SyntheticMediaPlaceholder
              t={t}
              kind="video"
              title={t("showcase.game.videosUnavailable")}
              description={t("showcase.game.videoPlaceholderDescription")}
            />
          )
        ) : null}

        {stage === "surprise" ? (
          <SurpriseEnvelope
            ctaLabel={t("showcase.game.openAnother")}
            isOpen={isEnvelopeOpen}
            note={surpriseLine}
            onNext={onOpenAnotherMessage}
          />
        ) : null}

        {stage === "voice" ? <VoiceNoteStage t={t} url={voiceNoteUrl} /> : null}

        {stage === "unlock" ? (
          <MemoryUnlockStage
            t={t}
            cards={unlockCards}
            revealedIds={revealedUnlockIds}
            requiredCount={unlockRequiredCount}
            focusedCard={focusedUnlockCard}
            onReveal={onRevealUnlockCard}
          />
        ) : null}
      </div>

      <div className="chapter-transport">
        {canShowPrevious ? (
          <button type="button" onClick={handlePrevious} className="tape-button">
            {t("showcase.game.previousTrack")}
          </button>
        ) : <span />}

        {isLast ? (
          <button type="button" onClick={onFinish} className="tape-button tape-button-primary">{t("showcase.game.finish")}</button>
        ) : (
          <button type="button" onClick={onNextStage} disabled={!canGoNext} className="tape-button tape-button-primary">
            {t("showcase.game.nextTrack")}
          </button>
        )}
      </div>
    </article>
  );
}
