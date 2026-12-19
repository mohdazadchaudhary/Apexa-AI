# Apexa AI - Brand Design System

Version 1.0 · Source of truth for the website look · Derived from the Apexa AI logo identity.

## 1. Brand

**Name:** Apexa AI · **Descriptor:** AI Resume Analyser
**Tagline:** From claim to proof.

The logo is a peak shaped like the letter A drawn with a warm gradient stroke
(coral to orange to yellow), crossed by a violet-to-indigo arrow pointing up
and to the right. The arrow is the action: progress from a claim to evidence.
The wordmark "Apexa" is solid navy ink, with "AI RESUME ANALYSER" in letter-spaced
muted slate below.

## 2. Logo usage

| Asset | Use |
|---|---|
| Horizontal logo (mark + wordmark + descriptor) | Landing header, login panel, footer |
| Mark only | Compact app header, favicon, app icon |
| Wordmark on dark | Dark theme: wordmark switches to near-white; the mark keeps its gradient |

Rules: never recolour the mark, never place it on a busy photo, keep clear space
of at least half the mark's height on every side, minimum mark size 24px,
minimum horizontal logo width 160px.

## 3. Colour

### Brand palette (from the identity)
| Token | Hex | Where it comes from | Use |
|---|---|---|---|
| `brand-coral` | `#F9706B` | A-stroke, lower left | Decorative gradient stop only |
| `brand-orange` | `#F9A03F` | A-stroke, middle | Decorative gradient stop only |
| `brand-yellow` | `#F6D53C` | A-stroke, lower right | Decorative gradient stop only |
| `brand-violet` | `#8B5CF6` | Arrow tail | Decorative gradient stop only |
| `brand-indigo` | `#4F46E5` | Arrow head | **Primary action colour** |
| `ink-navy` | `#211E4B` | Wordmark | Headings / foreground |
| `slate-muted` | `#5B6286` | Descriptor | Secondary text |
| `cream` | `#FAF8F3` | Light background | Page background (light) |
| `deep-navy` | `#14112B` | Dark background | Page background (dark) |

The warm gradient is a **brand accent**: logo, hero highlights, decorative rules.
It is never used for body text or large surfaces. Interactive elements use indigo.

### Semantic tokens (implemented in `src/app/globals.css` as CSS variables)
| Token | Light | Dark |
|---|---|---|
| background | `#FAF8F3` | `#14112B` |
| foreground | `#1F1B3D` | `#ECEAF6` |
| card / surface | `#FFFFFF` | `#1D1940` |
| border / input | `#E7E2D8` | `#322C5C` |
| primary (action) | `#4F46E5` | `#818CF8` |
| primary-foreground | `#FFFFFF` | `#12102A` |
| secondary / muted | `#F3EFE8` | `#262148` |
| muted-foreground | `#5B6286` | `#A5A1C4` |
| accent (soft) | `#EEF0FF` | `#2B2560` |
| accent-foreground | `#4338CA` | `#C7C4F5` |
| ring | `#4F46E5` | `#818CF8` |
| success | `#059669` | `#6EE7B7` |
| warning | `#D97706` | `#FCD34D` |
| info | `#2563EB` | `#93C5FD` |
| destructive | `#DC2626` | `#F87171` |

Status is never colour alone: always pair it with an icon and a word.

## 4. Typography

- **Interface text:** IBM Plex Sans - 400 body, 500 labels, 600 headings, 700 page titles.
- **Numbers, scores, dates, code:** IBM Plex Mono.
- Scale: page title 24-30px, section title 16-18px, body 14px, caption 12px, hero 40-56px.
- Line height 1.5 for body, 1.15 for headings. Sentence case.

## 5. Spacing & layout

- 8px spacing scale (4, 8, 12, 16, 24, 32, 48, 64).
- Radius: 8px panels, 6px controls, full radius for pills.
- Max content width 1200px (`max-w-6xl`); reading width 720px.
- Section padding 48-96px vertical. 1px borders, flat surfaces, only soft shadows.

## 6. Components

- **Buttons:** 36px tall, 6px radius. Primary = indigo fill. Secondary = outline.
  Destructive = red outline. One primary per view.
- **Inputs:** 36px, visible label always, indigo focus ring.
- **Cards:** white surface, 1px warm border, 8px radius, no glow.
- **Badges/pills:** soft accent background, 12px mono text for counts.
- **Charts:** indigo primary series, warm gradient only for the brand highlight;
  always include a text data table.
- **Gradient rule:** the coral to orange to yellow stroke may appear in the logo,
  a hero underline, or a small accent bar - nowhere else.

## 7. Motion

Subtle and purposeful: 150-300ms ease-out for hover and state changes,
fade/slide for reveals. No endless decorative loops. Always respect
`prefers-reduced-motion`.

## 8. Accessibility

Contrast at least 4.5:1 for text, visible focus rings on everything interactive,
keyboard reachable controls, dialogs with `aria-modal`, no colour-only status,
and alt text for meaningful images.

## 9. Voice

Short, honest, operational copy. Say what a score measures and what it does not.
No invented statistics, ratings or testimonials.
