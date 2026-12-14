import { useEffect, useMemo, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { useLanguage } from "../../contexts/LocaleContext";
import { normalizeTenantSlug } from "../../utils/tenantSlug";
import LanguageSwitcher from "./LanguageSwitcher";
import SiteFooter from "./SiteFooter";

type AppNavItem = { to: string; label: string; visible: boolean };

export default function AppLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, logoutUser, hasAccess, hasAnyAccess, availableTenants, activeTenantSlug, setActiveTenantSlug } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const canViewDashboard = hasAccess({ resource: "dashboard", action: "view" });
  const canListUsers = hasAccess({ resource: "users", action: "list" });
  const canListRoles = hasAccess({ resource: "roles", action: "list" });
  const canListMenus = hasAccess({ resource: "menus", action: "list" });
  const canListTenants = hasAccess({ resource: "tenants", action: "list" });
  const canAccessAllTenants = hasAccess({ resource: "tenants", action: "access_all" });
  const canOpenProfilePage = hasAnyAccess([
    { resource: "profile", action: "view" },
    { resource: "profile", action: "update_password" },
  ]);
  const canSetupAnniversary = hasAccess({ resource: "dashboard", action: "view" });
  const canViewPublic = hasAnyAccess([
    { resource: "dashboard", action: "view" },
    { resource: "profile", action: "view" },
    { resource: "users", action: "list" },
  ]);
  const defaultPublicSlug = normalizeTenantSlug(import.meta.env.VITE_DEFAULT_PUBLIC_TENANT || "default") || "default";
  const selectedTenantSlug = normalizeTenantSlug(activeTenantSlug) || defaultPublicSlug;
  const defaultPublicPath = `/${selectedTenantSlug}`;
  const homePath = canViewDashboard ? "/app/dashboard" : canOpenProfilePage ? "/app/profile" : defaultPublicPath;

  const navGroups = useMemo(() => {
    const groups: { key: string; items: AppNavItem[] }[] = [
      {
        key: "nav.groupWorkspace",
        items: [
          { to: "/app/dashboard", label: "nav.dashboard", visible: canViewDashboard },
          { to: "/app/setup/anniversary", label: "nav.setup", visible: canSetupAnniversary },
          { to: defaultPublicPath, label: "nav.public", visible: canViewPublic },
        ],
      },
      {
        key: "nav.groupAdministration",
        items: [
          { to: "/app/users", label: "nav.users", visible: canListUsers },
          { to: "/app/roles", label: "nav.roles", visible: canListRoles },
          { to: "/app/menus", label: "nav.menus", visible: canListMenus },
          { to: "/app/tenants", label: "nav.tenants", visible: canListTenants },
        ],
      },
      {
        key: "nav.groupAccount",
        items: [{ to: "/app/profile", label: "nav.profile", visible: canOpenProfilePage }],
      },
    ];
    return groups.map((group) => ({ ...group, items: group.items.filter((item) => item.visible) })).filter((group) => group.items.length > 0);
  }, [
    canListMenus,
    canListRoles,
    canListTenants,
    canListUsers,
    canOpenProfilePage,
    canSetupAnniversary,
    canViewDashboard,
    canViewPublic,
    defaultPublicPath,
  ]);

  async function onLogout() {
    await logoutUser();
    navigate("/app/login", { replace: true });
  }

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  function renderNavigation(mobile = false) {
    return navGroups.map((group) => (
      <div className="app-rail-group" key={group.key}>
        <p className="app-rail-group-title">
          <span>{t(group.key)}</span>
          <span className="app-rail-count" aria-hidden="true">{String(group.items.length).padStart(2, "0")}</span>
        </p>
        <div className="app-rail-links">
          {group.items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/app/dashboard" || item.to === "/app/profile"}
              onClick={mobile ? () => setMobileMenuOpen(false) : undefined}
              className={({ isActive }) => `app-nav-link${isActive ? " is-active" : ""}`}
            >
              {t(item.label)}
            </NavLink>
          ))}
        </div>
      </div>
    ));
  }

  return (
    <div className="app-shell">
      <aside className="app-rail">
        <Link to={homePath} className="app-rail-brand">{t("auth.card.tag")}</Link>
        <nav aria-label={t("layout.primaryNavigation")} className="app-rail-navigation">
          {renderNavigation()}
        </nav>
      </aside>

      <div className="app-main">
        <header className="app-topbar">
          <div className="app-topbar-row">
            <button
              type="button"
              aria-expanded={mobileMenuOpen}
              aria-controls="app-mobile-navigation"
              aria-label={t(mobileMenuOpen ? "layout.closeMenu" : "layout.openMenu")}
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="app-menu-toggle"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                {mobileMenuOpen ? <path d="m6 6 12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
              </svg>
              <span className="sr-only">{t(mobileMenuOpen ? "layout.closeMenu" : "layout.openMenu")}</span>
            </button>
            <p className="app-user-context">{t("layout.signedInAs", { name: user?.name || t("common.user") })}</p>

            {canAccessAllTenants && availableTenants.length > 0 ? (
              <label className="app-tenant-picker">
                <span>{t("layout.activeTenant")}</span>
                <select value={selectedTenantSlug} onChange={(event) => setActiveTenantSlug(event.target.value)}>
                  {availableTenants.map((tenant) => (
                    <option key={tenant.id} value={tenant.slug}>{tenant.name} ({tenant.slug})</option>
                  ))}
                </select>
              </label>
            ) : null}

            <div className="app-topbar-actions">
              <LanguageSwitcher />
              <button type="button" onClick={onLogout} className="app-logout">{t("nav.logout")}</button>
            </div>
          </div>
          <nav id="app-mobile-navigation" aria-label={t("layout.primaryNavigation")} className="app-mobile-menu" hidden={!mobileMenuOpen}>
            <div className="app-mobile-menu-account">
              <p>{t("layout.signedInAs", { name: user?.name || t("common.user") })}</p>
              <div className="app-mobile-menu-actions">
                <LanguageSwitcher />
                <button type="button" onClick={onLogout} className="app-logout">{t("nav.logout")}</button>
              </div>
            </div>
            {renderNavigation(true)}
          </nav>
        </header>

        <main className="app-work-area">
          <Outlet />
        </main>
        <div className="app-footer"><SiteFooter /></div>
      </div>
    </div>
  );
}
