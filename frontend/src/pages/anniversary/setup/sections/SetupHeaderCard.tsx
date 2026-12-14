import type { TranslateFn } from "../types";

type SetupHeaderCardProps = {
  t: TranslateFn;
};

export default function SetupHeaderCard({ t }: SetupHeaderCardProps) {
  return (
    <header className="setup-heading">
      <h1 className="setup-title-strip">{t("setup.title")}</h1>
      <p className="mt-3 max-w-2xl text-sm text-tape/75">{t("setup.friendlySubtitle")}</p>
      <p className="mt-1 max-w-2xl text-sm text-tape/65">{t("setup.quickGuide")}</p>
    </header>
  );
}
