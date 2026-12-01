---
name: LÔ CỒ LÚP
description: A contemporary editorial atlas for Vietnamese local culture and regional stories.
colors:
  heritage-red: "#6f1926"
  atlas-blue: "#2a4177"
  dawn-sky: "#c2ecfd"
  story-yellow: "#fff8c4"
  paper: "#fdfcf8"
  warm-ivory: "#f8f6f0"
  loader-charcoal: "#28282b"
  charcoal: "#252525"
  muted-ink: "#5c5a55"
typography:
  display:
    fontFamily: "DFVN GLD Display Black, sans-serif"
    fontSize: "clamp(3.5rem, 8vw, 8rem)"
    fontWeight: 900
    lineHeight: 0.88
    letterSpacing: "-0.035em"
  body:
    fontFamily: "Segoe UI, Be Vietnam Pro, Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.7
  label:
    fontFamily: "Segoe UI, Be Vietnam Pro, Arial, sans-serif"
    fontSize: "0.72rem"
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: "0.08em"
rounded:
  control: "999px"
  card: "14px"
  image: "14px"
spacing:
  xs: "8px"
  sm: "16px"
  md: "24px"
  lg: "48px"
  section: "clamp(5rem, 10vw, 10rem)"
components:
  button-primary:
    backgroundColor: "{colors.heritage-red}"
    textColor: "#ffffff"
    rounded: "{rounded.control}"
    padding: "14px 20px"
    height: "46px"
  story-card:
    backgroundColor: "{colors.atlas-blue}"
    textColor: "#ffffff"
    rounded: "{rounded.card}"
    padding: "22px"
---

# Design System: LÔ CỒ LÚP

## Overview

**Creative North Star: "The Living Regional Atlas"**

LÔ CỒ LÚP feels like a contemporary cultural journal that has been annotated by hand. Editorial scale, strong field colors, documentary imagery, and imperfect crayon artifacts turn regional discovery into a narrative experience rather than a directory.

The system is playful without becoming juvenile: typography is monumental, compositions are asymmetric, and motion reveals relationships between place, craft, and memory. Cultural material must remain specific, respectful, and human.

**Key Characteristics:**

- Monumental Vietnamese display typography paired with quiet, readable body copy.
- Four brand colors used as large editorial fields, supported only by paper and charcoal neutrals.
- Documentary photography mixed with textured, handcrafted illustration.
- Circular atlas geometry and scroll-led sequencing as the signature interaction.

## Colors

The palette behaves like printed travel ephemera: saturated heritage fields set against warm paper, with sky blue reserved for openness and transition.

### Primary

- **Heritage Red:** Primary action, cultural emphasis, and full-bleed manifesto fields.
- **Atlas Blue:** Navigation, editorial headings, story plates, and spatial structure.

### Secondary

- **Dawn Sky:** Open narrative fields and moments of calm.
- **Story Yellow:** Optimistic hero fields, highlights, and high-contrast type on dark brand colors.

### Neutral

- **Paper:** Default canvas and photographic framing.
- **Warm Ivory:** Secondary editorial surface.
- **Loader Charcoal:** Dedicated cinematic ground for the centered travel loader.
- **Charcoal:** Primary neutral text and illustrated mechanical details.
- **Muted Ink:** Supporting copy.

**The Four-Color Rule.** The established red, blue, sky, and yellow remain the only dominant chromatic fields; neutrals may support them, but new dominant colors require a documented cultural or functional reason.

## Typography

**Display Font:** DFVN GLD Display Black (with sans-serif fallback)  
**Body Font:** Segoe UI (with Be Vietnam Pro, Arial, and sans-serif fallbacks)

**Character:** Dense, expressive display lettering carries the editorial identity. A familiar humanist body face keeps long Vietnamese text calm and legible.

### Hierarchy

- **Display** (900, fluid monumental scale, compact leading): Hero statements and major section titles only.
- **Headline** (900, fluid large scale, compact leading): Story and post titles.
- **Body** (400, base scale, relaxed leading): Explanatory text, generally held to 45–60 characters per line.
- **Label** (800, compact scale, tracked): Utility metadata and compact controls; never used as a decorative pre-heading.

**The One Monument Rule.** Each viewport gives one statement dominant typographic scale; supporting copy stays visibly quieter.

## Layout

Desktop layouts use asymmetric editorial grids with generous fluid gutters and section spacing. The hero is a sticky, scroll-length composition: copy occupies the left column while a circular atlas rotates in the larger right field. At 800px and below, sections become a single narrative column, navigation simplifies, and the atlas deliberately extends beyond the viewport to preserve energy.

Spacing follows an 8px base rhythm, but large sections use fluid viewport-aware padding. Text blocks remain narrow even when color fields span the full screen.

## Elevation & Depth

Depth is illustrative rather than glassy. Soft ambient shadows separate rotating photographs and editorial plates from flat color fields; layered rings, circular clipping, subtle rotation, and crayon cutouts provide the stronger three-dimensional cues.

**The Printed-Object Rule.** Shadows must suggest paper, photography, or crafted objects placed on a surface—never generic software panels.

## Shapes

Large image frames and story plates use softly rounded 14px corners. Controls are pill-shaped or circular. The atlas relies on concentric circles; supporting media may use small imperfect rotations to evoke placed print matter. Organic crayon silhouettes remain visibly irregular.

## Components

### Buttons

- **Shape:** Fully rounded pill with a 44–48px minimum hit height.
- **Primary:** Heritage-red field, white text, compact horizontal padding.
- **Hover / Focus:** Slight upward movement and deeper red on hover; a high-visibility heritage-red focus outline remains outside the control.

### Cards / Containers

- **Corner Style:** Soft editorial corners.
- **Background:** Atlas blue for story emphasis; paper or ivory for long-form content.
- **Shadow Strategy:** Ambient and low-opacity, reserved for objects visually lifted from the page.
- **Internal Padding:** Compact for atlas annotations, generous for community stories.

### Navigation

Desktop navigation is centered, uppercase, and compact, with a red underline drawing from right to left on interaction. Mobile removes secondary links and preserves the brand plus a single atlas action.

### Circular Atlas

The signature component combines a centered feature photograph, orbiting documentary thumbnails, concentric guide rings, a blue story plate, and a handcrafted illustration. Scroll position rotates the ring and advances the active story; arrow controls provide a direct alternative.

### Shared Scroll Header

The full editorial navigation is visible at the top of a page. After the visitor leaves the opening composition it condenses into a fixed, warm-yellow hamburger object with a dark drawn outline. The opened menu is a full atlas-blue field with monumental display links and compact sequence numbers. Mobile begins in the condensed state; keyboard, Escape, and reduced-motion behavior are required.

### Editorial Scroll Chapters

The home continuation uses two distinct motions. A horizontal, pinned photo essay moves left-to-right through numbered cultural observations while images scale from placed print fragments to their full frames. The following chapter uses vertical sticky stacking with photography on the left and editorial copy on the right. On small screens and with reduced motion, both become a readable vertical sequence instead of preserving the desktop choreography.

### Authentication Surfaces

Authentication uses the established paper, atlas blue, heritage red, sky, and story yellow only. A bold cultural statement and circular atlas linework balance a restrained, conventional form. Inputs use clear persistent labels, 52px controls, visible focus, password-manager-friendly semantics, and plain-language status messages. Google retains its official multicolour mark as a functional third-party brand exception, never as a dominant page colour.

## Do's and Don'ts

### Do:

- **Do** pair cultural photography with existing crayon textures and imperfect organic strokes.
- **Do** use asymmetric editorial composition, bold scale contrast, and purposeful empty space.
- **Do** respect reduced-motion preferences and maintain keyboard-visible interaction states.
- **Do** label placeholder community content clearly until real, verified contributions exist.

### Don't:

- **Don't** introduce an additional dominant brand color without a documented reason.
- **Don't** replace handcrafted artifacts with glossy generic 3D renders or corporate iconography.
- **Don't** turn every section into the same centered card grid.
- **Don't** use decorative kicker text above headings; metadata belongs after or beside the content it qualifies.

## Map and regional story surfaces — 2026-11-28

The map uses equal search/artwork columns and the supplied `Phu_Yen_map.png`. Crayon cloud banks reveal only the supported province; the reference map guides illustrative marker placement. Exploration articles use a reversible scatter gallery. Craft stories use a 30/70 curved selector and article, followed by reviews and a separate booking-inquiry section. Each route owns its stylesheet and consumes `content/journeys.json`; shared form and shell styles remain scoped. Body text uses a readable sans serif, headings use `var(--font-display)`. Mobile removes the desktop arc geometry in favor of a horizontal selector; reduced motion provides static gallery content.

Implementation, asset prompts, data sources, migration instructions, and verification details are recorded in `JOURNEY_PAGES.md`. Existing home layout and motion remain unchanged.
