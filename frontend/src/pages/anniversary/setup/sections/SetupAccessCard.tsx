import { useMemo, useState } from "react";
import type { TranslateFn } from "../types";
import { setupFieldLimits } from "../fieldLimits";
import FieldCounter from "../FieldCounter";

type TenantOption = {
  slug: string;
  name: string;
};

type SetupAccessCardProps = {
  t: TranslateFn;
  tenantSlug: string;
  tenantOptions: TenantOption[];
  fetching: boolean;
  onTenantSlugChange: (value: string) => void;
  onLoadConfig: () => void;
};

export default function SetupAccessCard({
  t,
  tenantSlug,
  tenantOptions,
  fetching,
  onTenantSlugChange,
  onLoadConfig,
}: SetupAccessCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const selectedTenantName = tenantOptions.find((item) => item.slug === tenantSlug)?.name || "";
  const keyword = tenantSlug.trim().toLowerCase();
  const filteredOptions = useMemo(
    () =>
      tenantOptions.filter((item) => {
        if (!keyword) return true;
        return item.slug.toLowerCase().includes(keyword) || item.name.toLowerCase().includes(keyword);
      }),
    [tenantOptions, keyword]
  );

  return (
    <section className="setup-access-controls" aria-label={t("setup.sectionAccess")}>
        <label className="setup-access-tenant">
          <span className="setup-access-field-label">
            <span>{t("setup.tenantSlugLabel")}</span>
            <FieldCounter value={tenantSlug} max={setupFieldLimits.tenantSlug} />
          </span>
          <div className="relative">
            <input
              type="text"
              value={tenantSlug}
              onFocus={() => setIsOpen(true)}
              onBlur={() => window.setTimeout(() => setIsOpen(false), 120)}
              onChange={(event) => {
                onTenantSlugChange(event.target.value);
                setIsOpen(true);
              }}
              maxLength={setupFieldLimits.tenantSlug}
              className="w-full rounded-xl border border-ultramarine/20 bg-white px-3 py-2.5 text-sm outline-none focus:border-ultramarine"
              placeholder={t("setup.tenantSlugPlaceholder")}
            />
            {isOpen ? (
              <div className="absolute z-20 mt-1 max-h-56 w-full overflow-auto rounded-xl border border-ultramarine/20 bg-white p-1 shadow-lg">
                {filteredOptions.length === 0 ? (
                  <p className="px-2 py-2 text-xs text-tape/60">{t("setup.noTenantFound")}</p>
                ) : (
                  filteredOptions.map((tenant) => (
                    <button
                      key={tenant.slug}
                      type="button"
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => {
                        onTenantSlugChange(tenant.slug);
                        setIsOpen(false);
                      }}
                      className={`block w-full rounded-lg px-2 py-2 text-left text-sm transition ${
                        tenant.slug === tenantSlug ? "bg-label text-ultramarine-deep" : "hover:bg-label"
                      }`}
                    >
                      <p className="font-semibold">{tenant.name}</p>
                      <p className="text-xs text-tape/60">{tenant.slug}</p>
                    </button>
                  ))
                )}
              </div>
            ) : null}
          </div>
        </label>
        <button
          type="button"
          onClick={onLoadConfig}
          disabled={fetching}
          className="setup-load-button h-[42px] w-full self-end rounded-xl border border-ultramarine/25 bg-white px-4 text-sm font-semibold text-tape disabled:opacity-60"
        >
          {fetching ? t("setup.loading") : t("setup.loadConfig")}
        </button>
        {selectedTenantName ? <p className="setup-tenant-name">{selectedTenantName}</p> : null}
    </section>
  );
}
