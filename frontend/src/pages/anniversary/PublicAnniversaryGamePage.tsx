import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import InteractiveLoveGame from "../../components/anniversary/InteractiveLoveGame";
import LanguageSwitcher from "../../components/common/LanguageSwitcher";
import SiteFooter from "../../components/common/SiteFooter";
import { useAuth } from "../../contexts/AuthContext";
import { useLanguage } from "../../contexts/LocaleContext";
import { fetchPublicAnniversary } from "../../services/publicService";
import type { PublicSiteConfig } from "../../types/anniversary";
import { buildPublicTenantPath, resolveTenantSlug } from "../../utils/tenantSlug";
import { canUseJourneyAudio, pauseJourneyMusic, playJourneyMusic, subscribeJourneyAudioState } from "../../utils/publicJourneyAudio";

export default function PublicAnniversaryGamePage() {
  const { slug } = useParams<{ slug?: string }>();
  const tenantSlug = resolveTenantSlug(slug);
  const { isAuthenticated, loading, hasAccess } = useAuth();
  const { language, t } = useLanguage();
  const [config, setConfig] = useState<PublicSiteConfig | undefined>(undefined);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);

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
    if (!config?.music_url) return;
    if (sessionStorage.getItem("anniversaryJourneyStarted") !== "1") return;
    void playJourneyMusic(config.music_url);
  }, [config?.music_url]);

  const canControlMusic = useMemo(() => canUseJourneyAudio(config?.music_url), [config?.music_url]);

  useEffect(() => {
    if (!canControlMusic) {
      setIsMusicPlaying(false);
      return;
    }

    const unsubscribe = subscribeJourneyAudioState(setIsMusicPlaying);
    return unsubscribe;
  }, [canControlMusic]);

  async function handleToggleMusic() {
    if (!config?.music_url || !canControlMusic) return;
    if (isMusicPlaying) {
      pauseJourneyMusic();
      return;
    }
    await playJourneyMusic(config.music_url);
  }

  const canViewDashboard = hasAccess({ resource: "dashboard", action: "view" });
  const canViewProfile = hasAccess({ resource: "profile", action: "view" });
  const homePath = buildPublicTenantPath(tenantSlug, "home");
  const showcasePath = buildPublicTenantPath(tenantSlug, "showcase");
  const authDestination = canViewDashboard ? "/app/dashboard" : canViewProfile ? "/app/profile" : homePath;
  const authLabel = canViewDashboard ? t("public.dashboard") : t("nav.profile");

  return (
    <main className="public-world">
      <div className="public-page-frame">
        <nav className="public-nav" aria-label={t("public.pageNavigation")}>
          <div className="public-nav-links">
            <LanguageSwitcher className="cassette-language-switcher" />
            <Link to={homePath} className="world-link world-link-muted">{t("game.backPublic")}</Link>
            {!loading ? (
              isAuthenticated ? (
                <Link to={authDestination} className="world-link world-link-muted">{authLabel}</Link>
              ) : (
                <Link to="/app/login" className="world-link world-link-muted">{t("public.login")}</Link>
              )
            ) : null}
            {canControlMusic ? (
              <button
                type="button"
                onClick={handleToggleMusic}
                aria-label={isMusicPlaying ? t("showcase.pauseSong") : t("showcase.playSong")}
                title={isMusicPlaying ? t("showcase.pauseSong") : t("showcase.playSong")}
                className="audio-toggle"
              >
                {isMusicPlaying ? (
                  <svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6 fill-current">
                    <path d="M7 5h3v14H7zM14 5h3v14h-3z" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6 fill-current">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                )}
              </button>
            ) : null}
          </div>
        </nav>

        <div className="mx-auto w-full max-w-5xl">
          <InteractiveLoveGame t={t} config={config} showcasePath={showcasePath} tenantSlug={tenantSlug} />
        </div>
      </div>

      <div className="public-page-frame">
        <SiteFooter className="cassette-footer mt-6" />
      </div>

    </main>
  );
}
