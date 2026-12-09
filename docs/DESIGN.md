---
name: Aura
colors:
  surface: '#16111b'
  surface-dim: '#16111b'
  surface-bright: '#3d3741'
  surface-container-lowest: '#110c15'
  surface-container-low: '#1f1a23'
  surface-container: '#231e27'
  surface-container-high: '#2e2832'
  surface-container-highest: '#39323d'
  on-surface: '#eadfed'
  on-surface-variant: '#cfc2d6'
  inverse-surface: '#eadfed'
  inverse-on-surface: '#342e38'
  outline: '#988d9f'
  outline-variant: '#4d4354'
  surface-tint: '#ddb7ff'
  primary: '#ddb7ff'
  on-primary: '#490080'
  primary-container: '#b76dff'
  on-primary-container: '#400071'
  inverse-primary: '#842bd2'
  secondary: '#adc6ff'
  on-secondary: '#002e6a'
  secondary-container: '#0566d9'
  on-secondary-container: '#e6ecff'
  tertiary: '#ffb690'
  on-tertiary: '#552100'
  tertiary-container: '#ec6a06'
  on-tertiary-container: '#4a1c00'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#f0dbff'
  primary-fixed-dim: '#ddb7ff'
  on-primary-fixed: '#2c0051'
  on-primary-fixed-variant: '#6900b3'
  secondary-fixed: '#d8e2ff'
  secondary-fixed-dim: '#adc6ff'
  on-secondary-fixed: '#001a42'
  on-secondary-fixed-variant: '#004395'
  tertiary-fixed: '#ffdbca'
  tertiary-fixed-dim: '#ffb690'
  on-tertiary-fixed: '#341100'
  on-tertiary-fixed-variant: '#783200'
  background: '#16111b'
  on-background: '#eadfed'
  surface-variant: '#39323d'
typography:
  display:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
rounded:
  sm: 0.5rem
  DEFAULT: 1rem
  md: 1.5rem
  lg: 2rem
  xl: 3rem
  full: 9999px
spacing:
  unit: 8px
  container-padding-mobile: 20px
  container-padding-desktop: 40px
  gutter: 16px
  element-gap: 12px
---

## Brand & Style
The design system is centered on the concept of "Luminous Vitality." It targets high-performers and wellness-conscious individuals who seek a premium, ethereal environment for tracking life metrics. The brand personality is optimistic, tranquil, and sophisticated.

The aesthetic utilizes **Advanced Glassmorphism**. This style emphasizes depth through layering, using varying levels of translucency and heavy backdrop blurs to create a sense of floating interface elements. The emotional response is one of clarity and weightlessness, transforming the chore of data entry into a serene, meditative experience.

## Colors
The palette is inspired by a high-altitude sunrise, utilizing a dynamic four-color gradient. 

- **Primary (Soft Purple):** Used for main actions, active states, and progress indicators.
- **Secondary (Deep Blue):** Used for depth, shadows, and grounding elements.
- **Accent (Orange & Pink):** Reserved for motivational triggers, streaks, and "high-energy" data points.
- **Surface Strategy:** Backgrounds are never solid; they are animated gradients. UI containers use a semi-transparent glass effect. 
- **Accessibility:** Text on glass surfaces must maintain a 4.5:1 contrast ratio. Use pure white or high-brightness tints of the primary color for typography to ensure legibility against shifting background hues.

## Typography
This design system employs **Inter** for its modern, systematic clarity. The typographic hierarchy relies on significant scale differences and weight contrasts to cut through the visual complexity of blurred backgrounds.

- **Display & Headlines:** Use tighter letter-spacing and bold weights to establish authority.
- **Readability:** Body text should maintain generous line heights (1.5x) to prevent "color bleed" from the background gradients from interfering with character recognition.
- **Micro-copy:** Labels should use medium to semi-bold weights to remain distinct on translucent surfaces.

## Layout & Spacing
The layout follows a **Fluid Grid** model with high internal padding to accommodate the "floating" nature of the glass components. 

- **Breathing Room:** Elements are spaced aggressively to prevent the glass surfaces from feeling cluttered. 
- **Safe Areas:** Ensure a 24px margin from the edge of the screen on mobile.
- **Stacking:** Use a vertical rhythm based on 8px increments. Cards and containers should have at least 16px of internal padding to ensure the backdrop-blur effect is visible around the content.

## Elevation & Depth
Depth is not communicated through traditional black shadows, but through **Backdrop Blur** and **Inner Glows**.

1.  **Base Layer:** The animated sunrise gradient.
2.  **Level 1 (Cards/Lists):** `backdrop-blur(20px)` with a 1px border of `white (opacity 20%)`.
3.  **Level 2 (Modals/Popovers):** `backdrop-blur(40px)` with a 1px border of `white (opacity 40%)` and a very soft, large-radius drop shadow tinted with the primary purple (`rgba(168, 85, 247, 0.15)`).
4.  **Interaction:** When an element is pressed, it should "sink" (reduce scale to 0.98) and increase its blur intensity to simulate physical compression into the glass.

## Shapes
The shape language is ultra-soft and organic. 

- **Standard Radius:** 24px for all primary cards and containers.
- **Large Radius:** 32px for main dashboard containers or "Hero" cards.
- **Pill Shapes:** Used for all buttons, chips, and input fields to contrast against the larger rectangular cards.
- **Consistency:** Avoid sharp corners entirely; even progress bars and dividers should have rounded caps.

## Components

### Buttons
- **Primary:** Solid-to-gradient fill (Primary to Accent) with white text. No border.
- **Glass Button:** Semi-transparent white (15%) with a 1px white border (30%) and high backdrop blur.
- **Interaction:** On hover, increase the brightness of the background gradient or the opacity of the glass.

### Cards
- Always feature `backdrop-filter: blur(20px)`. 
- Content within cards should have a 20px - 24px padding.
- Borders must be 1px, using a "light-leak" effect (top and left borders slightly brighter than bottom and right).

### Input Fields
- Pill-shaped containers.
- Use a darker glass tint for the field background to indicate "inset" depth.
- Focus state: The 1px border transitions from white to the Primary Soft Purple with a subtle outer glow.

### Chips & Tags
- Used for tracking categories (e.g., "Health", "Focus").
- Small pill shapes with `backdrop-blur(10px)` and semi-bold labels.

### Progress Rings
- Life trackers rely heavily on circular progress indicators.
- Use thick strokes with rounded caps. The "track" should be a low-opacity version of the "indicator" color.

### Motivational Micro-interactions
- Success states (e.g., goal reached) should trigger a subtle "shimmer" effect across the glass surface of the card.
- Floating elements (Action Buttons) should have a gentle "hover" animation, moving 4px vertically in a continuous loop.