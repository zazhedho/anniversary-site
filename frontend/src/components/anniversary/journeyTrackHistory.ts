export type JourneyTrackId = "surprise" | "voice" | "unlock" | "photos" | "videos" | "letter";

const keyFor = (tenantSlug: string, track: JourneyTrackId) => `anniversaryJourneyVisited:${tenantSlug || "default"}:${track}`;

export function markJourneyTrackVisited(track: JourneyTrackId, tenantSlug: string) {
  try {
    window.sessionStorage.setItem(keyFor(tenantSlug, track), "1");
  } catch {
    return;
  }
}

export function isJourneyTrackVisited(track: JourneyTrackId, tenantSlug: string): boolean {
  try {
    return window.sessionStorage.getItem(keyFor(tenantSlug, track)) === "1";
  } catch {
    return false;
  }
}
