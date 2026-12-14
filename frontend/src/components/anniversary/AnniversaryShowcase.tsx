import { useEffect, useMemo, useState } from "react";
import ScrollReveal from "../common/ScrollReveal";
import { CassetteReelWindow, CassetteShell } from "./CassetteCover";
import MemoryMapSection from "./MemoryMapSection";
import TapeCounter, { type TapeCounterValue } from "./TapeCounter";
import { useLanguage } from "../../contexts/LocaleContext";
import { fetchPublicAnniversary } from "../../services/publicService";
import type { PublicMemoryCard, PublicPayload } from "../../types/anniversary";
import { canUseJourneyAudio, getOrCreateJourneyAudio, pauseJourneyMusic, playJourneyMusic, subscribeJourneyAudioState } from "../../utils/publicJourneyAudio";

type MusicSource =
  | { kind: "none" }
  | { kind: "audio"; url: string }
  | { kind: "external"; url: string }
  | { kind: "youtube"; url: string; embedUrl: string };

function parseDate(value: string): Date | null {
  const parsed = new Date(`${value}T00:00:00+07:00`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function toCountdown(target: Date): TapeCounterValue {
  const totalSeconds = Math.floor(Math.max(0, target.getTime() - Date.now()) / 1000);
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

function toElapsed(start: Date): TapeCounterValue {
  const totalSeconds = Math.floor(Math.max(0, Date.now() - start.getTime()) / 1000);
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

function statusLabel(status: "done" | "today" | "upcoming", t: (key: string) => string): string {
  if (status === "done") return t("showcase.status.done");
  if (status === "today") return t("showcase.status.today");
  return t("showcase.status.upcoming");
}

function extractYoutubeVideoId(value: string): string | null {
  const raw = value.trim();
  if (!raw) return null;

  const patterns = [
    /youtu\.be\/([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/watch\?v=([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/.*[?&]v=([a-zA-Z0-9_-]{11})/,
  ];

  for (const pattern of patterns) {
    const match = raw.match(pattern);
    if (match?.[1]) return match[1];
  }
  return null;
}

function resolveMusicSource(value?: string): MusicSource {
  const url = (value || "").trim();
  if (!url) return { kind: "none" };

  const youtubeId = extractYoutubeVideoId(url);
  if (youtubeId) {
    return {
      kind: "youtube",
      url,
      embedUrl: `https://www.youtube.com/embed/${youtubeId}?rel=0&modestbranding=1&loop=1&playlist=${youtubeId}`,
    };
  }

  if (canUseJourneyAudio(url)) return { kind: "audio", url };
  return { kind: "external", url };
}

type AnniversaryShowcaseProps = {
  tenantSlug?: string;
  previewPayload?: PublicPayload;
  isSetupPreview?: boolean;
  isPublicExperience?: boolean;
};

export default function AnniversaryShowcase({ tenantSlug, previewPayload, isSetupPreview = false, isPublicExperience = false }: AnniversaryShowcaseProps) {
  const { language, t } = useLanguage();
  const [payload, setPayload] = useState<PublicPayload | null>(previewPayload || null);
  const [loading, setLoading] = useState(previewPayload ? false : true);
  const [error, setError] = useState("");
  const [selectedMemoryIndex, setSelectedMemoryIndex] = useState<number | null>(null);
  const [countdown, setCountdown] = useState<TapeCounterValue>({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [elapsed, setElapsed] = useState<TapeCounterValue>({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [isPlaying, setIsPlaying] = useState(false);
  const dateFormatter = useMemo(
    () => new Intl.DateTimeFormat(language === "id" ? "id-ID" : "en-US", { day: "numeric", month: "long", year: "numeric" }),
    [language]
  );

  function formatDate(value: string): string {
    const parsed = parseDate(value);
    return parsed ? dateFormatter.format(parsed) : "-";
  }

  useEffect(() => {
    if (!previewPayload) return;
    setPayload(previewPayload);
    setLoading(false);
    setError("");
  }, [previewPayload]);

  useEffect(() => {
    if (previewPayload) return;
    let mounted = true;

    async function load() {
      try {
        const data = await fetchPublicAnniversary(language, tenantSlug);
        if (!mounted) return;
        setPayload(data);
      } catch (err) {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : t("showcase.loadError"));
      } finally {
        if (mounted) setLoading(false);
      }
    }

    load();
    return () => {
      mounted = false;
    };
  }, [language, previewPayload, t, tenantSlug]);

  useEffect(() => {
    if (!payload) return;

    const target = parseDate(payload.next_anniversary.date);
    const weddingDate = parseDate(payload.config.wedding_date);
    const update = () => {
      setElapsed(weddingDate ? toElapsed(weddingDate) : { days: 0, hours: 0, minutes: 0, seconds: 0 });
      if (payload.next_anniversary.is_today || !target) {
        setCountdown({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }
      setCountdown(toCountdown(target));
    };

    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [payload]);

  const tagText = useMemo(() => {
    if (!payload) return t("showcase.loading");
    return t("showcase.weddingTag", {
      weddingDate: formatDate(payload.config.wedding_date),
      nextLabel: payload.next_anniversary.label,
      nextDate: formatDate(payload.next_anniversary.date),
    });
  }, [payload, t]);
  const musicSource = useMemo(() => resolveMusicSource(payload?.config.music_url), [payload?.config.music_url]);
  const musicDisabled = musicSource.kind === "none";

  async function toggleMusic() {
    if (isSetupPreview || musicSource.kind !== "audio" || musicDisabled) return;
    try {
      if (isPlaying) {
        pauseJourneyMusic();
        return;
      }
      await playJourneyMusic(musicSource.url);
    } catch {
      setIsPlaying(false);
    }
  }

  useEffect(() => {
    if (isSetupPreview) {
      setIsPlaying(false);
      return;
    }

    if (musicSource.kind !== "audio") {
      pauseJourneyMusic();
      setIsPlaying(false);
      return;
    }

    const audio = getOrCreateJourneyAudio(musicSource.url);
    if (!audio) {
      setIsPlaying(false);
      return;
    }

    const unsubscribe = subscribeJourneyAudioState(setIsPlaying);
    if (sessionStorage.getItem("anniversaryJourneyStarted") === "1") {
      void playJourneyMusic(musicSource.url);
    }
    return unsubscribe;
  }, [isSetupPreview, musicSource.kind, musicSource.kind === "audio" ? musicSource.url : ""]);

  if (loading) return <p className="world-state">{t("showcase.loading")}</p>;
  if (error || !payload) return <p className="world-state world-state-error">{error || t("showcase.payloadUnavailable")}</p>;

  const { config, moments, next_anniversary: next } = payload;
  const coupleNames = config.couple_names.split("&").map((item) => item.trim()).filter(Boolean);
  const selectedMemoryNote = selectedMemoryIndex === null ? "" : config.memory_cards[selectedMemoryIndex]?.note || "";
  const TimelineList = isPublicExperience ? "ul" : "ol";
  const HeroHeading = isPublicExperience ? "h1" : "h2";
  const SectionHeading = isPublicExperience ? "h2" : "h3";
  const EntryHeading = isPublicExperience ? "h3" : "h4";

  return (
    <article className={`jcard-panel${isPublicExperience ? " public-showcase" : ""}`}>
      <header className="jcard-header">
        <div className="jcard-brand-row">
          <p className="tape-label jcard-brand">{config.brand}</p>
        {musicSource.kind === "audio" && !musicDisabled && !isSetupPreview ? (
          <button
            type="button"
            aria-label={isPlaying ? t("showcase.pauseSong") : t("showcase.playSong")}
            aria-pressed={isPlaying}
            title={isPlaying ? t("showcase.pauseSong") : t("showcase.playSong")}
            onClick={toggleMusic}
            className="audio-toggle showcase-audio-toggle"
          >
            {isPlaying ? (
              <svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6 fill-current"><path d="M7 5h3v14H7zM14 5h3v14h-3z" /></svg>
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6 fill-current"><path d="M8 5v14l11-7z" /></svg>
            )}
            <span>{isPlaying ? t("showcase.pauseSong") : t("showcase.playSong")}</span>
          </button>
        ) : null}
        {musicSource.kind === "youtube" ? (
          <a href={musicSource.url} target="_blank" rel="noreferrer" className="tape-button">{t("showcase.openYoutube")}</a>
        ) : musicSource.kind === "external" ? (
          <a href={musicSource.url} target="_blank" rel="noreferrer" className="tape-button">{t("showcase.openMusicLink")}</a>
        ) : musicSource.kind === "none" ? (
          <button type="button" disabled className="tape-button">{t("showcase.musicNotSet")}</button>
        ) : null}
        </div>

        {isPublicExperience ? (
          <CassetteShell className="showcase-cassette">
            <div className="cassette-sticker showcase-cassette-label">
              <HeroHeading className="font-hand cassette-title">{config.hero_title}</HeroHeading>
            </div>
            <CassetteReelWindow />
          </CassetteShell>
        ) : <HeroHeading className="jcard-heading font-hand">{config.hero_title}</HeroHeading>}
        <div className="jcard-names">
          {coupleNames.length > 1 ? coupleNames.map((name, index) => (
            <span key={`${name}-${index}`}>{index > 0 ? `& ${name}` : name}</span>
          )) : <span>{config.couple_names}</span>}
        </div>
        <p className="jcard-copy">{config.hero_subtext}</p>
        <p className="jcard-date">{tagText}</p>

        {musicSource.kind === "youtube" ? (
          <div className="music-embed">
            <div className="aspect-video w-full overflow-hidden rounded-sm">
              <iframe
                src={musicSource.embedUrl}
                title={t("showcase.musicEmbedTitle")}
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
          </div>
        ) : null}

        <div className="jcard-counters">
          <TapeCounter t={t} title={t("showcase.nextAnniversary")} value={countdown} />
          <TapeCounter t={t} title={t("showcase.elapsedCounter")} value={elapsed} />
        </div>
        <p className="jcard-countdown-copy">
          {next.is_today ? t("showcase.todayMessage", { label: next.label }) : t("showcase.countdownMessage", { label: next.label })}
        </p>
      </header>

      <div className="jcard-side-group">
        {isPublicExperience ? (
          <div className="jcard-side-divider">
            <h2 className="tape-label">{t("public.sideA")}</h2>
            <span className="tape-ribbon" aria-hidden="true" />
          </div>
        ) : null}
        <section className="jcard-section" aria-labelledby="journey-title">
          <SectionHeading id="journey-title" className="jcard-section-title">{t("showcase.journey")}</SectionHeading>
          {config.timeline.length > 0 ? (
            <TimelineList className="timeline-list">
              {config.timeline.map((item, index) => (
                <li className="timeline-entry" key={`${item.title}-${index}`}>
                  {!isPublicExperience ? <span className="timeline-number">{String(index + 1).padStart(2, "0")}</span> : null}
                  <div><EntryHeading>{item.title}</EntryHeading><p>{item.description}</p></div>
                </li>
              ))}
            </TimelineList>
          ) : <p className="jcard-section-copy">{t("showcase.timelineEmpty")}</p>}
        </section>

        {isPublicExperience ? <span className="tape-ribbon jcard-section-ribbon" aria-hidden="true" /> : null}
        <MemoryMapSection t={t} points={config.map_points || []} isPublicExperience={isPublicExperience} />

        {isPublicExperience ? <span className="tape-ribbon jcard-section-ribbon" aria-hidden="true" /> : null}
        <section className="jcard-section" aria-labelledby="moments-title">
          <SectionHeading id="moments-title" className="jcard-section-title">{t("showcase.moments")}</SectionHeading>
          {moments.length > 0 ? (
            <div className="moment-list">
              {moments.map((moment, index) => (
                <article className="moment-entry" key={`${moment.year}-${moment.date}-${index}`}>
                  {!isPublicExperience ? <span className="tape-label">{t("showcase.badge", { year: moment.year, status: statusLabel(moment.status, t) })}</span> : null}
                  <EntryHeading>{moment.title}</EntryHeading>
                  <p className={`moment-date${isPublicExperience ? " moment-rule" : ""}`}>
                    {formatDate(moment.date)}
                    {isPublicExperience ? <span>{t("showcase.badge", { year: moment.year, status: statusLabel(moment.status, t) })}</span> : null}
                  </p>
                  <p>{moment.note}</p>
                </article>
              ))}
            </div>
          ) : <p className="jcard-section-copy">{t("showcase.momentsEmpty")}</p>}
        </section>
      </div>

      <div className="jcard-side-group">
        {isPublicExperience ? (
          <div className="jcard-side-divider">
            <h2 className="tape-label">{t("public.sideB")}</h2>
            <span className="tape-ribbon" aria-hidden="true" />
          </div>
        ) : null}
        <section className="jcard-section" aria-labelledby="memories-title">
          <SectionHeading id="memories-title" className="jcard-section-title">{t("showcase.memories")}</SectionHeading>
          {config.memory_cards.length > 0 ? (
            <>
              <ul className="memory-list">
                {config.memory_cards.map((card: PublicMemoryCard, index: number) => (
                  <li key={`${card.title}-${index}`}>
                    <button type="button" aria-pressed={selectedMemoryIndex === index} onClick={() => setSelectedMemoryIndex(index)}>
                      <span className="memory-copy">
                        <span className="memory-title">{card.title}</span>
                        <span className="memory-summary">{card.summary}</span>
                      </span>
                      <span className="memory-cue" aria-hidden="true">
                        <svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              {selectedMemoryNote.trim() || !isPublicExperience ? (
                <p className="memory-note">{selectedMemoryNote || t("showcase.defaultNote")}</p>
              ) : null}
            </>
          ) : <p className="jcard-section-copy">{t("showcase.memoriesEmpty")}</p>}
        </section>

        {isPublicExperience ? <span className="tape-ribbon jcard-section-ribbon" aria-hidden="true" /> : null}
        <ScrollReveal className="scroll-reveal-letter">
          <section className="jcard-section" aria-labelledby="letter-title">
            <SectionHeading id="letter-title" className="jcard-section-title">{t("showcase.letter")}</SectionHeading>
            <div className="letter-sheet">{config.letter}</div>
          </section>
        </ScrollReveal>

        <p className="jcard-footer-note">{config.footer_text}</p>
      </div>
    </article>
  );
}
