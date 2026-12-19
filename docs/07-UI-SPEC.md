# 07 UI Spec

Responsive from 360 px. Tailwind + shadcn/ui. Recharts for charts. Colour is never the only signal (use icons and labels).

Visual direction: dark by default, with a near-black canvas, charcoal panels, fine neutral borders, white editorial display type on the landing page, and one restrained blue action accent. The landing hero may use a subtle warm spotlight and sparse static stars. Keep the workspace compact and utilitarian; the theme toggle preserves a complete light mode. Avoid fabricated brand logos, customer quotes, usage counts, or pricing claims.

## Pages

| Route          | Content                                                                           |
| -------------- | --------------------------------------------------------------------------------- |
| /login         | Email / Google sign-in                                                            |
| /analyze       | Analysis form                                                                     |
| /analyses/[id] | Progress view, then report                                                        |
| /history       | Past analyses (role, score, date, delete)                                         |
| /builder       | Structured candidate resume editor, live ATS-safe preview, and JD match inspector |

## /analyze form (grouped sections)

1. **Resume and role:** file drop zone (PDF/DOCX, 5 MB), role dropdown (from /api/roles).
2. **Platforms (optional):** GitHub username, LinkedIn pasted text (textarea), other links.
3. **My minimum requirements (optional):**
   - Minimum salary (number, LPA)
   - Locations (multi-select chips) + "Remote is fine" toggle
   - Working hours (Fixed / Flexible / Shift OK)
   - Workload (Relaxed / Balanced / Intense OK)
   - Each with a "Must-have" toggle
4. Privacy notice and Analyze button.

## Progress view

Stepper: Reading resume, Understanding it, Checking platforms, Scoring, Finding best roles, Writing suggestions. Poll every 2 s. Show errors with a retry button.

## Report layout (top to bottom)

| Block             | Component                                                               | Data                                  |
| ----------------- | ----------------------------------------------------------------------- | ------------------------------------- |
| Header            | Role title, score gauge (radial), one-line summary                      | profileFit                            |
| Skill match       | Matched / missing chips (must vs good)                                  | matchedSkills, missing*               |
| Charts row        | Radar (skill categories), Donut (component contribution)                | skillCategories, components x weights |
| Keywords          | Bar: matched vs missing + chip list                                     | keywords                              |
| Platform evidence | GitHub stats + language pie                                             | platform                              |
| Suggestions       | Bullet list, rewritten bullets (original vs improved), skill gaps       | suggestions                           |
| Top 3 roles       | Horizontal bars with % + preference table (meets / close / fails icons) | topRoles                              |
| Actions           | Export PDF, New analysis                                                |                                       |

## States

Empty (no analyses), loading skeletons, failed (message + retry), fallback notice ("Basic parsing was used"), excluded roles note.

## Accessibility

Labels on all inputs, focus rings, chart data also available as a table, alt text on icons.

## Motion

Use the typed timing and spring values in `src/lib/motion/` for interaction and route transitions. Keep movement short and tied to meaningful state changes; use opacity and transforms for overlays and entrances. Cards only lift on fine pointer hover. Avoid continuous decorative movement and broad `transition: all` rules. The global Motion provider and CSS `prefers-reduced-motion` rules must honor the user setting; keyboard access and immediate actions must never depend on animation completion. Validate the main navigation, dialogs, JD inspector, profile theme control, resume improver tabs, and analysis progress on desktop and narrow mobile widths.

## /builder resume workspace

Use a compact split pane with controlled Contact, Summary, Experience, Projects, Education, Skills, and Certifications fields. Section order is changed with labeled up/down controls. Resume content is saved locally in the browser and is not written to the analysis database. The preview uses selectable single-column text with standard headings; A4/Letter print size is selected before browser PDF export. The JD inspector shows deterministic recognized-keyword coverage, matched keywords, missing hard skills, and section/format checks. Bullet suggestions are shown for review before applying and must not add unsupported metrics or skills.

The template selector uses the catalog in `src/config/resume-templates.json`; its selected layout and accent color drive both the builder preview and print output. Published library templates may add layouts using the supported layout identifiers and validated accent colors. If the library is unavailable, the built-in catalog remains usable. Example resumes used as visual references supply layout cues only; their resume content is not included in the product.
