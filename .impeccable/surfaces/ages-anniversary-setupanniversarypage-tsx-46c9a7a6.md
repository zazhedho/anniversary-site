---
version: 1
slug: "ages-anniversary-setupanniversarypage-tsx-46c9a7a6"
primary_target: "frontend/src/pages/anniversary/SetupAnniversaryPage.tsx"
related_targets: ["frontend/src/components/common/AppLayout.tsx","frontend/src/pages/auth/LoginPage.tsx","frontend/src/pages/dashboard/DashboardPage.tsx","frontend/src/pages/users/UserListPage.tsx"]
---

# App surfaces: setup editor, auth, admin (Operate)

Scope: `/app/login`, `/app/register`, `/app/forgot-password`, `/app/reset-password`, `/app/unauthorized`, `/app/dashboard`, `/app/setup/anniversary` (+ `/preview`), `/app/profile`, and the admin modules (users, roles, menus, tenants) with `AppLayout`. Visitor mode: Operate. Phase 2 of the UI/UX revamp; inherits the world established by the public experience (phase 1).

Audience: the Author (non-technical, fills a personal gift) is the hero user; Admin is secondary. Frequent task: write content in two languages, check it in the preview, save.
Constraints: no API/route/permission/RBAC/data-shape changes; no new runtime dependencies; all copy id + en; preview panel stays hidden below `xl` (mobile horizontal scroll); keyboard + screen-reader complete; WCAG AA; standard web controls only (the world lends type, palette, density and one signature move, never layout or control costumes).
Build path: code-led (Operate is always code-led). Roll dealt structures 7, 3, 4 of my list; owner asked for no decision rounds, so the leading structure is built and a re-roll stays on offer.

## Direction contract

THESIS: The setup is a studio where you record a tape for someone; the app is a working tool first and the cassette world appears only as type, palette, density and one signature move, never as skeuomorphic chrome on forms. It refuses the category default of a grey admin template with one accent colour.

OWN-WORLD: Committed ultramarine shell (rail and top bar) with a label-white work surface so long forms stay legible; coral is the love/primary-action colour, with separate, distinct state colours for success, warning and error (not coral). Condensed printed caps for page titles and rail groups, a quiet readable body face for forms and tables, felt-tip handwriting only for tender empty states. Label-maker strips are the signature move: group names in the rail read as embossed strips, counts as tape-counter digits.

STORY: The Author understands in seconds where each part of the gift lives (tracks grouped Side A / Side B), sees how complete it is, edits in either language without losing place, previews on demand, and saves with confidence; the Admin finds lists, filters and actions exactly where a standard admin puts them.

FIRST VIEWPORT: Setup at desktop: ultramarine left rail with Side A / Side B grouped sections as label-strip group headings, a label-white work area with a tab per content type (Basics, Story, Timeline, Moments, Memories, Map, Gallery) over the active form, and a persistent readiness panel (what is filled, what is missing, language coverage id/en, Save and Refresh Preview as the only primary actions). Phone: rail becomes a top menu, tabs scroll horizontally, readiness collapses into a sticky bottom bar; no horizontal page scroll.

FORM: Surface-scope structure, dealt index 7 of my list (tabbed content editor with a persistent readiness panel), seed: seed:f3e22c732bab6633. Challengers (split-flap, zoo map, timetable, boarding pass, Crouwel grid, streaming wall) were not adopted: none may change the committed identity.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
