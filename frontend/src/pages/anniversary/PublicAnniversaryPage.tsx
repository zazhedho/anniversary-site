import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import CassetteCover from "../../components/anniversary/CassetteCover";
import JourneyTracklist from "../../components/anniversary/JourneyTracklist";
import LanguageSwitcher from "../../components/common/LanguageSwitcher";
import SiteFooter from "../../components/common/SiteFooter";
import { useAuth } from "../../contexts/AuthContext";
import { useLanguage } from "../../contexts/LocaleContext";
import { fetchPublicAnniversary } from "../../services/publicService";
import type { PublicSiteConfig } from "../../types/anniversary";
import { buildPublicTenantPath, resolveTenantSlug } from "../../utils/tenantSlug";
import { startJourneyMusicFromGesture } from "../../utils/publicJourneyAudio";

type ElapsedTime = { days: number; hours: number; minutes: number; seconds: number };
const EMPTY_TIME: ElapsedTime = { days: 0, hours: 0, minutes: 0, seconds: 0 };

function parseDate(value?: string): Date | null {
  if (!value) return null;
  const parsed = new Date(`${value}T00:00:00+07:00`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function getElapsedTime(start: Date | null): ElapsedTime {
  if (!start) return EMPTY_TIME;
  const totalSeconds = Math.floor(Math.max(0, Date.now() - start.getTime()) / 1000);
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

export default function PublicAnniversaryPage() {
  const navigate = useNavigate();
  const { slug } = useParams<{ slug?: string }>();
  const tenantSlug = resolveTenantSlug(slug);
  const { isAuthenticated, loading, hasAccess } = useAuth();
  const { language, t } = useLanguage();
  const [config, setConfig] = useState<PublicSiteConfig | undefined>(undefined);
  const [elapsed, setElapsed] = useState(EMPTY_TIME);

  useEffect(() => {
    let mounted = true;

    async function load() {
      try {
        const payload = await fetchPublicAnniversary(language, tenantSlug);
        if (!mounted) return;
        setConfig(payload.config);
      } catch {
        if (!mounted) return;
        setConfig(undefined);
      }
    }

    load();
    return () => {
      mounted = false;
    };
  }, [language, tenantSlug]);

  useEffect(() => {
    const weddingDate = parseDate(config?.wedding_date);
    const update = () => setElapsed(getElapsedTime(weddingDate));
    update();
    if (!weddingDate) return;
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [config?.wedding_date]);

  const coverBadge = useMemo(() => config?.cover_badge || config?.brand || t("public.brandFallback"), [config, t]);
  const coverTitle = useMemo(() => config?.cover_title || config?.hero_title || t("public.coverTitle"), [config, t]);
  const coverSubtext = useMemo(() => config?.cover_subtext || config?.hero_subtext || t("public.coverSubtitle"), [config, t]);
  const coverCTA = useMemo(() => config?.cover_cta || t("public.startJourney"), [config, t]);
  const canViewDashboard = hasAccess({ resource: "dashboard", action: "view" });
  const canViewProfile = hasAccess({ resource: "profile", action: "view" });
  const homePath = buildPublicTenantPath(tenantSlug, "home");
  const gamePath = buildPublicTenantPath(tenantSlug, "game");
  const authDestination = canViewDashboard ? "/app/dashboard" : canViewProfile ? "/app/profile" : homePath;
  const authLabel = canViewDashboard ? t("public.dashboard") : t("nav.profile");

  async function handleStartJourney() {
    sessionStorage.setItem("anniversaryJourneyStarted", "1");
    await startJourneyMusicFromGesture(config?.music_url);
    navigate(gamePath);
  }

  return (
    <main className="public-world public-cover-world">
      <div className="public-page-frame">
        <nav className="public-nav" aria-label={t("public.pageNavigation")}>
          <div className="public-nav-links">
            <LanguageSwitcher className="cassette-language-switcher" />
            {!loading ? (
              isAuthenticated ? (
                <Link to={authDestination} className="world-link world-link-muted">{authLabel}</Link>
              ) : (
                <Link to="/app/login" className="world-link world-link-muted">{t("public.login")}</Link>
              )
            ) : null}
          </div>
        </nav>

        <div className="cover-layout">
          <CassetteCover
            t={t}
            brand={coverBadge}
            title={coverTitle}
            note={coverSubtext}
            cta={coverCTA}
            elapsed={elapsed}
            onPlay={handleStartJourney}
          />
          <JourneyTracklist t={t} tenantSlug={tenantSlug} />
        </div>
      </div>
      <div className="public-page-frame">
        <SiteFooter className="cassette-footer mt-6" />
      </div>
    </main>
  );
}
