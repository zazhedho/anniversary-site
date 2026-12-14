---
name: Anniversary Mixtape
description: A personal anniversary gift built as one cassette and its J-card, with a label-maker-strip app shell for the author.
colors:
  ultramarine: "#2036c8"
  ultramarine-deep: "#172baf"
  coral: "#f14f40"
  tape-black: "#17191f"
  oxide-brown: "#8b4b35"
  label-white: "#f3f7fc"
  label-muted: "#d9e2ff"
  smoke: "#333b4a"
  control-border: "#74839a"
  success: "#176b45"
  warning: "#8a4b08"
  error: "#b42318"
typography:
  display:
    fontFamily: "Bebas Neue, sans-serif"
    fontSize: "2.5rem"
    fontWeight: 400
    lineHeight: 0.95
  hand:
    fontFamily: "Caveat, cursive"
    fontWeight: 600
  label:
    fontFamily: "Roboto Condensed, Arial Narrow, sans-serif"
    fontSize: "0.7rem"
    fontWeight: 700
    letterSpacing: "0.11em"
    lineHeight: 1.2
  body:
    fontFamily: "Source Sans 3, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
rounded:
  strip: "0.12rem"
  control: "0.25rem"
  card: "0.45rem"
  shell: "0.9rem"
components:
  play-key:
    backgroundColor: "{colors.coral}"
    textColor: "{colors.tape-black}"
    rounded: "0.45rem"
    height: "4.5rem"
  tape-label:
    backgroundColor: "{colors.tape-black}"
    textColor: "{colors.label-white}"
    rounded: "{rounded.strip}"
    padding: "0.2rem 0.55rem"
  tape-counter:
    backgroundColor: "#11141d"
    textColor: "{colors.label-white}"
    rounded: "0.22rem"
  tape-button-primary:
    backgroundColor: "{colors.coral}"
    textColor: "{colors.tape-black}"
    rounded: "0.28rem"
    padding: "0.55rem 1rem"
  app-nav-link-active:
    backgroundColor: "{colors.coral}"
    textColor: "{colors.tape-black}"
    rounded: "{rounded.control}"
  setup-tab:
    backgroundColor: "#ffffff"
    textColor: "{colors.tape-black}"
    rounded: "{rounded.control}"
    height: "2.75rem"
  setup-tab-active:
    backgroundColor: "{colors.ultramarine}"
    textColor: "{colors.label-white}"
  setup-save-button:
    backgroundColor: "{colors.coral}"
    textColor: "{colors.tape-black}"
    rounded: "{rounded.control}"
    height: "2.75rem"
  auth-card:
    backgroundColor: "#ffffff"
    textColor: "{colors.tape-black}"
    rounded: "0.55rem"
---

# Design System: Anniversary Mixtape

## Overview

**Creative North Star: "The Mixtape and Its J-Card"**

The public journey is one cassette and its J-card: ultramarine print ground, a smoked-plastic shell with screws and a reel window, a physical PLAY key, a tape counter showing real elapsed time, and a tracklist of the journey's chapters. Pressing PLAY is both the start of the journey and the user gesture audio needs. The app (setup, auth, admin) is a working tool first: the same world appears only as type, palette, density and one signature move, the label-maker strip. Controls stay standard web controls.

The shipped build keeps cassette chrome off forms. Labels, counts and group headings are printed strips (white or black, condensed caps); handwriting (Caveat) appears only on tender lines such as the cassette title, empty states and notes.

**Key Characteristics:**
- Committed ultramarine ground in the public world; label-white work surface in the app.
- Coral is the single interaction and love colour; success, warning and error have their own hues.
- Label-maker strips (condensed caps on a flat rectangle) name every part.
- Synthetic placeholders are always labelled; no fabricated media.
- Authored CSS and inline SVG only; no raster assets.

## Colors

A drenched print palette: ultramarine and tape black carry structure, coral carries action, cool label white carries paper and text.

### Primary
- **Ultramarine** (#2036c8): public-world ground, app rail, active setup tab, browser theme color.
- **Deep Ultramarine** (#172baf): gradient floor of the public ground, app top bar, mobile menu, scrollbar track.

### Secondary
- **Vermilion Coral** (#f14f40): PLAY key, primary buttons, active rail link, save/refresh, focus outline, selection, scrollbar thumb, checkbox accent. Text on coral is tape black.

### Tertiary
- **Oxide Brown** (#8b4b35): reel and tape accents in the cassette art (declared as `--oxide-brown` and Tailwind `oxide`).

### Neutral
- **Tape Black** (#17191f): label strips, counter housing, body text on light surfaces.
- **Label White** (#f3f7fc): text on ultramarine, app work surface, paper in SVG art. Never cream.
- **Label Muted** (#d9e2ff): secondary text on ultramarine and black.
- **Smoke** (#333b4a): Tailwind `smoke` token for dark neutral text and fills.
- **Control Border** (#74839a): border of every enabled input, select, textarea, checkbox and radio (set globally in `index.css`).
- **Success** (#176b45), **Warning** (#8a4b08), **Error** (#b42318): state colours for readiness, status banners and password rules. Never coral.

### Named Rules
**The One Action Colour Rule.** Coral marks the one primary action or the active place; state meaning is carried by success/warning/error, not coral.
**The Label White Rule.** Paper is cool label white (#f3f7fc). Cream and parchment are out.

## Typography

**Display Font:** Bebas Neue (sans-serif fallback)
**Hand Font:** Caveat 600 (cursive fallback)
**Label Font:** Roboto Condensed 700 (Arial Narrow fallback)
**Body Font:** Source Sans 3 400/500/600/700

All four load from Google Fonts in `frontend/index.html` (`display=swap`); the fallbacks are generic stacks, so rendering before load or offline falls back to system sans/cursive.

**Character:** printed condensed caps for names, felt-tip handwriting for feeling, narrow labels for machinery, a plain readable sans for forms and copy.

### Hierarchy
- **Display** (Bebas Neue 400, 2.5rem page strips, 1.25rem track names, 0.95-1 line height): page titles, tracklist names, J-card headings, rail brand (2rem), auth title (2.8rem).
- **Hand** (Caveat 600): cassette title and note, game and memory lines, empty states.
- **Label** (Roboto Condensed 700, 0.54-0.82rem, 0.08-0.16em tracking, uppercase): label strips, group headings, counter units and digits, play-key text (1.4rem).
- **Body** (Source Sans 3, 1rem, 0.84-0.95rem in dense panels): forms, tables, copy, buttons.

### Named Rules
**The Four Roles Rule.** Each family has one job; do not set body copy in Bebas or forms in Caveat.

## Layout

Public world: one `public-page-frame` (max 84rem) on the ultramarine ground. Phone portrait stacks cassette then tracklist (cassette width `min(86vw, 30rem)`); from 1024px the cover is a two-column grid (cassette 28-30rem, tracklist 19-27rem). J-card sections use 640px and 1024px breakpoints for counters, moments, video and map grids.

App shell: 14rem rail (15rem from 1280px) beside a label-white main column with a sticky deep-ultramarine top bar and a work area up to 94rem. Below 1024px the rail is hidden and a menu toggle opens a mobile menu; padding drops to 1rem. Setup at 1024px+ is three columns: tab rail (8.5-9rem), editor, sticky readiness column (17-22rem). Below that, tabs scroll horizontally and the readiness panel is a fixed bottom bar. The preview panel stays hidden below xl by product decision. Spacing is rem-based with ad hoc steps (0.25-2rem); there is no named spacing scale.

## Elevation & Depth

Hybrid. The public cassette is material and lit: shell gradient with a soft drop shadow (`0 24px 44px rgb(4 10 49 / 0.28)`) plus inset highlights, an inset-shadowed reel window, and a pressable PLAY key. The app is flat and bordered: 1px borders on white or label-white, with a single upward shadow only on the fixed mobile readiness bar (`0 -8px 24px rgb(23 25 31 / 0.12)`) and the auth dialog.

### Named Rules
**The Soft Shadow Rule.** Shadows are blurred and ambient. Hard offset shadows are not part of this system; the PLAY keycap gets its depth from stacked blurred shadows plus an inset top highlight.

## Shapes

Small, near-square radii like printed stickers and keycaps: strips 0.12-0.18rem, controls 0.25-0.3rem, cards 0.45-0.55rem, cassette shell 0.9rem, scrollbar thumb pill. Strips are flat rectangles with a hairline border, never pills. Screws and reels are circles drawn in CSS/SVG.

## Components

### Cassette cover
Shell (`.cassette-shell`): smoked dark gradient, 1px #77808b border, inner hairline frame, four corner screws. Contains a black brand label strip, a handwritten title sticker, a reel window with spinning SVG hubs, the tape counter, and the PLAY key. Reused as showcase and game cassettes.

### Tape counter
Dark housing with a small label-strip title and four tabular-number cells (days, hours, minutes, seconds), Roboto Condensed digits over muted unit captions. Driven by the configured anniversary date.

### Play key
Full-width coral key, 4.5rem tall, tape-black label with 0.28em tracking. Hover lifts 1px, active presses down 3px, focus shows a label-white outline over a deep-ultramarine ring. It is the only primary action on the cover.

### Tracklist (J-card)
Heading in display type, then Side A / Side B groups: a muted label heading with a hairline rule, rows of number / Bebas track name / mark, separated by 1px translucent rules. Visited tracks show a slightly rotated mark from per-tenant session history; a finished list shows a played-through line.

### Label strips
`.tape-label`: tape-black rectangle, label-white Roboto Condensed caps, hairline border. In the app the rail group headings are inverted (label-white strip, tape-black text) with a tape-black count chip, and page titles are a bordered label-white Bebas strip.

### Buttons
Public `tape-button`: label-white, 0.28rem radius, soft shadow, 1px hover lift; `-primary` is coral with tape-black text; `-quiet` is transparent with a translucent label-white border. Disabled drops to 0.55 opacity. App buttons are plain bordered controls (2.75rem min height); Save and Refresh Preview are coral, Load is white with an ultramarine border.

### Synthetic media placeholder
Dark panel (#20242c) with inline-SVG artwork in the palette (photo, video; voice has none), a `tape-label` reading the synthetic-artwork notice, a handwritten title and a muted description. Used wherever sample media is empty so nothing looks like real media.

### Photo develop effect
Real photos in a tape-black frame animate `print-develop` over 1.15s: clip-path wipes down while blur, contrast, sepia and brightness resolve (one continuous reveal, not a fade carousel). Reduced motion shows the end state.

### App shell and navigation
Ultramarine rail with Bebas brand, label-strip group headings and 2.75rem links (hover: 13% label-white wash; active: coral with tape-black text). Deep-ultramarine sticky top bar holds tenant picker and account actions; on small screens a menu toggle opens the same groups in a mobile menu.

### Setup tabs and readiness panel
Tabs are 2.75rem bordered controls (active: ultramarine fill, label-white text), grouped Side A / Side B under label strips at desktop and a horizontal scroller on phone. The readiness panel lists ready (success) and missing (warning) items, shows id/en coverage with tabular digits and carries Save and Refresh Preview. It is a sticky side column at 1024px+, a fixed bottom bar with an expandable details drawer and an icon-only refresh below.

### Toasts
`.notification-stack`: fixed bottom-right (360px max) on desktop; below 1024px centred and lifted above the bottom readiness bar (`4.5rem` plus safe-area inset). Items are rounded bordered toasts coloured by type.

### Auth card
White card (0.55rem radius, #cbd6e8 border) on a label-white page; on form pages the page ground is ultramarine and the title becomes a tape-black strip in label-white caps. The brand is Bebas in deep ultramarine, the title a bordered Bebas strip.

## Motion

Reel spin 7s linear infinite; stage changes wipe with clip-path (430ms, `cubic-bezier(0.16, 1, 0.3, 1)`, directional next/prev); letter sections reveal via clip-path on scroll (760ms, same curve); notes rise (480ms), hearts lift (900ms). Hover/press transitions are 120-160ms ease. Under `prefers-reduced-motion: reduce` all animation and transition durations collapse to 0.01ms, smooth scrolling is disabled, `.photo-develop` shows its end state, and `ScrollReveal` shows content immediately.

## Do's and Don'ts

### Do:
- **Do** use coral only for the primary action or active location, with tape-black text on it.
- **Do** name parts with label-maker strips and show counts as tabular digits.
- **Do** keep app forms on standard controls with the #74839a control border and a 3px coral focus outline.
- **Do** label every placeholder as synthetic and keep all copy in both locales.
- **Do** collapse motion to its end state for reduced-motion users.

### Don't:
- **Don't** put kickers or eyebrows above headings, nest cards, use gradient text, use one-sided accent bars, use hard offset shadows, or use emoji or glyph icons.
- **Don't** use cream or parchment paper, or serif display faces.
- **Don't** dress app forms as cassette hardware; the world lends type, palette and strips only.

### Not canonized (defects the build carries)
- Toasts use stock Tailwind `rounded-xl` and `shadow-lg` outside the world's radii and soft-shadow vocabulary.
- Tailwind defines a `drift` animation that no component uses.
