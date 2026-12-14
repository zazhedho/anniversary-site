import { useLanguage } from "../../contexts/LocaleContext";

type LanguageSwitcherProps = {
  className?: string;
};

export default function LanguageSwitcher({ className = "" }: LanguageSwitcherProps) {
  const { language, setLanguage, t } = useLanguage();

  return (
    <div
      role="group"
      aria-label={t("language.switcher")}
      className={`inline-flex items-center rounded-full border border-ultramarine/25 bg-white/70 p-1 text-xs ${className}`.trim()}
    >
      <button
        type="button"
        onClick={() => setLanguage("id")}
        aria-pressed={language === "id"}
        className={`rounded-full px-2.5 py-1 font-semibold ${language === "id" ? "bg-coral text-white" : "text-ultramarine-deep"}`}
      >
        {t("language.id")}
      </button>
      <button
        type="button"
        onClick={() => setLanguage("en")}
        aria-pressed={language === "en"}
        className={`rounded-full px-2.5 py-1 font-semibold ${language === "en" ? "bg-coral text-white" : "text-ultramarine-deep"}`}
      >
        {t("language.en")}
      </button>
    </div>
  );
}
