import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import AnniversaryShowcase from "../../components/anniversary/AnniversaryShowcase";
import { markJourneyTrackVisited } from "../../components/anniversary/journeyTrackHistory";
import LanguageSwitcher from "../../components/common/LanguageSwitcher";
import SiteFooter from "../../components/common/SiteFooter";
import { useAuth } from "../../contexts/AuthContext";
import { useLanguage } from "../../contexts/LocaleContext";
import { buildPublicTenantPath, resolveTenantSlug } from "../../utils/tenantSlug";

export default function PublicAnniversaryShowcasePage() {
  const { slug } = useParams<{ slug?: string }>();
  const tenantSlug = resolveTenantSlug(slug);
  const { isAuthenticated, loading, hasAccess } = useAuth();
  const { t } = useLanguage();
  const canViewDashboard = hasAccess({ resource: "dashboard", action: "view" });
  const canViewProfile = hasAccess({ resource: "profile", action: "view" });
  const homePath = buildPublicTenantPath(tenantSlug, "home");
  const authDestination = canViewDashboard ? "/app/dashboard" : canViewProfile ? "/app/profile" : homePath;
  const authLabel = canViewDashboard ? t("public.dashboard") : t("nav.profile");

  useEffect(() => {
    markJourneyTrackVisited("letter", tenantSlug);
  }, [tenantSlug]);

  return (
    <main className="public-world public-showcase-world">
      <div className="public-page-frame">
        <nav className="public-nav" aria-label={t("public.pageNavigation")}>
          <div className="public-nav-links">
            <LanguageSwitcher className="cassette-language-switcher" />
            <Link to={homePath} className="world-link world-link-muted">{t("public.startJourney")}</Link>
            {!loading ? (
              isAuthenticated ? (
                <Link to={authDestination} className="world-link world-link-muted">{authLabel}</Link>
              ) : (
                <Link to="/app/login" className="world-link world-link-muted">{t("public.login")}</Link>
              )
            ) : null}
          </div>
        </nav>
        <AnniversaryShowcase tenantSlug={tenantSlug} isPublicExperience />
        <SiteFooter className="cassette-footer public-showcase-footer" />
      </div>
    </main>
  );
}
