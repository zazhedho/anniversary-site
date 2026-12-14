import { useEffect, useMemo, useState } from "react";
import type { PublicMapPoint } from "../../types/anniversary";

type TranslateFn = (key: string, vars?: Record<string, string | number>) => string;

type MemoryMapSectionProps = {
  t: TranslateFn;
  points: PublicMapPoint[];
  isPublicExperience?: boolean;
};

function hasValidCoordinate(point: PublicMapPoint): boolean {
  return (
    Number.isFinite(point.lat) &&
    Number.isFinite(point.lng) &&
    point.lat >= -90 &&
    point.lat <= 90 &&
    point.lng >= -180 &&
    point.lng <= 180 &&
    !(point.lat === 0 && point.lng === 0)
  );
}

function toMapEmbedUrl(point: PublicMapPoint): string {
  return `https://maps.google.com/maps?q=${encodeURIComponent(`${point.lat},${point.lng}`)}&z=18&output=embed`;
}

function toMapExternalUrl(point: PublicMapPoint): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${point.lat},${point.lng}`)}`;
}

export default function MemoryMapSection({ t, points, isPublicExperience = false }: MemoryMapSectionProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [loadedEmbedUrl, setLoadedEmbedUrl] = useState("");
  const validPoints = useMemo(() => points.filter(hasValidCoordinate), [points]);
  const selectedPoint = useMemo(() => validPoints[selectedIndex], [selectedIndex, validPoints]);
  const embedUrl = useMemo(() => (selectedPoint ? toMapEmbedUrl(selectedPoint) : ""), [selectedPoint]);
  const externalUrl = useMemo(() => (selectedPoint ? toMapExternalUrl(selectedPoint) : ""), [selectedPoint]);
  const mapLoaded = Boolean(embedUrl) && loadedEmbedUrl === embedUrl;
  const SectionHeading = isPublicExperience ? "h2" : "h3";
  const PointHeading = isPublicExperience ? "h3" : "h4";

  useEffect(() => {
    if (selectedIndex <= validPoints.length - 1) return;
    setSelectedIndex(0);
  }, [selectedIndex, validPoints.length]);

  return (
    <section className="jcard-section" aria-labelledby="memory-map-title">
      <SectionHeading id="memory-map-title" className="jcard-section-title">{t("showcase.mapTitle")}</SectionHeading>
      {validPoints.length === 0 ? (
        isPublicExperience ? (
          <div className="map-layout">
            <div className="map-frame public-map-frame" data-map-loaded="false">
              <div className="map-frame-fallback">
                <p>{t("showcase.mapEmpty")}</p>
              </div>
            </div>
          </div>
        ) : <p className="jcard-section-copy">{t("showcase.mapEmpty")}</p>
      ) : (
        <>
          <p className="jcard-section-copy">{t("showcase.mapHint")}</p>
          <div className="map-layout">
            <div className={`map-frame${isPublicExperience ? " public-map-frame" : ""}`} data-map-loaded={mapLoaded}>
              {isPublicExperience && !mapLoaded ? (
                <div className="map-frame-fallback">
                  {selectedPoint ? (
                    <>
                      <strong>{selectedPoint.title}</strong>
                      <span className="map-frame-coordinates">{selectedPoint.lat.toFixed(7)}, {selectedPoint.lng.toFixed(7)}</span>
                      <a className="tape-button tape-button-quiet map-open" href={externalUrl} target="_blank" rel="noreferrer">
                        {t("showcase.mapOpenExternal")}
                      </a>
                    </>
                  ) : <p>{t("showcase.mapEmpty")}</p>}
                </div>
              ) : null}
              {isPublicExperience && mapLoaded && selectedPoint ? (
                <div className="map-frame-header">
                  <span className="map-frame-coordinates">{selectedPoint.lat.toFixed(7)}, {selectedPoint.lng.toFixed(7)}</span>
                  <a className="tape-button tape-button-quiet map-open" href={externalUrl} target="_blank" rel="noreferrer">
                    {t("showcase.mapOpenExternal")}
                  </a>
                </div>
              ) : null}
              {selectedPoint ? (
                <iframe
                  title={t("showcase.mapFrameTitle")}
                  src={embedUrl}
                  loading="lazy"
                  onLoad={() => setLoadedEmbedUrl(embedUrl)}
                />
              ) : null}
            </div>
            <div>
              <p className="jcard-section-copy">{t("showcase.mapSelectPrompt")}</p>
              <div className="map-points">
                {validPoints.map((point, index) => (
                  <button key={`${point.title}-${index}`} type="button" aria-pressed={index === selectedIndex} onClick={() => { setSelectedIndex(index); setLoadedEmbedUrl(""); }}>
                    <strong>{point.title}</strong>
                    <span>{point.lat.toFixed(7)}, {point.lng.toFixed(7)}</span>
                  </button>
                ))}
              </div>
              {selectedPoint ? (
                <article className="map-memory">
                  <PointHeading>{selectedPoint.title}</PointHeading>
                  <p>{selectedPoint.note}</p>
                  {!isPublicExperience ? (
                    <a className="tape-button tape-button-quiet map-open" href={externalUrl} target="_blank" rel="noreferrer">
                      {t("showcase.mapOpenExternal")}
                    </a>
                  ) : null}
                </article>
              ) : null}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
