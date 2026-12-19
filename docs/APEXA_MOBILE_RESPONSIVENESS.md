# Apexa AI - Mobile Responsiveness

Version 1.0 - 19 December 2026 - Apexa AI Resume Analyzer (PS-08)

## Scope

Mobile-first audit of the whole application at the requested viewport tiers (320-374, 375-430, 431-767, 768-1023, 1024+). Every existing screen, feature and workflow is preserved; the changes are additive.

## Routes tested in the real browser

Measured in the running app (Chrome via the browser tool) with a logged-in session:

| Route | 320x568 | 375x812 | 768x1024 | 1440x900 |
|---|---|---|---|---|
| `/` (landing) | no overflow | no overflow | no overflow | no overflow |
| `/analyze` | no overflow | no overflow | - | - |
| `/analyses/[id]` (report) | - | no overflow (4 tables fit at 294px) | - | - |
| `/history` | no overflow | no overflow | - | - |
| `/builder` | no overflow | no overflow + Edit/Preview tabs | no overflow + tabs | no overflow, tabs hidden (side by side) |
| `/improve` | no overflow | no overflow | - | - |
| `/templates` | no overflow | no overflow | - | - |
| `/profile` | no overflow | no overflow | - | - |
| `/about` | no overflow | no overflow | - | - |
| `/contact` | no overflow | no overflow | - | - |
| `/login` | signed-in redirect verified | - | - | - |
| `/admin`, `/admin/users` | not testable with this account (not admin); tables already wrapped in `overflow-x-auto` per code inspection | | | |

Method: at each route `document.documentElement.scrollWidth` was compared to `innerWidth`, and any element crossing the right edge was listed. Result: zero offenders on every tested route and size.

## What was already responsive (verified, not assumed)

- App shell header: desktop nav hidden below `xl`, hamburger + animated mobile menu, active-route highlighting.
- Analysis form, history, templates, profile, about, contact: single-column grids on phones.
- Report: gauge, component cards and tables stack and fit at 375px.
- Admin: tables in `overflow-x-auto` containers; admin nav scrolls horizontally on mobile.
- Builder: the A4 preview is capped to 100% width under 720px; editor and preview stack.
- Reduced motion respected (`use-reduced-motion`); theme toggle on every shell.

## Improvements made

| Change | File | Why |
|---|---|---|
| Builder Edit/Preview segmented tabs below `lg` | `src/app/(app)/builder/page.tsx` | On phones the editor and preview were one very long stacked page; tabs let each workspace use the full screen. Both panes stay mounted, so live preview and every capability are preserved. Desktop keeps the side-by-side layout, tablet gets the same switch. |
| Footer link tap targets raised to >=24px height (`min-h-6 py-1`, wrapped gaps) | `src/components/layout/app-footer.tsx` | Links were 16px tall - below the WCAG 2.5.8 minimum target size. |
| Escape now closes the mobile navigation menu too | `src/components/layout/app-header.tsx` | Keyboard accessibility; previously only the profile dropdown responded to Escape. |

Known small targets that were deliberately left: links inside the A4 resume preview (they are the user's document content, not app controls) and the 13px colour input, which is a native browser control.

## Not done (honest list)

- No slide-out drawer redesign: the existing animated mobile menu under the header is accessible, closes on navigation and now on Escape; converting it to an overlay drawer would be a redesign of working navigation without a functional gap.
- No full screenshot matrix for every route x viewport x theme: overflow was measured programmatically on all routes, and screenshots were taken for the builder (375) and the report (375). Dark theme was not separately re-measured this pass.
- `/admin` could not be opened with the demo account (not an admin), so its mobile layout is assessed from code only.
- Device testing was emulated viewports in a desktop Chrome, not physical phones.

## Verification

- `pnpm typecheck` - clean
- `pnpm lint` - clean
- `pnpm test` - 22 files, 181/181 passed
- `pnpm build` - production build succeeds
