import { useEffect, useRef, useState } from "react";
import { useLanguage } from "../../contexts/LocaleContext";

type GoogleIdentityButtonProps = {
  label: string;
  onCredential: (idToken: string) => Promise<void> | void;
  disabled?: boolean;
  onError?: (message: string) => void;
};

type GoogleCredentialResponse = {
  credential?: string;
};

type GoogleAccountsID = {
  initialize: (config: {
    client_id: string;
    callback: (response: GoogleCredentialResponse) => void;
  }) => void;
  renderButton: (
    parent: HTMLElement,
    options: {
      type?: "standard" | "icon";
      theme?: "outline" | "filled_blue" | "filled_black";
      text?: "signin_with" | "signup_with" | "continue_with" | "signin";
      shape?: "rectangular" | "pill" | "circle" | "square";
      size?: "large" | "medium" | "small";
      width?: number;
      locale?: string;
      logo_alignment?: "left" | "center";
    }
  ) => void;
};

type GoogleGlobal = {
  accounts?: {
    id?: GoogleAccountsID;
  };
};

declare global {
  interface Window {
    google?: GoogleGlobal;
  }
}

const GOOGLE_SCRIPT_ID = "google-identity-services-script";

function ensureGoogleScript(): Promise<void> {
  if (window.google?.accounts?.id) {
    return Promise.resolve();
  }

  const existing = document.getElementById(GOOGLE_SCRIPT_ID) as HTMLScriptElement | null;
  if (existing?.dataset.loaded === "true") {
    return Promise.resolve();
  }

  return new Promise((resolve, reject) => {
    const script = existing || document.createElement("script");
    script.id = GOOGLE_SCRIPT_ID;
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;

    script.onload = () => {
      script.dataset.loaded = "true";
      resolve();
    };
    script.onerror = () => reject(new Error("Failed to load Google Identity script"));

    if (!existing) {
      document.head.appendChild(script);
    }
  });
}

export default function GoogleIdentityButton({ label, onCredential, disabled = false, onError }: GoogleIdentityButtonProps) {
  const { t, language } = useLanguage();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const onCredentialRef = useRef(onCredential);
  const onErrorRef = useRef(onError);
  const tRef = useRef(t);
  const [available, setAvailable] = useState(false);
  const clientId = String(import.meta.env.VITE_GOOGLE_CLIENT_ID || "").trim();

  useEffect(() => {
    onCredentialRef.current = onCredential;
  }, [onCredential]);

  useEffect(() => {
    onErrorRef.current = onError;
  }, [onError]);

  useEffect(() => {
    tRef.current = t;
  }, [t]);

  useEffect(() => {
    let cancelled = false;

    async function init() {
      if (!clientId) {
        setAvailable(false);
        onErrorRef.current?.(tRef.current("google.error.notConfigured"));
        return;
      }

      try {
        await ensureGoogleScript();
      } catch {
        if (!cancelled) {
          onErrorRef.current?.(tRef.current("google.error.load"));
          setAvailable(false);
        }
        return;
      }

      if (cancelled) return;
      const api = window.google?.accounts?.id;
      if (!api || !containerRef.current) {
        setAvailable(false);
        onErrorRef.current?.(tRef.current("google.error.unavailable"));
        return;
      }

      api.initialize({
        client_id: clientId,
        callback: (response) => {
          const token = (response.credential || "").trim();
          if (!token) {
            onErrorRef.current?.(tRef.current("google.error.credential"));
            return;
          }
          void onCredentialRef.current(token);
        },
      });
      setAvailable(true);
    }

    void init();
    return () => {
      cancelled = true;
    };
  }, [clientId]);

  useEffect(() => {
    const api = window.google?.accounts?.id;
    const container = containerRef.current;
    if (!available || !api || !container) return;

    container.innerHTML = "";
    api.renderButton(container, {
      type: "standard",
      theme: "outline",
      text: "continue_with",
      shape: "rectangular",
      size: "large",
      width: Math.min(container.clientWidth, 400),
      locale: language,
      logo_alignment: "left",
    });
  }, [available, language]);

  return (
    <div className="space-y-2">
      <div className="relative h-[44px]">
        <div
          ref={containerRef}
          role="group"
          aria-label={label}
          aria-disabled={!available || disabled}
          className={`google-identity-button h-full w-full overflow-hidden ${
            !available || disabled ? "pointer-events-none" : ""
          }`}
        />
      </div>
    </div>
  );
}
