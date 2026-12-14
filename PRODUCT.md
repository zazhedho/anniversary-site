# Product

<!-- impeccable:product-schema 1 -->

> Inferred from the repository (README, `data/anniversary.json`, routes) because the owner asked to start without an interview. Every fact below is marked **[confirmed in repo]** or **[assumed]**. Correct the assumed ones.

## Platform

web

## Users

- **Recipient** [confirmed in repo]: one specific person (the partner) opening a private link `/{slug}` on a phone, most likely in a quiet moment, to receive a personal anniversary surprise. Single visit, emotionally loaded, no tutorial wanted. [assumed: mobile-first, often on a phone in the evening]
- **Author** [confirmed in repo]: a non-technical person who fills the setup form (`/app/setup/anniversary`) to build that surprise. Multi-tenant: several couples can each own a slug.
- **Admin** [confirmed in repo, optional]: operates Users, Roles, Menus, Tenants behind RBAC.

## Product Purpose

A personal anniversary web gift: a guided journey (cover, yes/no mini game, surprise envelope, voice note, memory unlock, photos, videos, memory map, yearly moments, countdown) plus a CMS-like setup flow so anyone can make their own. Success: the recipient feels seen and finishes the whole journey; the author finishes setup without help. [assumed]

## Positioning

It is made *for one person*, with their own photos, voice, places and dates, not a template greeting card. A neighbouring card or slideshow product cannot truthfully claim the real coordinates, the real voice note, the real elapsed-time counter.

## Operating Context

- Content is bilingual `id` / `en` per field (`LocaleContext`, ~1,300 lines of copy). Any UI copy added must exist in both.
- Media: photos, video, poster, audio, uploaded to MinIO/R2. Autoplay music is part of the experience.
- Setup has a manual live preview in a phone frame / desktop frame.
- Content stored as JSON file or PostgreSQL; backend Go + Gin, frontend React 19 + TypeScript + Tailwind 3 + Vite.

## Capabilities and Constraints

- Frontend only consumes backend APIs; **do not change API contracts, routes, auth, RBAC or data shapes** in a UI revamp.
- Routes to preserve: `/{slug}`, `/{slug}/game`, `/{slug}/showcase`, `/app/login`, `/app/register`, `/app/setup/anniversary`, `/app/setup/anniversary/preview`, admin pages.
- Preview panel is hidden below `xl` on purpose (avoids mobile horizontal scroll).
- Existing dependencies are minimal (react, react-router-dom, tailwind). Prefer no new runtime dependencies.

## Brand Commitments

- Romantic, personal, warm in intent. Voice is first person and tender (Indonesian primary). [confirmed in repo copy]
- The current visual look (parchment + Cormorant + clay/rosewood) is **not** a binding commitment [assumed]: the owner asked for a UI/UX revamp.

## Evidence on Hand

- Real sample content in `data/anniversary.json` (cover, hero, letter, timeline, memory cards, map points with real coordinates, annual moments). Gallery photos/videos and voice note are empty in the sample: do not fabricate real-looking media; label any placeholder as synthetic.

## Product Principles

1. The recipient's feeling outranks the interface: the UI recedes, the gift leads.
2. One gesture per moment; never a dashboard-like wall in the public journey.
3. The author must succeed unaided: setup is plain-language, previewable, and forgiving.
4. Everything the author writes appears in both languages without layout breakage.
5. Respect the real person: nothing invented about the couple, no fake testimonials, no fake media.

## Accessibility & Inclusion

Keep keyboard and screen-reader access to every journey step; respect `prefers-reduced-motion` (audio and motion are never required to proceed); WCAG AA contrast on all text. [assumed standard]
