import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { useLanguage } from "../../contexts/LocaleContext";
import { fetchPublicAnniversary } from "../../services/publicService";
import type { PublicPayload } from "../../types/anniversary";
import { buildPublicTenantPath } from "../../utils/tenantSlug";

export default function DashboardPage() {
  const { user, activeTenantSlug } = useAuth();
  const { t, language } = useLanguage();
  const [payload, setPayload] = useState<PublicPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let current = true;
    setLoading(true);
    setPayload(null);
    setError("");

    fetchPublicAnniversary(language, activeTenantSlug)
      .then((data) => {
        if (current) setPayload(data);
      })
      .catch((err) => {
        if (current) setError(err instanceof Error ? err.message : t("showcase.loadError"));
      })
      .finally(() => {
        if (current) setLoading(false);
      });

    return () => {
      current = false;
    };
  }, [activeTenantSlug, language, t]);

  const config = payload?.config;
  const readySections = config
    ? [
        Boolean(config.brand.trim() || config.couple_names.trim() || config.wedding_date),
        [config.cover_badge, config.cover_title, config.cover_subtext, config.cover_cta, config.hero_title, config.hero_subtext, config.letter, config.footer_text].some((value) => value.trim()),
        config.timeline.some((item) => item.title.trim() || item.description.trim()),
        config.annual_moments.some((item) => item.title.trim() || item.note.trim() || item.date),
        config.memory_cards.some((item) => item.title.trim() || item.summary.trim() || item.note.trim()),
        config.map_points.some((item) => item.title.trim() || item.note.trim() || item.lat || item.lng),
        Boolean(
          config.gallery_photos?.some((item) => item.title.trim() || item.caption.trim() || item.image_url.trim()) ||
          config.gallery_videos?.some((item) => item.title.trim() || item.description.trim() || item.video_url.trim())
        ),
      ].filter(Boolean).length
    : 0;
  const nextDate = payload?.next_anniversary.date ? new Date(`${payload.next_anniversary.date}T00:00:00+07:00`) : null;
  const nextDateLabel = nextDate && !Number.isNaN(nextDate.getTime())
    ? new Intl.DateTimeFormat(language === "id" ? "id-ID" : "en-US", { day: "numeric", month: "long", year: "numeric" }).format(nextDate)
    : "—";
  const publicPath = buildPublicTenantPath(activeTenantSlug, "home");

  return (
    <section className="dashboard-summary">
      <h1 className="font-display text-4xl leading-none">{t("dashboard.welcome", { name: user?.name || t("common.user") })}</h1>
      <p className="mt-2 text-sm text-tape/70">{t("dashboard.description")}</p>

      <div className="dashboard-summary-grid">
        <section>
          <h2>{t("dashboard.readiness")}</h2>
          {loading ? (
            <p role="status" aria-live="polite">{t("showcase.loading")}</p>
          ) : payload ? (
            <p>{t("dashboard.readinessCount", { count: readySections, total: 7 })}</p>
          ) : (
            <p>{t("showcase.payloadUnavailable")}</p>
          )}
        </section>
        <section>
          <h2>{t("dashboard.nextAnniversary")}</h2>
          {loading ? (
            <p role="status" aria-live="polite">{t("showcase.loading")}</p>
          ) : payload ? (
            <>
              <p>{payload.next_anniversary.label || "—"}</p>
              <p>{nextDateLabel}</p>
            </>
          ) : (
            <p>{t("showcase.payloadUnavailable")}</p>
          )}
        </section>
      </div>

      {error ? <p role="alert" aria-live="assertive" className="dashboard-summary-error">{error}</p> : null}

      <nav className="dashboard-summary-actions" aria-label={t("dashboard.shortcuts")}>
        <Link to="/app/setup/anniversary" className="dashboard-summary-primary">{t("dashboard.openSetup")}</Link>
        <Link to={publicPath} className="dashboard-summary-secondary">{t("dashboard.openPublic")}</Link>
      </nav>
    </section>
  );
}
