---
name: Modern Retail & Lifestyle
colors:
  surface: '#f7f9fe'
  surface-dim: '#d8dade'
  surface-bright: '#f7f9fe'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f2f4f8'
  surface-container: '#eceef2'
  surface-container-high: '#e6e8ed'
  surface-container-highest: '#e0e2e7'
  on-surface: '#191c1f'
  on-surface-variant: '#5c403d'
  inverse-surface: '#2d3134'
  inverse-on-surface: '#eff1f5'
  outline: '#906f6c'
  outline-variant: '#e5bdb9'
  surface-tint: '#bd111b'
  primary: '#b90c18'
  on-primary: '#ffffff'
  primary-container: '#dd2e2e'
  on-primary-container: '#fffbff'
  inverse-primary: '#ffb4ac'
  secondary: '#5f5e5e'
  on-secondary: '#ffffff'
  secondary-container: '#e2dfde'
  on-secondary-container: '#636262'
  tertiary: '#0058be'
  on-tertiary: '#ffffff'
  tertiary-container: '#2170e4'
  on-tertiary-container: '#fefcff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffdad6'
  primary-fixed-dim: '#ffb4ac'
  on-primary-fixed: '#410003'
  on-primary-fixed-variant: '#93000e'
  secondary-fixed: '#e5e2e1'
  secondary-fixed-dim: '#c8c6c5'
  on-secondary-fixed: '#1c1b1b'
  on-secondary-fixed-variant: '#474746'
  tertiary-fixed: '#d8e2ff'
  tertiary-fixed-dim: '#adc6ff'
  on-tertiary-fixed: '#001a42'
  on-tertiary-fixed-variant: '#004395'
  background: '#f7f9fe'
  on-background: '#191c1f'
  surface-variant: '#e0e2e7'
typography:
  headline-xl:
    fontFamily: Plus Jakarta Sans
    fontSize: 36px
    fontWeight: '800'
    lineHeight: 44px
    letterSpacing: -0.03em
  headline-xl-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 28px
    fontWeight: '800'
    lineHeight: 34px
    letterSpacing: -0.025em
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 36px
    letterSpacing: -0.02em
  headline-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 22px
    fontWeight: '700'
    lineHeight: 28px
    letterSpacing: -0.015em
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 18px
    fontWeight: '700'
    lineHeight: 24px
    letterSpacing: -0.01em
  body-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
    letterSpacing: -0.005em
  body-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
    letterSpacing: 0em
  body-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
    letterSpacing: 0.005em
  label-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 15px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: 0em
  label-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.02em
  label-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 10px
    fontWeight: '700'
    lineHeight: 12px
    letterSpacing: 0.04em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1rem
  gutter-sm: 0.75rem
  margin: 1rem
  margin-md: 1.5rem
  margin-lg: 2rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 0.75rem
  space-lg: 1rem
  space-xl: 1.5rem
  space-2xl: 2rem
---

## Brand & Style
This design system establishes a high-conversion, refined lifestyle retail atmosphere centered around clarity, tactile immediacy, and spatial breathing room. 

- **Personality:** Decisive, contemporary, polished, and effortless.
- **Target Audience:** Modern digital-native shoppers seeking elevated apparel, home essentials, and lifestyle products with zero transactional friction.
- **Emotional Response:** Confidence, focused excitement, and sensory delight without visual fatigue.
- **Design Aesthetic:** Neo-Minimalist Retail. The aesthetic leverages high-luminance canvases, hyper-subtle warm/cool neutral layers, razor-sharp typographic pacing, and a high-energy electric coral accent that signals immediate action and value. Structural clarity ensures imagery remains the hero of the experience.

## Colors
The palette balances pristine surfaces against punchy visual cues to maintain rigorous commercial usability.

- **Primary (`#FF4742` - Vibrant Coral):** Exclusively reserved for primary conversion triggers (e.g., "Add to Bag", instant checkout, promotional sale tags, active cart badges, flash-sale urgency cues).
- **Secondary (`#1A1A1A` - Deep Charcoal):** Grounding neutral used for supreme typographic hierarchy, secondary outlines, high-contrast badges, and primary iconography. Never use pure black (`#000000`).
- **Tertiary (`#3B82F6` - Electric Indigo):** Informational callouts, delivery status tracking, loyalty points, and interactive link states.
- **Neutrals & Surfaces:**
  - Base Canvas: `#FFFFFF`
  - Subtle Surface Tier 1: `#F8F9FA` (used for card backgrounds, input wells, and segmented controls)
  - Subtle Surface Tier 2: `#F1F3F5` (used for pressed states, image backdrops, and active toggle rails)
  - Body Text: `#4A4A4A`
  - Subtle/De-emphasized Text: `#717478`
  - Dividers & Structural Borders: `#E9ECEF`

## Typography
Plus Jakarta Sans drives the typographic system across all viewports, delivering a modern geometric aesthetic with humanist legibility.

- **Numerics & Currency:** Render prices in bold weights (`fontWeight: 700` or `800`) with tight tracking (`-0.02em`) to guarantee quick visual scanning during browsing.
- **Labels & Micro-copy:** Badges, tags, and category chips utilize uppercase transformation with letter-spacing of `0.02em` to `0.04em` to anchor compact screen real estate.
- **Body Rhythm:** Product specifications and descriptions maintain a 1.5 line-height ratio for frictionless scanning.

## Layout & Spacing
The layout relies on a fluid grid designed for touch ergonomics and single-hand thumb reach on mobile viewports.

- **Grid Architecture:** 
  - Mobile (320px–480px): 4-column fluid layout with `16px` (`margin`) outer margins and `12px` (`gutter-sm`) inter-column gutters for two-up product grids.
  - Tablet (481px–1024px): 8-column fluid layout with `24px` (`margin-md`) margins and `16px` (`gutter`) gutters.
  - Desktop (>1024px): 12-column max-width system clamped at `1280px` centered with `32px` (`margin-lg`) margin padding.
- **Rhythm & Touch Density:** Component touch targets strictly enforce a minimum height of `48px` (`3rem`), while interior card content strictly uses `space-md` (`12px`) and `space-lg` (`16px`) spacing bounds.

## Elevation & Depth
This design system avoids dark or heavy drop shadows, instead utilizing layered tonal surfaces paired with soft, ambient occlusion.

- **Flat/Resting Surfaces:** Elevated strictly through subtle contrast shifts (`#F8F9FA` card containers against the `#FFFFFF` canvas) combined with a delicate border (`1px solid #E9ECEF`).
- **Elevated Hover/Active Cards:** `box-shadow: 0 8px 24px -4px rgba(26, 26, 26, 0.06), 0 2px 6px -2px rgba(26, 26, 26, 0.04)`.
- **Sticky Sticky Chrome (Top Header & Bottom Bar):** Frosted glass effect using `background: rgba(255, 255, 255, 0.88)`, `backdrop-filter: blur(12px)`, and a crisp dividing baseline: `box-shadow: 0 1px 0 rgba(233, 236, 239, 0.8)`.
- **Bottom Purchase Bar:** `box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.05)`.
- **Modals & Drawers:** High-diffusion ambient lift: `box-shadow: 0 20px 48px -8px rgba(26, 26, 26, 0.18)` positioned over a dimming scrim (`rgba(26, 26, 26, 0.4)`).

## Shapes
A dual-tier roundedness hierarchy drives tactile softness while maintaining strict structural boundaries:

- **Cards & Primary Panels:** Use `rounded-xl` (`1rem` / `16px`) on compact cards and `rounded-2xl` (`1.5rem` / `24px`) on featured carousel cards, bottom sheet drawers, and product spotlight containers.
- **Buttons & Input Fields:** Standardized at `rounded-xl` (`0.75rem` - `1rem`) to complement thumb contact pads.
- **Chips, Badges, & Action Pills:** Always fully rounded (`pill-shaped`, `border-radius: 9999px`).
- **Media Containers:** Image views nested within cards inherit matching inner radii using `overflow: hidden`.

## Components

### Buttons
- **Primary Action (Call to Action):** Solid Coral (`#FF4742`), text in `#FFFFFF`, `font-weight: 700`. Minimum height `50px`. Radius: `14px`. Subtle active compression: `transform: scale(0.98)`.
- **Secondary Action:** Ghost surface with `#1A1A1A` text and `1.5px` border in `#1A1A1A`.
- **Tertiary/Ghost Action:** `#F8F9FA` fill with `#1A1A1A` text; active state shifts to `#F1F3F5`.

### Badges & Status Pills
- **Sale & Promo:** Background `#FF4742`, text `#FFFFFF`, typography `label-sm`, padding `4px 10px`, pill-shaped (`9999px`).
- **Inventory/Trending:** Background `#F8F9FA`, text `#1A1A1A`, border `1px solid #E9ECEF`, pill-shaped.
- **New In:** Background `#1A1A1A`, text `#FFFFFF`, pill-shaped.

### Product Cards
- Built with a `#F8F9FA` image container at a 4:5 or 1:1 aspect ratio, `rounded-xl`.
- Subtle floating wishlist icon button (pill/circular, `36x36px`, frosted white background `#FFFFFF` with ambient shadow) positioned `space-sm` from the top-right corner.
- Price displayed directly below product title with `headline-md` in `#1A1A1A`; strikethrough original price rendered in `body-sm` `#717478`.

### Input Fields & Controls
- **Inputs:** Fill `#F8F9FA`, border `1px solid transparent`, height `48px`, padding `0 16px`, `rounded-xl`. Focus state transitions border to `#1A1A1A` and background to `#FFFFFF`.
- **Checkboxes & Radios:** Circle size `22px`. Inactive: `1.5px solid #E9ECEF`. Active: `#1A1A1A` fill with white check/dot.

### Sticky Top Bar & Bottom Purchase Bar
- **Sticky Top Bar:** Pinned to top, frosted translucent `#FFFFFF` with glassmorphism blur (`12px`). Houses brand wordmark, contextual search icon, and bag trigger with a `#FF4742` badge notification counter.
- **Sticky Bottom Purchase Bar:** Anchored to mobile viewport base. Features safe-area inset compensation, live selected sku pricing preview on the left, and a full-bleed primary "Add to Bag" coral action button on the right.