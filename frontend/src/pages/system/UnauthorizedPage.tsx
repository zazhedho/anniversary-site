import { Link } from "react-router-dom";
import LanguageSwitcher from "../../components/common/LanguageSwitcher";
import SiteFooter from "../../components/common/SiteFooter";
import { useLanguage } from "../../contexts/LocaleContext";
import { normalizeTenantSlug } from "../../utils/tenantSlug";

export default function UnauthorizedPage() {
  const { t } = useLanguage();
  const defaultPublicPath = `/${normalizeTenantSlug(import.meta.env.VITE_DEFAULT_PUBLIC_TENANT || "default") || "default"}`;

  return (
    <main className="auth-page flex min-h-screen flex-col px-5 py-8">
      <div className="grid flex-1 place-items-center">
        <div className="text-center">
          <div className="mb-4 flex justify-center">
            <LanguageSwitcher />
          </div>
          <h1 className="auth-title">403</h1>
          <p className="mt-3 text-base">{t("system.unauthorized")}</p>
          <Link to={defaultPublicPath} className="mt-4 inline-block rounded-full bg-coral px-4 py-2 text-sm font-semibold text-white">
            {t("system.backAnniversary")}
          </Link>
        </div>
      </div>
      <div className="mx-auto w-full max-w-md">
        <SiteFooter />
      </div>
    </main>
  );
}
