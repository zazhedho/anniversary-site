import type { ReactNode } from "react";
import LanguageSwitcher from "./LanguageSwitcher";

export default function AuthCard({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="auth-card">
      <div className="flex items-start justify-between gap-3">
        <LanguageSwitcher />
      </div>
      <h1 className="auth-title">{title}</h1>
      <p className="mt-3 text-base text-tape/75">{subtitle}</p>
      <div className="mt-6">{children}</div>
    </div>
  );
}
