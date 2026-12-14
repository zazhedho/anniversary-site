import { FormEvent, useState } from "react";
import { Link } from "react-router-dom";
import AuthCard from "../../components/common/AuthCard";
import PasswordInput from "../../components/common/PasswordInput";
import PasswordValidationHint from "../../components/common/PasswordValidationHint";
import SiteFooter from "../../components/common/SiteFooter";
import { useLanguage } from "../../contexts/LocaleContext";
import { useNotification } from "../../contexts/NotificationContext";
import { resetPassword } from "../../services/authService";
import { isPasswordValid, validatePassword } from "../../utils/passwordValidation";

export default function ResetPasswordPage() {
  const { t } = useLanguage();
  const { notifyError, notifySuccess } = useNotification();
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");

    const validation = validatePassword(newPassword);
    if (!isPasswordValid(validation)) {
      const text = t("password.error.requirements");
      setError(text);
      notifyError(text);
      return;
    }

    if (newPassword !== confirmPassword) {
      const text = t("password.error.mismatch");
      setError(text);
      notifyError(text);
      return;
    }

    setLoading(true);
    try {
      await resetPassword({ token, new_password: newPassword });
      const text = t("reset.success");
      setMessage(text);
      notifySuccess(text);
      setToken("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      const text = err instanceof Error ? err.message : t("reset.error");
      setError(text);
      notifyError(text);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page auth-form-page flex min-h-screen flex-col px-5 py-8">
      <div className="auth-content">
        <AuthCard title={t("reset.title")} subtitle={t("reset.subtitle")}>
          <form onSubmit={onSubmit} className="space-y-3">
            <label className="auth-field"><span>{t("reset.token")}</span><input className="w-full rounded-xl border border-ultramarine/20 bg-white px-3 py-2.5 text-sm" value={token} onChange={(e) => setToken(e.target.value)} required /></label>
            <label className="auth-field"><span>{t("reset.newPassword")}</span><PasswordInput className="w-full rounded-xl border border-ultramarine/20 bg-white px-3 py-2.5 text-sm" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required /></label>
            <label className="auth-field"><span>{t("reset.confirmPassword")}</span><PasswordInput className="w-full rounded-xl border border-ultramarine/20 bg-white px-3 py-2.5 text-sm" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required /></label>
            <PasswordValidationHint password={newPassword} confirmPassword={confirmPassword} showMatchHint />

            {message ? <p role="status" aria-live="polite" className="rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{message}</p> : null}
            {error ? <p role="alert" aria-live="assertive" className="rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}

            <button type="submit" disabled={loading} className="w-full rounded-xl bg-gradient-to-r from-coral to-ultramarine-deep px-4 py-2.5 text-sm font-semibold text-white">
              {loading ? t("reset.updating") : t("reset.submit")}
            </button>

            <p className="text-sm text-tape/70">
              {t("reset.backTo")} <Link to="/app/login" className="font-semibold text-ultramarine-deep">{t("login.submit")}</Link>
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
