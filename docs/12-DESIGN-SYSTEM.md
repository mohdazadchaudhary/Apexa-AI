# Apexa AI - Design System & Screen Prompts

Fifteen screens, one prompt each, with a shared design system.

## How to use
1. Create one Web project in Stitch.
2. Add the design system below as the project's DESIGN.md, or paste it as your first message.
3. Run one screen prompt at a time, in order. Screen 3 sets the header that the other signed-in screens reuse.
4. After a screen looks right, run the dark mode and mobile prompts at the end.
5. Replace anything in [square brackets] with your real content.

## Design system (DESIGN.md)

Product: Apexa AI, tagline "From Claim to Proof, From Resume to Job". A career tool where students check a resume against a target role and see evidence-based gaps.

Look: a real, working productivity website. Calm, precise, dense but readable. Default to a near-black canvas with restrained warm ambient light, crisp 1px borders, 8px radius on panels, and 6px on controls. Use editorial display type on the landing page and compact operational typography in the workspace. No purple gradients, glassmorphism, neon, stock illustrations, emoji or heavy shadows.

Light colors: page #FAFAFA, surface #FFFFFF, border #E4E4E7, text #18181B, muted #71717A, accent slate blue #1D4ED8, text on accent #FFFFFF.
Dark colors (default): page #0F1115, surface #16181D, border #27272A, text #F4F4F5, muted #A1A1AA, accent #60A5FA, text on accent #0F172A. The theme toggle keeps the light palette available.
Status: success green, warning amber, error red, always with an icon and a word.

Type: IBM Plex Sans for interface text, IBM Plex Mono for scores, counts and dates. Body 14px, page title 24px, section title 16px. Sentence case everywhere.

Logo: a peak shaped like the letter A, whose crossbar is a slate-blue check mark, followed by the wordmark "Apexa AI". Use the same logo on every screen.

Controls: 36px high. One primary button per view, filled slate blue. Secondary buttons outlined. Every field has a visible label. Visible focus ring.

App header (signed-in screens): logo left; links Analyze, Improve, Builder, Templates, History; theme toggle and user menu right. Active link has a slate-blue underline. Slim footer with About and Contact.

Content: plain short copy. No lorem ipsum. No invented ratings, user counts or testimonials. Sample user data is clearly fictional.

## Public screens

### 1. Landing (/)
Design the Apexa AI landing page using the design system. Simple top bar with logo, theme toggle and "Sign in"; no app header.
Hero, two columns: left has headline "Prove what your resume claims", one sentence of explanation, primary button "Analyze my resume", secondary "Build a resume". Right shows a realistic preview of a report: score 72/100, three matched skills, two missing skills, marked "Sample".
Below: six features in a two-column list with thin dividers (role match, skill gaps, ATS keywords, GitHub evidence, rewrite suggestions, top 3 roles). Then three numbered steps: upload, analyze, improve. Then a plain line about what data is used. Footer.

### 2. Login (/login)
Design the login screen. Centered 420px panel on a flat page background, logo above. Tabs for "Sign in" and "Create account". Email and password fields with icons, show password toggle, primary button, divider, "Continue with Google" button, link back to home.
Also show variants: error banner for wrong password, info banner "Check your email to confirm" with "Resend confirmation email".

### 3. Analyze (/analyze)
Design the Analyze screen with the app header. Title "Analyze your resume". A 720px form in four titled sections:
1. Resume and role: drag and drop zone (PDF or DOCX, max 5 MB) and target role dropdown.
2. Platforms: GitHub username and a textarea for LinkedIn text.
3. Minimum requirements: minimum salary, preferred cities with "Remote is fine", working hours, workload. Each has a "Must have" switch.
4. Privacy note with shield icon, then primary button "Analyze resume".
Also show: wrong file type error, file too large error, missing role error, submitting state.

### 4. Progress and report (/analyses/[id])
Design two states of the analysis screen with the app header.
State A, running: title, progress bar, list of 6 stages marked done, active or pending [stage names from your pipeline].
State B, completed report, 960px: score gauge with short summary and "Download PDF" and "New analysis" buttons. Three columns of skill chips: matched, missing must-have, missing good-to-have. Radar chart of skill categories and donut of score components. Bar chart of matched vs missing keywords. GitHub evidence panel. "How to improve" with quick wins, original bullet beside improved bullet, sections to add, skills to learn. Top 3 roles as horizontal bars with a table showing which requirements meet, are close or fail. Each chart has a "View data" toggle.
Also show: failed state with "Try again", and a notice "Basic parsing was used".

### 5. Improve (/improve)
Design the Improve screen with the app header, two columns. Left panel: resume source tabs (Upload, Paste text, Past analysis), target role, optional context, button "Run audit". Right panel results: overall assessment, audit table (area, status badge, finding), suggestions, missing skills, questions for the user, original vs improved comparisons with a reason, and an improved resume preview.
Also show: empty state, running state, and "AI service unavailable, try again" error.

### 6. Builder (/builder)
Design the Resume builder screen with the app header. Title "Resume builder", save status, buttons "Job match" and "Print / Save PDF". Template selector: Modern, Minimal, Creative, Technical.
Two equal panes. Left editor with collapsible sections: Contact, Summary, Experience, Projects, Education, Skills, Certifications; add and remove entries, up and down reorder buttons, "Refine for job" beside each experience bullet. Right: sticky white single-column resume sheet with A4 / US Letter switch and page-break guides, no icons or tables inside it.
Show one bullet with an AI suggestion: original, suggestion, short reason, Apply and Reject.
Then run this as a second prompt on the same screen:
Add a right-side "Job match" drawer: job description textarea with character count, overall match percentage with the note "Keyword coverage, not a hiring prediction", matched keyword chips, missing hard-skill chips, and section checks. Also show its empty state.

### 7. Templates (/templates)
Design the Templates screen with the app header. Render the six built-in templates from `src/config/resume-templates.json` as cards with name, category badge, description and "Use this template". Published library templates may appear in the same grid, with their version when available. End with a slim banner linking to Analyze. Keep the resume sheets single-column and selectable; do not reuse personal or example resume content in template previews.

### 8. History (/history)
Design the History screen with the app header. Table of past analyses: role, score, status pill, date, Open and Delete. Include a delete confirmation dialog. Also show loading skeleton, error with "Retry", and empty state with "Analyze my first resume".

### 9. Profile (/profile)
Design the Profile screen with the app header. Account panel with avatar initial, editable full name, email, verified badge, member since. Settings rows including theme choice. Recent analyses list with links to Analyze and Builder.

### 10. About (/about)
Design the About screen with the app header. Short mission statement, what "claim to proof" means shown as a resume claim next to its evidence, a plain feature list, how it works, and a button "Analyze my resume". No team photos or statistics.

### 11. Contact (/contact)
Design the Contact screen with the app header. Two columns: contact details [email, phone, location, social links] and a form with name, email, subject, message and "Send message". Show success and error states.

## Admin screens

### 12. Admin overview (/admin)
Design the admin overview. Separate shell: top bar "Apexa Admin" with "Back to app", left sidebar Overview, Users, Templates, Settings. Four stat panels (users, analyses, improvements, templates), recent AI usage list and recent activity list. Use clearly fictional sample numbers.

### 13. Admin users (/admin/users)
Using the admin shell, design Users: search, table with email, joined, last sign-in, "Unconfirmed" flag, role dropdown (user, admin) and delete with a confirmation dialog.

### 14. Admin templates (/admin/templates)
Using the admin shell, design Templates: Resume / Cover tabs, create form (name, category, description, template data as JSON in a monospace box), and a table with name, description, category, version, updated, published or draft toggle, delete.

### 15. Admin settings (/admin/settings)
Using the admin shell, design Settings: table of key, value and updated date, a row to add or update a key and value, and a short note on admin access.

## Follow-up prompts

**Dark mode**: Create a dark mode version of this screen using the dark colors in the design system. Keep layout and content identical. Keep the resume sheet and template thumbnails white.

**Mobile**: Create a 360px mobile version of this screen. Stack columns, collapse the header into a menu, make drawers full width, and turn wide tables into stacked rows.

**Consistency** (select several screens first): Make the header, logo, buttons, spacing and footer identical across the selected screens.
