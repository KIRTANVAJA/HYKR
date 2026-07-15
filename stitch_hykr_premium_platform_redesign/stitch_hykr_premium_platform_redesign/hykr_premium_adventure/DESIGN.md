---
name: HYKR Premium Adventure
colors:
  surface: '#f4faff'
  surface-dim: '#cfdce4'
  surface-bright: '#f4faff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#e9f6fd'
  surface-container: '#e3f0f8'
  surface-container-high: '#ddeaf2'
  surface-container-highest: '#d7e4ec'
  on-surface: '#111d23'
  on-surface-variant: '#41493e'
  inverse-surface: '#263238'
  inverse-on-surface: '#e6f3fb'
  outline: '#717a6d'
  outline-variant: '#c0c9bb'
  surface-tint: '#2a6b2c'
  primary: '#00450d'
  on-primary: '#ffffff'
  primary-container: '#1b5e20'
  on-primary-container: '#90d689'
  inverse-primary: '#91d78a'
  secondary: '#006e1c'
  on-secondary: '#ffffff'
  secondary-container: '#91f78e'
  on-secondary-container: '#00731e'
  tertiary: '#735c00'
  on-tertiary: '#ffffff'
  tertiary-container: '#cca830'
  on-tertiary-container: '#4f3e00'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#acf4a4'
  primary-fixed-dim: '#91d78a'
  on-primary-fixed: '#002203'
  on-primary-fixed-variant: '#0c5216'
  secondary-fixed: '#94f990'
  secondary-fixed-dim: '#78dc77'
  on-secondary-fixed: '#002204'
  on-secondary-fixed-variant: '#005313'
  tertiary-fixed: '#ffe088'
  tertiary-fixed-dim: '#e9c349'
  on-tertiary-fixed: '#241a00'
  on-tertiary-fixed-variant: '#574500'
  background: '#f4faff'
  on-background: '#111d23'
  surface-variant: '#d7e4ec'
typography:
  display-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 36px
    fontWeight: '700'
    lineHeight: 42px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  body-lg:
    fontFamily: Work Sans
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Work Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-md:
    fontFamily: Work Sans
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: 0.05em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 8px
  container-max: 1280px
  gutter: 24px
  margin-desktop: 64px
  margin-mobile: 20px
  stack-lg: 48px
  stack-md: 24px
  stack-sm: 12px
---

## Brand & Style

The design system is engineered to evoke the serenity of a high-end basecamp. It targets discerning outdoor enthusiasts who value both rugged capability and refined aesthetics. The brand personality is **Sturdy, Serene, and Sophisticated**, blending the functional honesty of outdoor gear with the polished minimalism of modern technology.

The visual style is a fusion of **Modern Minimalism** and **Glassmorphism**. It prioritizes extreme clarity and breathing room (whitespace) to mimic the openness of nature. Influence is drawn from the structured elegance of high-end hardware and the immersive, photography-first layouts of premium travel platforms.

## Colors

The palette is rooted in a "Deep Forest" spectrum. 
- **Primary Green (#1B5E20):** Used for core branding and high-importance actions, representing the density of old-growth forests.
- **Secondary Green (#4CAF50):** Used for success states and active indicators, providing a vibrant "new growth" contrast.
- **Accent Gold (#D4AF37):** Used sparingly for premium badges, trail ratings, and "Golden Hour" highlights.
- **Background Strategy:** The primary background uses a subtle off-white (#F8FAF8) to reduce glare and provide a natural, paper-like quality, while Pure White is reserved for elevated surface cards.

## Typography

Typography follows a strict hierarchy to ensure legibility in varied outdoor lighting conditions. 
- **Headlines:** Utilizes **Plus Jakarta Sans** for its friendly yet modern geometric construction. Large display sizes use tight tracking and heavy weights to anchor the page.
- **Body & Labels:** Utilizes **Work Sans** for its exceptional readability and professional, grounded feel.
- **Scale:** All type is set with generous line-heights to maintain the "spacious" brand promise. Labels utilize uppercase styling with increased letter spacing to differentiate functional metadata from narrative content.

## Layout & Spacing

The layout philosophy is based on a **Fixed Grid** for desktop and a **Fluid Content Model** for mobile. 
- **Desktop:** A 12-column grid with a 1280px max-width, centered with substantial 64px side margins to create a "gallery" feel.
- **Mobile:** 4-column layout with 20px margins.
- **Rhythm:** An 8px base unit is used. To achieve the "Patagonia-inspired" spaciousness, vertical sections should favor larger gaps (stack-lg) to allow high-quality nature photography to breathe. Avoid crowding elements; if in doubt, increase the margin.

## Elevation & Depth

This design system avoids harsh dropshadows. Depth is achieved through **Tonal Layering** and **Glassmorphism**:
- **Base Level:** Background (#F8FAF8).
- **Surface Level:** Elevated cards use Pure White with a very soft, highly diffused shadow (0px 10px 30px rgba(38, 50, 56, 0.04)).
- **Overlay Level:** Navigation bars and tooltips utilize a "Frosted Pine" effect—a backdrop blur (20px) with 80% opacity White or Light Green (#E8F5E9) background to maintain context of the underlying imagery.
- **Interaction:** On hover, cards should subtly lift by increasing shadow diffusion and scaling by 1.02x.

## Shapes

The shape language is defined by **Organic Softness**. 
- **Standard Radius:** 16px for small components like inputs and buttons.
- **Container Radius:** Large cards and image containers must use a minimum of 24px or 32px to echo the soft curves found in natural terrain and modern industrial design.
- **Pill Shapes:** Reserved exclusively for Chips, Tags, and primary Navigation items to distinguish them from structural content containers.

## Components

- **Buttons:** Primary buttons are Solid Forest Green (#1B5E20) with Pure White text, high-padding, and 16px rounded corners. Secondary buttons use the Light Green (#E8F5E9) as a background with Forest Green text.
- **Cards:** White surfaces with 32px corner radius. They should have no border, relying entirely on the soft ambient shadow for definition.
- **Inputs:** Soft-grey background with no border in resting state; transitions to a Forest Green 2px stroke on focus.
- **Chips/Tags:** Used for trail difficulty (e.g., "Hard" in Gold, "Easy" in Secondary Green). Pill-shaped with a subtle background tint and bold labels.
- **Glass Overlays:** Used for "Quick View" trail details or image captions, featuring a heavy blur to ensure text legibility over diverse photographic backgrounds.
- **Progress Indicators:** Slim, 4px rounded bars using Secondary Green for trail completion or elevation tracking.