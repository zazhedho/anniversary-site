import { FormEvent, KeyboardEvent, useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useLanguage } from "../../contexts/LocaleContext";
import { useNotification } from "../../contexts/NotificationContext";
import { getSetupConfig, updateSetupConfig, uploadSetupMedia } from "../../services/setupService";
import { emptyPhotoFormItem, emptyVideoFormItem } from "./setup/formItems";
import { normalizeConfig, parseConfigJson, toPayload, toPrettyJson } from "./setup/mapper";
import SetupAdvancedJsonSection from "./setup/sections/SetupAdvancedJsonSection";
import SetupAccessCard from "./setup/sections/SetupAccessCard";
import SetupBasicSection from "./setup/sections/SetupBasicSection";
import SetupGallerySection from "./setup/sections/SetupGallerySection";
import SetupHeaderCard from "./setup/sections/SetupHeaderCard";
import SetupLanguageCard from "./setup/sections/SetupLanguageCard";
import SetupMemoriesSection from "./setup/sections/SetupMemoriesSection";
import SetupMapSection from "./setup/sections/SetupMapSection";
import SetupMomentsSection from "./setup/sections/SetupMomentsSection";
import SetupStorySection from "./setup/sections/SetupStorySection";
import SetupTimelineSection from "./setup/sections/SetupTimelineSection";
import SetupLivePreviewCard from "./setup/sections/SetupLivePreviewCard";
import { normalizeTenantSlug, normalizeTenantSlugInput } from "../../utils/tenantSlug";
import { setupFieldLimits } from "./setup/fieldLimits";
import type {
  EditLanguage,
  MemoryFormItem,
  MomentFormItem,
  RootLocalizedKey,
  SetupForm,
  TimelineFormItem,
} from "./setup/types";
import { EMPTY_SETUP_FORM } from "./setup/types";

const SETUP_TENANT_SLUG_KEY = "anniv_setup_tenant_slug";
const MAX_YEAR_VALUE = 9999;
const SETUP_TAB_GROUPS = [
  {
    id: "side-a",
    labelKey: "public.sideA",
    tabs: [
      { id: "basic", labelKey: "setup.sectionBasic" },
      { id: "story", labelKey: "setup.sectionStory" },
      { id: "timeline", labelKey: "setup.sectionTimeline" },
    ],
  },
  {
    id: "side-b",
    labelKey: "public.sideB",
    tabs: [
      { id: "moments", labelKey: "setup.sectionMoments" },
      { id: "memories", labelKey: "setup.sectionMemories" },
      { id: "map", labelKey: "setup.sectionMap" },
      { id: "gallery", labelKey: "setup.sectionGallery" },
    ],
  },
] as const;

const SETUP_TABS = [...SETUP_TAB_GROUPS[0].tabs, ...SETUP_TAB_GROUPS[1].tabs] as const;
type SetupTabId = (typeof SETUP_TABS)[number]["id"];

const ROOT_LOCALIZED_LIMITS: Record<RootLocalizedKey, number> = {
  brand: setupFieldLimits.brand,
  couple_names: setupFieldLimits.coupleNames,
  cover_badge: setupFieldLimits.coverBadge,
  cover_title: setupFieldLimits.coverTitle,
  cover_subtext: setupFieldLimits.coverSubtext,
  cover_cta: setupFieldLimits.coverCTA,
  hero_title: setupFieldLimits.heroTitle,
  hero_subtext: setupFieldLimits.heroSubtext,
  letter: setupFieldLimits.letter,
  footer_text: setupFieldLimits.footerText,
};

function clampText(value: string, maxLength: number): string {
  return value.slice(0, maxLength);
}

export default function SetupAnniversaryPage() {
  const { activeTenantSlug, availableTenants } = useAuth();
  const { t, language } = useLanguage();
  const { notifyError, notifySuccess } = useNotification();

  const [tenantSlug, setTenantSlug] = useState("default");
  const [editLanguage, setEditLanguage] = useState<EditLanguage>(language);
  const [previewLanguage, setPreviewLanguage] = useState<EditLanguage>(language);
  const [form, setForm] = useState<SetupForm>(EMPTY_SETUP_FORM);
  const [previewForm, setPreviewForm] = useState<SetupForm>(EMPTY_SETUP_FORM);
  const [activeTab, setActiveTab] = useState<SetupTabId>("basic");
  const [readinessExpanded, setReadinessExpanded] = useState(false);
  const [advancedJson, setAdvancedJson] = useState("{}");
  const [fetching, setFetching] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingPhotoIndex, setUploadingPhotoIndex] = useState<number | null>(null);
  const [uploadingVideoIndex, setUploadingVideoIndex] = useState<number | null>(null);
  const [uploadingPosterIndex, setUploadingPosterIndex] = useState<number | null>(null);
  const [uploadingMusic, setUploadingMusic] = useState(false);
  const [uploadingVoice, setUploadingVoice] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [hasPendingPreviewChanges, setHasPendingPreviewChanges] = useState(false);
  const hasFormInitialized = useRef(false);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const tenantOptions = useMemo(
    () =>
      availableTenants
        .map((tenant) => ({
          slug: normalizeTenantSlug(tenant.slug),
          name: tenant.name?.trim() || tenant.slug,
        }))
        .filter((tenant, index, arr) => tenant.slug !== "" && arr.findIndex((item) => item.slug === tenant.slug) === index),
    [availableTenants]
  );

  useEffect(() => {
    const savedTenantSlug = normalizeTenantSlug(localStorage.getItem(SETUP_TENANT_SLUG_KEY) || "");
    const activeSlug = normalizeTenantSlug(activeTenantSlug);
    const allowedSlugs = tenantOptions.map((tenant) => tenant.slug);
    const fallbackSlug = allowedSlugs[0] || activeSlug || "default";
    const preferredSlug =
      (savedTenantSlug && allowedSlugs.includes(savedTenantSlug) && savedTenantSlug) ||
      (activeSlug && allowedSlugs.includes(activeSlug) && activeSlug) ||
      fallbackSlug;

    setTenantSlug((previous) => {
      const currentSlug = normalizeTenantSlug(previous);
      const nextSlug = currentSlug && allowedSlugs.includes(currentSlug) ? currentSlug : preferredSlug;
      return nextSlug && nextSlug !== previous ? nextSlug : previous;
    });
  }, [activeTenantSlug, tenantOptions]);

  useEffect(() => {
    const normalized = normalizeTenantSlug(tenantSlug);
    if (normalized) {
      localStorage.setItem(SETUP_TENANT_SLUG_KEY, normalized);
    }
  }, [tenantSlug]);

  useEffect(() => {
    setEditLanguage(language);
    setPreviewLanguage(language);
  }, [language]);

  useEffect(() => {
    setAdvancedJson(toPrettyJson(toPayload(form)));
  }, [form]);

  useEffect(() => {
    if (!hasFormInitialized.current) {
      hasFormInitialized.current = true;
      return;
    }
    setHasPendingPreviewChanges(true);
  }, [form]);

  function setLocalizedField(key: RootLocalizedKey, value: string) {
    const nextValue = clampText(value, ROOT_LOCALIZED_LIMITS[key]);
    setForm((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        [editLanguage]: nextValue,
      },
    }));
  }

  function setTimelineField(index: number, key: keyof TimelineFormItem, value: string) {
    const maxLength = key === "title" ? setupFieldLimits.timelineTitle : setupFieldLimits.timelineDescription;
    const nextValue = clampText(value, maxLength);
    setForm((prev) => {
      const next = [...prev.timeline];
      next[index] = {
        ...next[index],
        [key]: {
          ...next[index][key],
          [editLanguage]: nextValue,
        },
      };
      return { ...prev, timeline: next };
    });
  }

  function setMemoryField(index: number, key: keyof MemoryFormItem, value: string) {
    const memoryFieldLimits: Record<keyof MemoryFormItem, number> = {
      title: setupFieldLimits.memoryTitle,
      summary: setupFieldLimits.memorySummary,
      note: setupFieldLimits.memoryNote,
    };
    const nextValue = clampText(value, memoryFieldLimits[key]);
    setForm((prev) => {
      const next = [...prev.memory_cards];
      next[index] = {
        ...next[index],
        [key]: {
          ...next[index][key],
          [editLanguage]: nextValue,
        },
      };
      return { ...prev, memory_cards: next };
    });
  }

  function setMapPointLocalizedField(index: number, key: "title" | "note", value: string) {
    const maxLength = key === "title" ? setupFieldLimits.mapTitle : setupFieldLimits.mapNote;
    const nextValue = clampText(value, maxLength);
    setForm((prev) => {
      const next = [...prev.map_points];
      next[index] = {
        ...next[index],
        [key]: {
          ...next[index][key],
          [editLanguage]: nextValue,
        },
      };
      return { ...prev, map_points: next };
    });
  }

  function setMapPointCoordinateField(index: number, key: "lat" | "lng", value: string) {
    const nextValue = clampText(value, setupFieldLimits.mapCoordinate);
    setForm((prev) => {
      const next = [...prev.map_points];
      next[index] = {
        ...next[index],
        [key]: nextValue,
      };
      return { ...prev, map_points: next };
    });
  }

  function setMomentField(index: number, key: keyof MomentFormItem, value: string | number) {
    setForm((prev) => {
      const next = [...prev.annual_moments];
      if (key === "year") {
        const parsedYear = Number(value) || 1;
        next[index] = { ...next[index], year: Math.min(MAX_YEAR_VALUE, Math.max(1, parsedYear)) };
      } else if (key === "date") {
        next[index] = { ...next[index], date: String(value) };
      } else {
        const localizedKey = key as "title" | "note";
        const maxLength = localizedKey === "title" ? setupFieldLimits.momentTitle : setupFieldLimits.momentNote;
        next[index] = {
          ...next[index],
          [localizedKey]: {
            ...next[index][localizedKey],
            [editLanguage]: clampText(String(value), maxLength),
          },
        };
      }
      return { ...prev, annual_moments: next };
    });
  }

  function setGalleryPhotoLocalizedField(index: number, key: "title" | "caption", value: string) {
    const maxLength = key === "title" ? setupFieldLimits.galleryTitle : setupFieldLimits.galleryCaption;
    const nextValue = clampText(value, maxLength);
    setForm((prev) => {
      const next = [...prev.gallery_photos];
      next[index] = {
        ...next[index],
        [key]: {
          ...next[index][key],
          [editLanguage]: nextValue,
        },
      };
      return { ...prev, gallery_photos: next };
    });
  }

  function setGalleryPhotoField(index: number, key: "id" | "image_url", value: string) {
    const maxLength = key === "id" ? setupFieldLimits.galleryId : setupFieldLimits.mediaUrl;
    const nextValue = clampText(value, maxLength);
    setForm((prev) => {
      const next = [...prev.gallery_photos];
      next[index] = {
        ...next[index],
        [key]: nextValue,
      };
      return { ...prev, gallery_photos: next };
    });
  }

  function setGalleryVideoLocalizedField(index: number, key: "title" | "description", value: string) {
    const maxLength = key === "title" ? setupFieldLimits.galleryTitle : setupFieldLimits.galleryDescription;
    const nextValue = clampText(value, maxLength);
    setForm((prev) => {
      const next = [...prev.gallery_videos];
      next[index] = {
        ...next[index],
        [key]: {
          ...next[index][key],
          [editLanguage]: nextValue,
        },
      };
      return { ...prev, gallery_videos: next };
    });
  }

  function setGalleryVideoField(index: number, key: "id" | "video_url" | "poster_url", value: string) {
    const maxLength = key === "id" ? setupFieldLimits.galleryId : setupFieldLimits.mediaUrl;
    const nextValue = clampText(value, maxLength);
    setForm((prev) => {
      const next = [...prev.gallery_videos];
      next[index] = {
        ...next[index],
        [key]: nextValue,
      };
      return { ...prev, gallery_videos: next };
    });
  }

  function addTimeline() {
    setForm((prev) => ({
      ...prev,
      timeline: [...prev.timeline, { title: { id: "", en: "" }, description: { id: "", en: "" } }],
    }));
  }

  function addMemory() {
    setForm((prev) => ({
      ...prev,
      memory_cards: [...prev.memory_cards, { title: { id: "", en: "" }, summary: { id: "", en: "" }, note: { id: "", en: "" } }],
    }));
  }

  function addMoment() {
    setForm((prev) => ({
      ...prev,
      annual_moments: [
        ...prev.annual_moments,
        {
          year: prev.annual_moments.length + 1,
          title: { id: "", en: "" },
          date: "",
          note: { id: "", en: "" },
        },
      ],
    }));
  }

  function addMapPoint() {
    setForm((prev) => ({
      ...prev,
      map_points: [...prev.map_points, { title: { id: "", en: "" }, note: { id: "", en: "" }, lat: "", lng: "" }],
    }));
  }

  function addPhoto() {
    setForm((prev) => ({
      ...prev,
      gallery_photos: [...prev.gallery_photos, emptyPhotoFormItem(prev.gallery_photos.length)],
    }));
  }

  function addVideo() {
    setForm((prev) => ({
      ...prev,
      gallery_videos: [...prev.gallery_videos, emptyVideoFormItem(prev.gallery_videos.length)],
    }));
  }

  function removeTimeline(index: number) {
    setForm((prev) => ({ ...prev, timeline: prev.timeline.filter((_, idx) => idx !== index) }));
  }

  function removeMemory(index: number) {
    setForm((prev) => ({ ...prev, memory_cards: prev.memory_cards.filter((_, idx) => idx !== index) }));
  }

  function removeMoment(index: number) {
    setForm((prev) => ({ ...prev, annual_moments: prev.annual_moments.filter((_, idx) => idx !== index) }));
  }
  function removeMapPoint(index: number) {
    setForm((prev) => ({ ...prev, map_points: prev.map_points.filter((_, idx) => idx !== index) }));
  }

  function removePhoto(index: number) {
    setForm((prev) => ({ ...prev, gallery_photos: prev.gallery_photos.filter((_, idx) => idx !== index) }));
  }

  function removeVideo(index: number) {
    setForm((prev) => ({ ...prev, gallery_videos: prev.gallery_videos.filter((_, idx) => idx !== index) }));
  }

  function requireTenantSlug(): string | null {
    const normalized = normalizeTenantSlug(tenantSlug);
    const allowed = tenantOptions.some((tenant) => tenant.slug === normalized);
    if (!normalized || !allowed) {
      const text = t("setup.tenantSelectRequired");
      setError(text);
      notifyError(text);
      return null;
    }
    return normalized;
  }

  async function loadConfig() {
    const selectedSlug = requireTenantSlug();
    if (!selectedSlug) return;

    setMessage("");
    setError("");
    setFetching(true);

    try {
      const config = await getSetupConfig(selectedSlug);
      const normalized = normalizeConfig(config);
      setForm(normalized);
      setPreviewForm(normalized);
      setHasPendingPreviewChanges(false);
      const text = t("setup.configLoaded");
      notifySuccess(text);
    } catch (err) {
      const text = err instanceof Error ? err.message : t("setup.configLoadFailed");
      setError(text);
      notifyError(text);
    } finally {
      setFetching(false);
    }
  }

  async function onSaveConfig(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.brand[editLanguage].trim() || !form.couple_names[editLanguage].trim() || !form.wedding_date) {
      const text = t("setup.requiredBasics");
      setActiveTab("basic");
      setMessage("");
      setError(text);
      notifyError(text);
      return;
    }
    const selectedSlug = requireTenantSlug();
    if (!selectedSlug) return;

    setMessage("");
    setError("");
    setSaving(true);

    try {
      await updateSetupConfig(toPayload(form), selectedSlug);
      const text = t("setup.configSaved");
      setMessage(text);
      notifySuccess(text);
    } catch (err) {
      const text = err instanceof Error ? err.message : t("setup.configSaveFailed");
      setError(text);
      notifyError(text);
    } finally {
      setSaving(false);
    }
  }

  async function uploadPhoto(index: number, file: File) {
    const selectedSlug = requireTenantSlug();
    if (!selectedSlug) return;

    setUploadingPhotoIndex(index);
    try {
      const result = await uploadSetupMedia(file, "photo", selectedSlug);
      setGalleryPhotoField(index, "image_url", result.url);
      notifySuccess(t("setup.uploadSuccess"));
    } catch (err) {
      notifyError(err instanceof Error ? err.message : t("setup.uploadFailed"));
    } finally {
      setUploadingPhotoIndex(null);
    }
  }

  async function uploadVideo(index: number, file: File) {
    const selectedSlug = requireTenantSlug();
    if (!selectedSlug) return;

    setUploadingVideoIndex(index);
    try {
      const result = await uploadSetupMedia(file, "video", selectedSlug);
      setGalleryVideoField(index, "video_url", result.url);
      notifySuccess(t("setup.uploadSuccess"));
    } catch (err) {
      notifyError(err instanceof Error ? err.message : t("setup.uploadFailed"));
    } finally {
      setUploadingVideoIndex(null);
    }
  }

  async function uploadPoster(index: number, file: File) {
    const selectedSlug = requireTenantSlug();
    if (!selectedSlug) return;

    setUploadingPosterIndex(index);
    try {
      const result = await uploadSetupMedia(file, "poster", selectedSlug);
      setGalleryVideoField(index, "poster_url", result.url);
      notifySuccess(t("setup.uploadSuccess"));
    } catch (err) {
      notifyError(err instanceof Error ? err.message : t("setup.uploadFailed"));
    } finally {
      setUploadingPosterIndex(null);
    }
  }

  async function uploadVoice(file: File) {
    const selectedSlug = requireTenantSlug();
    if (!selectedSlug) return;

    setUploadingVoice(true);
    try {
      const result = await uploadSetupMedia(file, "audio", selectedSlug);
      setForm((prev) => ({ ...prev, voice_note_url: result.url }));
      notifySuccess(t("setup.uploadSuccess"));
    } catch (err) {
      notifyError(err instanceof Error ? err.message : t("setup.uploadFailed"));
    } finally {
      setUploadingVoice(false);
    }
  }

  async function uploadMusic(file: File) {
    const selectedSlug = requireTenantSlug();
    if (!selectedSlug) return;

    setUploadingMusic(true);
    try {
      const result = await uploadSetupMedia(file, "audio", selectedSlug);
      setForm((prev) => ({ ...prev, music_url: result.url }));
      notifySuccess(t("setup.uploadSuccess"));
    } catch (err) {
      notifyError(err instanceof Error ? err.message : t("setup.uploadFailed"));
    } finally {
      setUploadingMusic(false);
    }
  }

  function applyJsonToForm() {
    try {
      const parsed = parseConfigJson(advancedJson, t("setup.invalidJson"));
      setForm(normalizeConfig(parsed));
      notifySuccess(t("setup.jsonApplied"));
    } catch (err) {
      const text = err instanceof Error ? err.message : t("setup.invalidJson");
      notifyError(text);
    }
  }

  function refreshPreview() {
    setPreviewForm(form);
    setHasPendingPreviewChanges(false);
  }

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const currentIndex = SETUP_TABS.findIndex((tab) => tab.id === activeTab);
    let nextIndex = currentIndex;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") nextIndex = (currentIndex + 1) % SETUP_TABS.length;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") nextIndex = (currentIndex + SETUP_TABS.length - 1) % SETUP_TABS.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = SETUP_TABS.length - 1;
    else return;
    event.preventDefault();
    setActiveTab(SETUP_TABS[nextIndex].id);
    tabRefs.current[nextIndex]?.focus();
  }

  const localizedFields = [
    form.brand,
    form.couple_names,
    form.cover_badge,
    form.cover_title,
    form.cover_subtext,
    form.cover_cta,
    form.hero_title,
    form.hero_subtext,
    form.letter,
    form.footer_text,
    ...form.timeline.flatMap((item) => [item.title, item.description]),
    ...form.memory_cards.flatMap((item) => [item.title, item.summary, item.note]),
    ...form.map_points.flatMap((item) => [item.title, item.note]),
    ...form.annual_moments.flatMap((item) => [item.title, item.note]),
    ...form.gallery_photos.flatMap((item) => [item.title, item.caption]),
    ...form.gallery_videos.flatMap((item) => [item.title, item.description]),
  ];
  const idCoverage = localizedFields.filter((field) => field.id.trim()).length;
  const enCoverage = localizedFields.filter((field) => field.en.trim()).length;
  const sectionHasContent: Record<SetupTabId, boolean> = {
    basic: Boolean(form.brand.id.trim() || form.brand.en.trim() || form.couple_names.id.trim() || form.couple_names.en.trim() || form.wedding_date),
    story: [form.cover_badge, form.cover_title, form.cover_subtext, form.cover_cta, form.hero_title, form.hero_subtext, form.letter, form.footer_text].some((field) => field.id.trim() || field.en.trim()),
    timeline: form.timeline.some((item) => item.title.id.trim() || item.title.en.trim() || item.description.id.trim() || item.description.en.trim()),
    moments: form.annual_moments.some((item) => item.title.id.trim() || item.title.en.trim() || item.note.id.trim() || item.note.en.trim() || item.date),
    memories: form.memory_cards.some((item) => item.title.id.trim() || item.title.en.trim() || item.summary.id.trim() || item.summary.en.trim() || item.note.id.trim() || item.note.en.trim()),
    map: form.map_points.some((item) => item.title.id.trim() || item.title.en.trim() || item.note.id.trim() || item.note.en.trim() || item.lat || item.lng),
    gallery: form.gallery_photos.some((item) => item.title.id.trim() || item.title.en.trim() || item.caption.id.trim() || item.caption.en.trim() || item.image_url)
      || form.gallery_videos.some((item) => item.title.id.trim() || item.title.en.trim() || item.description.id.trim() || item.description.en.trim() || item.video_url),
  };
  const filledSections = Object.values(sectionHasContent).filter(Boolean).length;

  return (
    <section className="setup-page space-y-4">
      <SetupHeaderCard t={t} />
      <div className="setup-toolbar">
        <SetupAccessCard
          t={t}
          tenantSlug={tenantSlug}
          tenantOptions={tenantOptions}
          fetching={fetching}
          onTenantSlugChange={(value) => setTenantSlug(clampText(normalizeTenantSlugInput(value), setupFieldLimits.tenantSlug))}
          onLoadConfig={loadConfig}
        />
        <SetupLanguageCard t={t} editLanguage={editLanguage} onChangeLanguage={setEditLanguage} />
      </div>
      {message ? <p role="status" aria-live="polite" className="setup-status setup-status-success">{message}</p> : null}
      {error ? <p role="alert" aria-live="assertive" className="setup-status setup-status-error">{error}</p> : null}
      <div className="setup-workspace">
        <nav className="setup-tab-rail" role="tablist" aria-label={t("setup.readiness.tabs")}>
          {SETUP_TAB_GROUPS.map((group) => (
            <div className="setup-tab-group" key={group.id}>
              <h2 className="setup-tab-group-label">
                <span>{t(group.labelKey)}</span>
                <span className="setup-tab-group-count" aria-hidden="true">{String(group.tabs.length).padStart(2, "0")}</span>
              </h2>
              {group.tabs.map((tab) => {
                const tabIndex = SETUP_TABS.findIndex((item) => item.id === tab.id);
                return (
                  <button
                    key={tab.id}
                    ref={(element) => { tabRefs.current[tabIndex] = element; }}
                    id={`setup-tab-${tab.id}`}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === tab.id}
                    aria-controls="setup-active-panel"
                    tabIndex={activeTab === tab.id ? 0 : -1}
                    onClick={() => setActiveTab(tab.id)}
                    onKeyDown={handleTabKeyDown}
                    className={`setup-tab${activeTab === tab.id ? " is-active" : ""}`}
                  >
                    {t(tab.labelKey)}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <form id="setup-config-form" onSubmit={onSaveConfig} aria-busy={saving} className="setup-editor-form">
          <div id="setup-active-panel" role="tabpanel" aria-labelledby={`setup-tab-${activeTab}`} tabIndex={0} className="setup-active-panel">
            {activeTab === "basic" ? (
            <SetupBasicSection
              t={t}
              form={form}
              editLanguage={editLanguage}
              onLocalizedFieldChange={setLocalizedField}
              onWeddingDateChange={(value) => setForm((prev) => ({ ...prev, wedding_date: value }))}
              onMusicUrlChange={(value) => setForm((prev) => ({ ...prev, music_url: clampText(value, setupFieldLimits.musicUrl) }))}
              onUploadMusic={uploadMusic}
              uploadingMusic={uploadingMusic}
              onVoiceNoteUrlChange={(value) => setForm((prev) => ({ ...prev, voice_note_url: clampText(value, setupFieldLimits.voiceNoteUrl) }))}
              onUploadVoice={uploadVoice}
              uploadingVoice={uploadingVoice}
            />
            ) : null}
            {activeTab === "story" ? <SetupStorySection t={t} form={form} editLanguage={editLanguage} onLocalizedFieldChange={setLocalizedField} /> : null}
            {activeTab === "timeline" ? (
            <SetupTimelineSection
              t={t}
              editLanguage={editLanguage}
              timeline={form.timeline}
              onAddTimeline={addTimeline}
              onRemoveTimeline={removeTimeline}
              onTimelineFieldChange={setTimelineField}
            />
            ) : null}
            {activeTab === "memories" ? (
            <SetupMemoriesSection
              t={t}
              editLanguage={editLanguage}
              memoryCards={form.memory_cards}
              onAddMemory={addMemory}
              onRemoveMemory={removeMemory}
              onMemoryFieldChange={setMemoryField}
            />
            ) : null}
            {activeTab === "map" ? (
            <SetupMapSection
              t={t}
              editLanguage={editLanguage}
              mapPoints={form.map_points}
              onAddMapPoint={addMapPoint}
              onRemoveMapPoint={removeMapPoint}
              onMapPointLocalizedFieldChange={setMapPointLocalizedField}
              onMapPointCoordinateChange={setMapPointCoordinateField}
            />
            ) : null}
            {activeTab === "moments" ? (
            <SetupMomentsSection
              t={t}
              editLanguage={editLanguage}
              annualMoments={form.annual_moments}
              onAddMoment={addMoment}
              onRemoveMoment={removeMoment}
              onMomentFieldChange={setMomentField}
            />
            ) : null}
            {activeTab === "gallery" ? (
            <SetupGallerySection
              t={t}
              editLanguage={editLanguage}
              galleryPhotos={form.gallery_photos}
              galleryVideos={form.gallery_videos}
              uploadingPhotoIndex={uploadingPhotoIndex}
              uploadingVideoIndex={uploadingVideoIndex}
              uploadingPosterIndex={uploadingPosterIndex}
              onAddPhoto={addPhoto}
              onRemovePhoto={removePhoto}
              onPhotoLocalizedFieldChange={setGalleryPhotoLocalizedField}
              onPhotoFieldChange={setGalleryPhotoField}
              onUploadPhoto={uploadPhoto}
              onAddVideo={addVideo}
              onRemoveVideo={removeVideo}
              onVideoLocalizedFieldChange={setGalleryVideoLocalizedField}
              onVideoFieldChange={setGalleryVideoField}
              onUploadVideo={uploadVideo}
              onUploadPoster={uploadPoster}
            />
            ) : null}
          </div>
        </form>

        <aside className="setup-side-column">
          <section className="setup-readiness-panel" aria-label={t("setup.readiness.title")}>
            <div className="setup-readiness-heading">
              <h2 id="setup-readiness-desktop-title">{t("setup.readiness.title")}</h2>
              <span className="setup-readiness-count" aria-hidden="true">{filledSections}/{SETUP_TABS.length}</span>
            </div>
            <button
              type="button"
              aria-expanded={readinessExpanded}
              aria-controls="setup-readiness-details"
              title={t("setup.readiness.title")}
              onClick={() => setReadinessExpanded((expanded) => !expanded)}
              className="setup-readiness-toggle"
            >
              <span>{t("setup.readiness.title")}</span>
              <span className="setup-readiness-count">{filledSections}/{SETUP_TABS.length}</span>
            </button>
            <div id="setup-readiness-details" className={`setup-readiness-details${readinessExpanded ? " is-open" : ""}`}>
              <p className="setup-readiness-progress">{t("setup.readiness.progress", { count: filledSections, total: SETUP_TABS.length })}</p>
              <ul className="setup-readiness-list">
                {SETUP_TABS.map((tab) => (
                  <li key={tab.id}>
                    <span>{t(tab.labelKey)}</span>
                    <span className={sectionHasContent[tab.id] ? "setup-ready" : "setup-empty"}>
                      {t(sectionHasContent[tab.id] ? "setup.readiness.filled" : "setup.readiness.empty")}
                    </span>
                  </li>
                ))}
              </ul>
              <dl className="setup-language-coverage">
                <div><dt>{t("setup.readiness.idCoverage")}</dt><dd>{idCoverage}/{localizedFields.length}</dd></div>
                <div><dt>{t("setup.readiness.enCoverage")}</dt><dd>{enCoverage}/{localizedFields.length}</dd></div>
              </dl>
            </div>
            <div className="setup-readiness-actions">
              <button type="submit" form="setup-config-form" disabled={saving || fetching} className="setup-save-button">
                {saving ? t("setup.saving") : t("setup.saveAll")}
              </button>
              <button
                type="button"
                onClick={refreshPreview}
                disabled={!hasPendingPreviewChanges}
                aria-label={t("setup.preview.refresh")}
                title={t("setup.preview.refresh")}
                className="setup-refresh-button"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <path d="M20 7v5h-5M4 17v-5h5m10-1a7 7 0 0 0-12.6-3M5.6 13a7 7 0 0 0 12.6 3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span className="setup-refresh-label" aria-hidden="true">{t("setup.preview.refresh")}</span>
              </button>
            </div>
          </section>
          <div className="hidden xl:block">
            <SetupLivePreviewCard
              t={t}
              form={previewForm}
              tenantSlug={tenantSlug}
              previewLanguage={previewLanguage}
              onChangePreviewLanguage={setPreviewLanguage}
              hasPendingChanges={hasPendingPreviewChanges}
            />
          </div>
        </aside>
      </div>
      <SetupAdvancedJsonSection
        t={t}
        advancedJson={advancedJson}
        onAdvancedJsonChange={(value) => setAdvancedJson(clampText(value, setupFieldLimits.advancedJson))}
        onApplyJson={applyJsonToForm}
        onRefreshJson={() => setAdvancedJson(toPrettyJson(toPayload(form)))}
      />
    </section>
  );
}
