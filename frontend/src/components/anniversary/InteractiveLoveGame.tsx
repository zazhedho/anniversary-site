import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { buildJourneyPhotos, buildJourneyVideos } from "../../data/romanceJourney";
import type { PublicSiteConfig } from "../../types/anniversary";
import { playJourneyMusic, setJourneyMusicSuppressed } from "../../utils/publicJourneyAudio";
import usePrefersReducedMotion from "../../hooks/usePrefersReducedMotion";
import { romanticLineKeys, resolveRomanticBranch, type RomanticBranch } from "./gameBranching";
import { CassetteReelWindow, CassetteShell } from "./CassetteCover";
import JourneyChapter, { type JourneyDirection, type JourneyStage } from "./JourneyChapter";
import type { UnlockMemoryCard } from "./MemoryUnlockStage";
import { markJourneyTrackVisited } from "./journeyTrackHistory";

type TranslateFn = (key: string, vars?: Record<string, string | number>) => string;

type HeartBurst = {
  id: number;
  left: number;
};

type NoPosition = {
  top: number;
  left: number;
};

type GameStep = "challenge" | "romantic" | "journey";

type InteractiveLoveGameProps = {
  t: TranslateFn;
  config?: PublicSiteConfig;
  showcasePath: string;
  tenantSlug: string;
};

const NO_LIMIT = 10;
const SURPRISE_TOTAL = 5;
const PHOTO_AUTO_SLIDE_MS = 3200;
const UNLOCK_REQUIRED = 3;
const JOURNEY_FLOW: JourneyStage[] = ["surprise", "voice", "unlock", "photos", "videos"];

export default function InteractiveLoveGame({ t, config, showcasePath, tenantSlug }: InteractiveLoveGameProps) {
  const navigate = useNavigate();
  const [noCount, setNoCount] = useState(0);
  const [yesAccepted, setYesAccepted] = useState(false);
  const [noFloating, setNoFloating] = useState(false);
  const [noPosition, setNoPosition] = useState<NoPosition>({ top: 0, left: 0 });
  const [step, setStep] = useState<GameStep>("challenge");
  const [romanticBranch, setRomanticBranch] = useState<RomanticBranch>("instant");
  const [romanticLineIndex, setRomanticLineIndex] = useState(0);
  const [journeyStage, setJourneyStage] = useState<JourneyStage>("surprise");
  const [journeyDirection, setJourneyDirection] = useState<JourneyDirection>("next");
  const [isEnvelopeOpen, setIsEnvelopeOpen] = useState(false);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [videoIndex, setVideoIndex] = useState(0);
  const [unlockCards, setUnlockCards] = useState<UnlockMemoryCard[]>([]);
  const [revealedUnlockIds, setRevealedUnlockIds] = useState<string[]>([]);
  const [focusedUnlockId, setFocusedUnlockId] = useState<string | null>(null);
  const [surpriseIndex, setSurpriseIndex] = useState(0);
  const [bursts, setBursts] = useState<HeartBurst[]>([]);
  const [viewport, setViewport] = useState({ width: 1024, height: 768 });
  const timersRef = useRef<number[]>([]);
  const prefersReducedMotion = usePrefersReducedMotion();
  const photos = useMemo(() => buildJourneyPhotos(config), [config]);
  const videos = useMemo(() => buildJourneyVideos(config), [config]);
  const hasVideos = videos.length > 0;
  const hasVoiceNote = useMemo(() => (config?.voice_note_url || "").trim() !== "", [config?.voice_note_url]);
  const journeyIndex = JOURNEY_FLOW.indexOf(journeyStage);
  const isJourneyFirst = journeyIndex <= 0;
  const isJourneyLast = journeyIndex === JOURNEY_FLOW.length - 1;
  const loverName = useMemo(() => {
    const names = (config?.couple_names || "").split("&").map((item) => item.trim()).filter(Boolean);
    if (names.length > 1) return names[names.length - 1];
    if (names.length === 1) return names[0];
    return t("showcase.game.loveFallbackName");
  }, [config?.couple_names, t]);
  const romanticLines = useMemo(() => romanticLineKeys(romanticBranch).map((key) => t(key, { name: loverName })), [loverName, romanticBranch, t]);
  const surpriseLines = useMemo(
    () => [
      t("showcase.game.surpriseLine1"),
      t("showcase.game.surpriseLine2"),
      t("showcase.game.surpriseLine3"),
      t("showcase.game.surpriseLine4"),
      t("showcase.game.surpriseLine5"),
    ],
    [t]
  );
  const unlockCandidates = useMemo(() => {
    const fromMemory = (config?.memory_cards || [])
      .map((item, index) => ({
        id: `memory-${index + 1}`,
        title: item.title || `Moment ${index + 1}`,
        summary: item.summary || "",
        note: item.note || item.summary || "",
      }))
      .filter((item) => item.note.trim() !== "");
    if (fromMemory.length > 0) return fromMemory;

    return photos.map((item, index) => ({
      id: `photo-${index + 1}`,
      title: item.title || `Moment ${index + 1}`,
      summary: item.caption || "",
      note: item.caption || t("showcase.game.unlockFallbackNote"),
    }));
  }, [config?.memory_cards, photos, t]);
  const unlockRequiredCount = Math.min(UNLOCK_REQUIRED, unlockCards.length);
  const canProceedUnlock = unlockRequiredCount === 0 || revealedUnlockIds.length >= unlockRequiredCount;
  const focusedUnlockCard = unlockCards.find((item) => item.id === focusedUnlockId);
  const noHidden = yesAccepted || noCount >= NO_LIMIT;
  const fullScreenYes = !yesAccepted && noCount >= NO_LIMIT;
  const yesVisual = useMemo(() => {
    if (fullScreenYes) return { width: undefined, height: undefined, fontSize: undefined, borderRadius: undefined };
    const growth = noCount * noCount;
    return {
      width: Math.min(180 + growth * 34 + noCount * 46, Math.max(240, viewport.width - 18)),
      height: Math.min(54 + growth * 3 + noCount * 10, Math.max(68, Math.floor(viewport.height * 0.52))),
      fontSize: Math.min(16 + growth * 0.65 + noCount * 0.9, 56),
      borderRadius: Math.max(28 - noCount * 2.7, 2),
    };
  }, [fullScreenYes, noCount, viewport.height, viewport.width]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((timer) => window.clearTimeout(timer));
      timersRef.current = [];
    };
  }, []);

  useEffect(() => {
    if (photoIndex <= photos.length - 1) return;
    setPhotoIndex(0);
  }, [photoIndex, photos.length]);

  useEffect(() => {
    if (prefersReducedMotion || step !== "journey" || journeyStage !== "photos" || photos.length < 2) return;
    const slider = window.setInterval(() => setPhotoIndex((prev) => (prev + 1) % photos.length), PHOTO_AUTO_SLIDE_MS);
    return () => window.clearInterval(slider);
  }, [journeyStage, photos.length, prefersReducedMotion, step]);

  useEffect(() => {
    if (videoIndex <= videos.length - 1) return;
    setVideoIndex(0);
  }, [videoIndex, videos.length]);

  useEffect(() => {
    if (step !== "journey" || journeyStage !== "surprise") return;
    setIsEnvelopeOpen(false);
    const timer = window.setTimeout(() => setIsEnvelopeOpen(true), 240);
    timersRef.current.push(timer);
  }, [journeyStage, step, surpriseIndex]);

  useEffect(() => {
    function syncViewport() {
      setViewport({ width: window.innerWidth, height: window.innerHeight });
    }
    syncViewport();
    window.addEventListener("resize", syncViewport);
    return () => window.removeEventListener("resize", syncViewport);
  }, []);

  useEffect(() => {
    if (step !== "journey" || journeyStage !== "unlock" || unlockCards.length > 0) return;
    setUnlockCards(pickUnlockCards(unlockCandidates));
  }, [journeyStage, step, unlockCandidates, unlockCards.length]);

  useEffect(() => {
    if (step !== "journey") return;
    markJourneyTrackVisited(journeyStage, tenantSlug);
  }, [journeyStage, step, tenantSlug]);

  useEffect(() => {
    if (step !== "journey") {
      setJourneyMusicSuppressed(false);
      return;
    }

    if (journeyStage === "voice" && hasVoiceNote) {
      setJourneyMusicSuppressed(true);
      return;
    }

    setJourneyMusicSuppressed(false);
    if (sessionStorage.getItem("anniversaryJourneyStarted") === "1") void playJourneyMusic(config?.music_url);
    return () => setJourneyMusicSuppressed(false);
  }, [config?.music_url, hasVoiceNote, journeyStage, step]);

  function randomNoPosition() {
    const buttonWidth = 130;
    const buttonHeight = 44;
    const safePadding = 14;
    const topMin = 90;
    const maxLeft = Math.max(safePadding, window.innerWidth - buttonWidth - safePadding);
    const maxTop = Math.max(topMin, window.innerHeight - buttonHeight - safePadding);
    const left = Math.floor(Math.random() * (maxLeft - safePadding + 1)) + safePadding;
    const top = Math.floor(Math.random() * (maxTop - topMin + 1)) + topMin;
    setNoPosition({ top, left });
    setNoFloating(true);
  }

  function addHeartBurst(amount = 1) {
    if (prefersReducedMotion) return;
    for (let i = 0; i < amount; i += 1) {
      const burst = { id: Date.now() + Math.floor(Math.random() * 1000) + i, left: 8 + Math.random() * 84 };
      setBursts((prev) => [...prev, burst]);
      const timer = window.setTimeout(() => {
        setBursts((prev) => prev.filter((item) => item.id !== burst.id));
        timersRef.current = timersRef.current.filter((value) => value !== timer);
      }, 900);
      timersRef.current.push(timer);
    }
  }

  function handleNoClick() {
    const next = Math.min(noCount + 1, NO_LIMIT);
    setNoCount(next);
    if (next < NO_LIMIT) {
      randomNoPosition();
      return;
    }
    setNoFloating(false);
  }

  function handleYesClick() {
    setYesAccepted(true);
    setNoFloating(false);
    setRomanticBranch(resolveRomanticBranch(noCount));
    addHeartBurst(7);
    const timer = window.setTimeout(() => {
      setStep("romantic");
      setYesAccepted(false);
    }, 460);
    timersRef.current.push(timer);
  }

  function moveRomanticLine() {
    setRomanticLineIndex((prev) => (prev + 1) % romanticLines.length);
  }

  function moveToJourney() {
    setStep("journey");
    setJourneyDirection("next");
    setJourneyStage("surprise");
    setUnlockCards(pickUnlockCards(unlockCandidates));
    setRevealedUnlockIds([]);
    setFocusedUnlockId(null);
  }

  function previousPhoto() {
    setPhotoIndex((prev) => (prev - 1 + photos.length) % photos.length);
  }

  function nextPhoto() {
    setPhotoIndex((prev) => (prev + 1) % photos.length);
  }

  function spinSurprise() {
    setSurpriseIndex((prev) => {
      const random = Math.floor(Math.random() * SURPRISE_TOTAL);
      return random === prev ? (random + 1) % SURPRISE_TOTAL : random;
    });
  }

  function revealAnotherMessage() {
    setIsEnvelopeOpen(false);
    const timer = window.setTimeout(spinSurprise, 300);
    timersRef.current.push(timer);
  }

  function revealUnlockCard(id: string) {
    if (revealedUnlockIds.includes(id)) return;
    if (revealedUnlockIds.length >= unlockRequiredCount) return;
    setRevealedUnlockIds((prev) => [...prev, id]);
    setFocusedUnlockId(id);
    addHeartBurst(2);
  }

  function goNextJourneyStage() {
    setJourneyDirection("next");
    setJourneyStage((prev) => {
      const currentIndex = JOURNEY_FLOW.indexOf(prev);
      if (currentIndex < 0) return JOURNEY_FLOW[0];
      return JOURNEY_FLOW[Math.min(currentIndex + 1, JOURNEY_FLOW.length - 1)];
    });
  }

  function goPreviousJourneyStage() {
    setJourneyDirection("prev");
    setJourneyStage((prev) => {
      const currentIndex = JOURNEY_FLOW.indexOf(prev);
      if (currentIndex <= 0) return JOURNEY_FLOW[0];
      return JOURNEY_FLOW[currentIndex - 1];
    });
  }

  function goBackToRomanticStage() {
    setJourneyDirection("prev");
    setJourneyStage("surprise");
    setStep("romantic");
  }

  function resetGame() {
    setNoCount(0);
    setYesAccepted(false);
    setNoFloating(false);
    setBursts([]);
    setStep("challenge");
    setRomanticBranch("instant");
    setRomanticLineIndex(0);
    setJourneyDirection("next");
    setJourneyStage("surprise");
    setIsEnvelopeOpen(false);
    setPhotoIndex(0);
    setVideoIndex(0);
    setUnlockCards([]);
    setRevealedUnlockIds([]);
    setFocusedUnlockId(null);
    setSurpriseIndex(0);
    timersRef.current.forEach((timer) => window.clearTimeout(timer));
    timersRef.current = [];
  }

  return (
    <section className="game-shell">
      <div className="heart-bursts" aria-hidden="true">
        {bursts.map((burst) => (
          <svg key={burst.id} className="heart-burst" viewBox="0 0 24 24" style={{ left: `${burst.left}%` }}>
            <path d="M12 21s-8.4-5.4-8.4-11.2A4.7 4.7 0 0 1 12 7.3a4.7 4.7 0 0 1 8.4 2.5C20.4 15.6 12 21 12 21Z" fill="currentColor" />
          </svg>
        ))}
      </div>
      <div className="game-content">
        {step === "challenge" ? (
          <div>
            <h1 className="game-heading">{t("showcase.game.chaseTitle")}</h1>
            <p className="game-copy">{t("showcase.game.chaseSubtitle")}</p>
            <div aria-hidden="true">
              <CassetteShell className="game-cassette">
                <span className="tape-label game-cassette-label">{t("public.playLabel")}</span>
                <CassetteReelWindow />
              </CassetteShell>
            </div>
            <div className="game-question">
              <span className="game-question-screw game-question-screw-top-left" aria-hidden="true" />
              <span className="game-question-screw game-question-screw-top-right" aria-hidden="true" />
              <span className="game-question-screw game-question-screw-bottom-left" aria-hidden="true" />
              <span className="game-question-screw game-question-screw-bottom-right" aria-hidden="true" />
              <p>{t("showcase.game.chasePrompt")}</p>
              <div className="game-actions">
                <button
                  type="button"
                  onClick={handleYesClick}
                  className={`tape-button tape-button-primary yes-button ${fullScreenYes ? "yes-fullscreen" : ""}`}
                  style={fullScreenYes ? undefined : {
                    width: `${yesVisual.width}px`,
                    height: `${yesVisual.height}px`,
                    fontSize: `${yesVisual.fontSize}px`,
                    borderRadius: `${yesVisual.borderRadius}px`,
                  }}
                >
                  {fullScreenYes ? t("showcase.game.fullYes") : t("showcase.game.yes")}
                </button>
                {!noHidden && !noFloating ? (
                  <button type="button" onClick={handleNoClick} className="tape-button no-button">{t("showcase.game.no")}</button>
                ) : null}
              </div>
            </div>
          </div>
        ) : null}

        {step === "romantic" ? (
          <article className="game-romantic">
            <h1 className="game-heading">{t("showcase.game.romanticTitle")}</h1>
            <p className="game-romantic-copy">{romanticLines[romanticLineIndex]}</p>
            <div className="game-actions">
              <button type="button" onClick={moveRomanticLine} className="tape-button">{t("showcase.game.anotherLine")}</button>
              <button type="button" onClick={moveToJourney} className="tape-button tape-button-primary">{t("showcase.game.next")}</button>
            </div>
          </article>
        ) : null}

        {step === "journey" ? (
          <JourneyChapter
            t={t}
            stage={journeyStage}
            tenantSlug={tenantSlug}
            direction={journeyDirection}
            photos={photos}
            photoIndex={photoIndex}
            onPreviousPhoto={previousPhoto}
            onNextPhoto={nextPhoto}
            onSelectPhoto={setPhotoIndex}
            videos={videos}
            videoIndex={videoIndex}
            onSelectVideo={setVideoIndex}
            hasVideos={hasVideos}
            surpriseLine={surpriseLines[surpriseIndex]}
            isEnvelopeOpen={isEnvelopeOpen}
            onOpenAnotherMessage={revealAnotherMessage}
            voiceNoteUrl={config?.voice_note_url || ""}
            unlockCards={unlockCards}
            revealedUnlockIds={revealedUnlockIds}
            unlockRequiredCount={unlockRequiredCount}
            focusedUnlockCard={focusedUnlockCard}
            onRevealUnlockCard={revealUnlockCard}
            canGoNext={journeyStage === "unlock" ? canProceedUnlock : true}
            canGoPrevious={!isJourneyFirst}
            isLast={isJourneyLast}
            onNextStage={goNextJourneyStage}
            onPreviousStage={goPreviousJourneyStage}
            onPreviousFromStart={goBackToRomanticStage}
            onFinish={() => navigate(showcasePath)}
          />
        ) : null}

        {step !== "challenge" ? (
          <div className="game-reset-row">
            <button type="button" onClick={resetGame} className="tape-button tape-button-quiet">{t("showcase.game.reset")}</button>
          </div>
        ) : null}
      </div>

      {step === "challenge" && !noHidden && noFloating ? (
        <button
          type="button"
          onClick={handleNoClick}
          className="tape-button no-button no-floating"
          style={{ top: `${noPosition.top}px`, left: `${noPosition.left}px` }}
        >
          {t("showcase.game.no")}
        </button>
      ) : null}
    </section>
  );
}

function pickUnlockCards(cards: UnlockMemoryCard[]): UnlockMemoryCard[] {
  if (cards.length <= 1) return cards;
  const next = [...cards];
  for (let index = next.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [next[index], next[randomIndex]] = [next[randomIndex], next[index]];
  }
  return next.slice(0, 6);
}
