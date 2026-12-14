import type { EditLanguage, TranslateFn } from "../types";

type SetupLanguageCardProps = {
  t: TranslateFn;
  editLanguage: EditLanguage;
  onChangeLanguage: (language: EditLanguage) => void;
};

export default function SetupLanguageCard({ t, editLanguage, onChangeLanguage }: SetupLanguageCardProps) {
  return (
    <div className="setup-language-controls" role="group" aria-label={`${t("setup.editLanguage")}. ${t("setup.editLanguageHint")}`}>
      <span>{t("setup.editLanguage")}</span>
      <div className="inline-flex rounded-full border border-ultramarine/25 bg-white p-1">
        <button
          type="button"
          onClick={() => onChangeLanguage("id")}
          aria-pressed={editLanguage === "id"}
          className={`rounded-full px-3 py-1 text-xs font-semibold ${editLanguage === "id" ? "bg-coral text-white" : "text-ultramarine-deep"}`}
        >
          {t("language.id")}
        </button>
        <button
          type="button"
          onClick={() => onChangeLanguage("en")}
          aria-pressed={editLanguage === "en"}
          className={`rounded-full px-3 py-1 text-xs font-semibold ${editLanguage === "en" ? "bg-coral text-white" : "text-ultramarine-deep"}`}
        >
          {t("language.en")}
        </button>
      </div>
    </div>
  );
}
