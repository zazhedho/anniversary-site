import { useMemo } from "react";
import { useLanguage } from "../../contexts/LocaleContext";
import {
  countPasswordRules,
  getPasswordStrength,
  type PasswordStrength,
  validatePassword,
} from "../../utils/passwordValidation";

type PasswordValidationHintProps = {
  password: string;
  confirmPassword?: string;
  showMatchHint?: boolean;
};

function strengthColor(level: PasswordStrength): string {
  if (level === "weak") return "var(--error)";
  if (level === "fair") return "var(--warning)";
  if (level === "good" || level === "strong") return "var(--success)";
  return "#526077";
}

export default function PasswordValidationHint({
  password,
  confirmPassword = "",
  showMatchHint = false,
}: PasswordValidationHintProps) {
  const { t } = useLanguage();
  const validation = useMemo(() => validatePassword(password), [password]);
  const passed = countPasswordRules(validation);
  const strength = getPasswordStrength(passed);
  const progressWidth = `${(passed / 5) * 100}%`;

  if (!password && !(showMatchHint && confirmPassword)) {
    return null;
  }

  return (
    <div className="rounded-xl border border-ultramarine/20 bg-white/60 p-3">
      {password ? (
        <>
          <div className="h-1.5 overflow-hidden rounded-full bg-[#eadad3]">
            <div
              className="h-full transition-all duration-300"
              style={{ width: progressWidth, backgroundColor: strengthColor(strength) }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between">
            <p role="status" aria-live="polite" aria-atomic="true" className="text-xs font-semibold" style={{ color: strengthColor(strength) }}>
              {t(`password.strength.${strength}`)}
            </p>
            <p className="text-xs text-tape/65">{t("password.rulesProgress", { count: passed, total: 5 })}</p>
          </div>

          <div className="mt-2 grid grid-cols-1 gap-1 text-xs sm:grid-cols-2">
            {[
              ["password.rule.minLength", validation.minLength],
              ["password.rule.lowercase", validation.hasLowercase],
              ["password.rule.uppercase", validation.hasUppercase],
              ["password.rule.number", validation.hasNumber],
              ["password.rule.symbol", validation.hasSymbol],
            ].map(([key, ok]) => (
              <p key={String(key)} className={`password-rule${ok ? " is-valid" : ""}`}>
                <svg className="password-rule-state" viewBox="0 0 16 16" aria-hidden="true">
                  {ok ? <path d="m3 8 3 3 7-7" /> : <circle cx="8" cy="8" r="5.5" />}
                </svg>
                {t(String(key))}
              </p>
            ))}
          </div>
        </>
      ) : null}

      {showMatchHint && confirmPassword ? (
        <p className={`password-match${password === confirmPassword ? " is-valid" : " is-invalid"}`}>
          <svg className="password-rule-state" viewBox="0 0 16 16" aria-hidden="true">
            {password === confirmPassword ? <path d="m3 8 3 3 7-7" /> : <circle cx="8" cy="8" r="5.5" />}
          </svg>
          {password === confirmPassword ? t("password.match") : t("password.mismatch")}
        </p>
      ) : null}
    </div>
  );
}
