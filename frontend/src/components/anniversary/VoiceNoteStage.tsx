import { useMemo } from "react";
import SyntheticMediaPlaceholder from "./SyntheticMediaPlaceholder";
import { setJourneyMusicSuppressed } from "../../utils/publicJourneyAudio";

type TranslateFn = (key: string, vars?: Record<string, string | number>) => string;

type VoiceSource =
  | { kind: "none" }
  | { kind: "audio"; url: string }
  | { kind: "youtube"; url: string; embedUrl: string };

type VoiceNoteStageProps = {
  t: TranslateFn;
  url?: string;
};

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

function resolveVoiceSource(value?: string): VoiceSource {
  const url = (value || "").trim();
  if (!url) return { kind: "none" };
  const youtubeId = extractYoutubeVideoId(url);
  return youtubeId
    ? { kind: "youtube", url, embedUrl: `https://www.youtube.com/embed/${youtubeId}?rel=0&modestbranding=1` }
    : { kind: "audio", url };
}

export default function VoiceNoteStage({ t, url }: VoiceNoteStageProps) {
  const source = useMemo(() => resolveVoiceSource(url), [url]);

  return (
    <div className="voice-stage">
      <div className="voice-side-art" aria-hidden="true">
        <svg viewBox="0 0 320 180" focusable="false">
          <rect x="35" y="28" width="250" height="124" rx="12" fill="#303743" stroke="#a6afbc" strokeWidth="3" />
          <rect x="66" y="49" width="188" height="62" rx="8" fill="#11141d" />
          <circle cx="112" cy="80" r="22" fill="#454d5c" stroke="#f3f7fc" strokeWidth="2" />
          <circle cx="208" cy="80" r="22" fill="#454d5c" stroke="#f3f7fc" strokeWidth="2" />
          <circle cx="112" cy="80" r="7" fill="#f14f40" />
          <circle cx="208" cy="80" r="7" fill="#f14f40" />
          <path d="M82 128h156" stroke="#d1d8e2" strokeWidth="5" strokeLinecap="round" />
        </svg>
      </div>

      {source.kind === "audio" ? (
        <audio
          controls
          preload="metadata"
          src={source.url}
          aria-label={t("showcase.game.voiceTitle")}
          className="voice-audio"
          onPlay={() => setJourneyMusicSuppressed(true)}
        />
      ) : null}

      {source.kind === "youtube" ? (
        <div className="chapter-media-frame w-full">
          <iframe
            src={source.embedUrl}
            title={t("showcase.game.voiceTitle")}
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            className="voice-embed"
          />
        </div>
      ) : null}

      {source.kind === "none" ? (
        <SyntheticMediaPlaceholder
          t={t}
          kind="voice"
          title={t("showcase.game.voiceUnavailable")}
          description={t("showcase.game.voicePlaceholderDescription")}
        />
      ) : null}

      {source.kind !== "none" ? (
        <a href={source.url} target="_blank" rel="noreferrer" className="tape-button">
          {t("showcase.game.voiceOpenSource")}
        </a>
      ) : null}
    </div>
  );
}
