import type { PublicSiteConfig } from "../types/anniversary";

export type JourneyPhoto = {
  id: string;
  title: string;
  caption: string;
  image_url: string;
};

export type JourneyVideo = {
  id: string;
  title: string;
  description: string;
  video_url: string;
  poster_url?: string;
};

function safeText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function buildJourneyPhotos(config?: PublicSiteConfig): JourneyPhoto[] {
  return (config?.gallery_photos || [])
    .map((item, index) => ({
      id: item.id || `photo-${index + 1}`,
      title: safeText(item.title) || `Moment ${index + 1}`,
      caption: safeText(item.caption),
      image_url: safeText(item.image_url),
    }))
    .filter((item) => item.image_url !== "");
}

export function buildJourneyVideos(config?: PublicSiteConfig): JourneyVideo[] {
  return (config?.gallery_videos || [])
    .map((item, index) => ({
      id: item.id || `video-${index + 1}`,
      title: safeText(item.title) || `Video ${index + 1}`,
      description: safeText(item.description),
      video_url: safeText(item.video_url),
      poster_url: safeText(item.poster_url) || undefined,
    }))
    .filter((item) => item.video_url !== "");
}
