import { FormEvent, useState } from "react";
import { Link } from "react-router-dom";
import AuthCard from "../../components/common/AuthCard";
import SiteFooter from "../../components/common/SiteFooter";
import { useLanguage } from "../../contexts/LocaleContext";
import { useNotification } from "../../contexts/NotificationContext";
import { forgotPassword } from "../../services/authService";

export default function ForgotPasswordPage() {
  const { t } = useLanguage();
  const { notifyError, notifySuccess } = useNotification();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      await forgotPassword({ email });
      const text = t("forgot.success");
      setMessage(text);
      notifySuccess(text);
    } catch (err) {
      const text = err instanceof Error ? err.message : t("forgot.error");
      setError(text);
      notifyError(text);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page auth-form-page flex min-h-screen flex-col px-5 py-8">
      <div className="auth-content">
        <AuthCard title={t("forgot.title")} subtitle={t("forgot.subtitle")}>
          <form onSubmit={onSubmit} className="space-y-3">
            <label className="auth-field"><span>{t("common.email")}</span><input className="w-full rounded-xl border border-ultramarine/20 bg-white px-3 py-2.5 text-sm" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>

            {message ? <p role="status" aria-live="polite" className="rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{message}</p> : null}
            {error ? <p role="alert" aria-live="assertive" className="rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}

            <button type="submit" disabled={loading} className="w-full rounded-xl bg-gradient-to-r from-coral to-ultramarine-deep px-4 py-2.5 text-sm font-semibold text-white">
              {loading ? t("forgot.sending") : t("forgot.submit")}
            </button>

            <p className="text-sm text-tape/70">
              {t("forgot.remember")} <Link to="/app/login" className="font-semibold text-ultramarine-deep">{t("login.submit")}</Link>
            </p>
            <p className="text-sm text-tape/70">
              {t("forgot.haveToken")} <Link to="/app/reset-password" className="font-semibold text-ultramarine-deep">{t("reset.submit")}</Link>
            </p>
          </form>
        </AuthCard>
      </div>
      <div className="mx-auto w-full max-w-md">
        <SiteFooter />
      </div>
    </main>
  );
}
