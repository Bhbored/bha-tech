# BHA Tech Landing Page Design Architecture

This living reference describes the public frontend at the `d5b46aa` implementation baseline. Implementation links establish current behavior. The [landing page milestone](../development-milestones/01-landing-page-enhancement.md) records approved decisions, historical verification and future scope. [DESIGN.md](../../DESIGN.md) remains available for Phase 8 consolidation.

## 1. Design identity

BHA Tech presents itself as a software development company in Lebanon that turns business problems and ideas into custom software and digital products. The homepage expresses that positioning through a large editorial headline, a restrained neutral palette, orange highlights, and the layered BHA Core sculpture. Fine rules separate content, display headings establish hierarchy, and motion emphasizes the artwork or signals an interaction. The milestone approves preserving the existing identity through targeted enhancements.

The shared vector BHA mark uses foreground color and a brand-orange insert. The lockup combines it with “TECH”; the header links it to the homepage, and the footer reuses the lockup. The intro uses the same brand artwork. [Logo](../../bha-app/src/app/shared/components/Logo.tsx) · [Homepage](../../bha-app/src/app/features/marketing/pages/HomePage.tsx) · [Footer](../../bha-app/src/app/shell/components/Footer.tsx)

### Content and copywriting principles

Approved milestone requirements call for concise, clear language that visitors can scan easily, a professional tone that remains approachable, and precise service and product information. Prefer outcome focused descriptions of visitor value and verified company claims. A clear heading introduces each section, supporting copy supplies useful detail, and calls to action state the next step. Keep product labels and contact routes consistent across the page. Shiftline and Parcelway remain illustrative concepts, while Shabakat is the actual product. [Approved content requirements](../development-milestones/01-landing-page-enhancement.md)

## 2. Design tokens

The CSS-first Tailwind entry uses `@theme` for utility defaults and explicit source scanning for app and shared components. The marketing shell overrides inherited values in CSS. Use the resolved shell palette when reading public styles. [Tailwind entry](../../bha-app/src/styles/index.css) · [Theme CSS](../../bha-app/src/styles/theme.css)

| Marketing token | Dark | Light |
| --- | --- | --- |
| `--brand` | `#ff6025` | `#e4490b` |
| `--button` | `#ff692e` | `#ff692e` |
| `--color-background` | `#09090b` | `#f8f8f7` |
| `--color-background-soft` | `#101013` | `#eeeeef` |
| `--color-surface` | `#17171b` | `#fff` |
| `--color-foreground` | `#f8f8f9` | `#111115` |
| `--color-muted` | `#b0b0b8` | `#53535d` |
| `--color-line` | `#2a2a2f` | `#d8d8da` |
| `--color-border` | `#414146` | `#b6b6bb` |
| `--color-primary-light` | `#ff7642` | `#a63209` |
| `--color-accent` | `#ff7138` | `#ba3905` |
| `--color-success` | `#99deb9` | `#19603e` |
| `--color-danger` | `#ffa094` | `#a72825` |

Both palettes retain primary `#cb410e`, primary-dark `#a03610` and navy `#131316`. Dark is the initial default. The pre-mount script applies the saved `bha-theme` preference, and the provider supports the header toggle. [Theme initialization](../../bha-app/public/theme-init.js) · [Theme provider](../../bha-app/src/app/providers/ThemeProvider.tsx)

- **Type.** Self-hosted Latin Geist variable (100–900) is the marketing family, with Arial and Helvetica fallbacks. JetBrains Mono Variable (100–800) serves mono labels and artwork controls. Shared h1–h3 defaults use weight 550, line-height 1.05 and tracking −0.047em. The shared display heading uses `clamp(2.65rem, min(5.4cqi, 10svh), 6.25rem)`; the hero has its own larger display rule. Section descriptions use `clamp(1.025rem, 1.28cqi, 1.375rem)`. Kickers use Geist at 0.875rem, weight 600 and 0.04em tracking. Mono labels use 0.69rem, weight 500 and 0.1em tracking, shrinking to 0.64rem on smaller containers.
- **Surfaces.** Semantic line and border colors typically draw 1px rules. Primary, outline and project buttons use pill radii and a 3.5rem minimum height, reduced to 3.125rem for primary and outline buttons at 767px and below. Icon buttons are 2.75rem circles. Product panels and portraits use 1.5rem corners, fields use 0.65rem, and contact feedback uses 0.65rem. Tailwind defines soft and card shadows in the entry stylesheet. Component effects include the mobile menu scrim, Back to top shadow and emitter glow.
- **Dimensions.** `.container-shell` caps the content at 97rem with symmetric gutters of `clamp(1.25rem, 6.25cqi, 8rem)`; at 767px and below it uses `clamp(1.25rem, 5.6cqi, 2.5rem)`. `.section-space` applies `clamp(4.5rem, 8.2cqi, 9rem)` to both block edges below 1024px, and `clamp(1.75rem, 5.5svh, 5rem)` plus the header offset above it. The body minimum is 320px.

[Typography and controls](../../bha-app/src/styles/theme.css) · [Hero CSS](../../bha-app/src/styles/hero.css) · [Section CSS](../../bha-app/src/styles/marketing.css) · [Product CSS](../../bha-app/src/styles/product.css)

## 3. Layout architecture

The public shell provides skip navigation, fixed header, main landmark, Back to top and footer. The homepage runs Home, Products, Services, How We Work, About, Team and Contact, with hashes `#home`, `#products`, `#services`, `#process`, `#about`, `#team` and `#contact`. At container widths of 1024px and above each section is at least `100svh` tall, runs behind the fixed header and centers its content below it. [Short screen rules](../../bha-app/src/styles/short-screens.css) tighten dense sections at viewport heights up to 820px. The same shell serves `/privacy`, `/terms` and the public fallback. Portal routes have a separate layout. [Routes](../../bha-app/src/app/routes/AppRoutes.tsx) · [Shell](../../bha-app/src/app/shell/MarketingShell.tsx) · [Navigation data](../../bha-app/src/app/shell/navigation.ts)

Header, main and footer are named `page` inline-size query containers. Desktop layouts align to the shared gutter with section-specific grid tracks: hero copy and sculpture, service heading and list, About introduction and principles, Contact introduction and form. The Process band uses a soft background and rules. A rule marks Contact’s leading edge.

| Container width | Implemented reflow |
| --- | --- |
| 1099px and below | Hero has a 768–1099px intermediate layout, with separately adjusted shell controls. |
| 1023px and below | Mobile navigation replaces desktop section links. |
| 899px and below | Product, Services, About and Contact use stacked layouts. Services drops the sticky rail and graphic. Process changes from four tracks to two. Contact cards can still sit side by side. Footer reflows. |
| 767px and below | Mobile hero and smaller shared gutters/buttons. |
| 619px / 599px and below | At 619px Contact cards and form fields stack and the submit button fills its row. At 599px Process, the About principles and the Team portraits stack, and service rows tighten. |
| Component-specific | Footer stacks at 767px, Products a 440px rule, Hero 399px and 359px rules. Contact channel details have a special reflow at 379px and below and from 620px to under 760px. Viewer CSS also responds to heights up to 580px. |

[Shell CSS](../../bha-app/src/styles/shell.css) · [Section CSS](../../bha-app/src/styles/marketing.css) · [Hero CSS](../../bha-app/src/styles/hero.css) · [Viewer CSS](../../bha-app/src/styles/viewer.css)

## 4. Component design system

| Component | Implemented pattern |
| --- | --- |
| [Navbar](../../bha-app/src/app/shell/components/Navbar.tsx) and [hash manager](../../bha-app/src/app/shell/components/HashScrollManager.tsx) | Fixed header contracts on downward scroll. The active homepage section uses `aria-current="location"`. The mobile disclosure has expanded state, background inertness while open and Escape handling. Section links carry hashes, including from legal routes, and scroll to and focus the target with a header offset. |
| [Shared styles](../../bha-app/src/styles/theme.css) | Primary orange CTA with dark text and directional arrow, outlined secondary action, text link and round icon button. Hover can shift arrows, lift the primary CTA or invert the outline action. Section kickers pair uppercase muted text with a skewed brand stripe. The display heading can highlight a phrase in brand color. |
| [Product deck](../../bha-app/src/app/features/marketing/components/ProductDeck.tsx) and [catalog](../../bha-app/src/app/features/marketing/data/products.ts) | Selectable titles with an orange fill for the active product, a detail card and gallery controls. Shabakat has a live CTA; Shiftline and Parcelway are illustrative concepts. Inactive detail articles are inert. Narrow layouts size to the active panel, with a height tween when motion is enabled. |
| [Services](../../bha-app/src/app/features/marketing/sections/ServicesSection.tsx) | Numbered native disclosures with an icon, description and inquiry CTA. The first is initially open and opening a service closes the previous one. Each CTA routes to Contact with its service preselected. Keyboard focus and reduced motion bypass animated disclosure sizing. |
| [Process](../../bha-app/src/app/features/marketing/sections/ProcessSection.tsx) | Each of the four steps assembles a [geometric SVG](../../bha-app/src/app/features/marketing/components/ProcessArt.tsx) as it enters view. The layout changes from four columns to two to one. |
| [About](../../bha-app/src/app/features/marketing/sections/AboutSection.tsx) and [Team](../../bha-app/src/app/features/marketing/sections/TeamSection.tsx) | About pairs a two-line statement with a scroll-linked wireframe on a brand-orange background, followed by an introduction and four principles. Team is a separate `#team` section that keeps About active in the navigation. It shows all three founders side by side in grayscale portraits that reveal as they enter view and gain color on hover. Each portrait includes a metallic initial that also serves as a fallback for a missing photo. |
| [Contact](../../bha-app/src/app/features/marketing/sections/ContactSection.tsx), [channels](../../bha-app/src/app/features/marketing/data/contactChannels.ts) and [form](../../bha-app/src/app/features/marketing/components/ContactForm.tsx) | Rounded rectangular email and WhatsApp cards lead to their respective channels. The form uses labeled fields, styled native selectors, message and consent. The React action validates before delivery. Field errors are associated with their inputs. Sending, receipt, failure and unavailable states are surfaced. Delivery uses the configured `VITE_API_BASE_URL`; unavailable delivery preserves entries. |
| [Footer](../../bha-app/src/app/shell/components/Footer.tsx), [Back to top](../../bha-app/src/app/shell/components/BackToTopButton.tsx) and [legal layout](../../bha-app/src/app/features/legal/pages/LegalPage.tsx) | One row of section links and labeled icon links for email, WhatsApp and LinkedIn, a full-contrast wordmark with an orange insert, and a legal row. Back to top appears beyond 700px of scroll. Legal drafts use a shared reading layout with numbered sections, notice and contact links. |

Shared service, process and founder content lives in [marketing data](../../bha-app/src/app/features/marketing/data/marketing.ts). Section copy and grouping are owned by the section components.

## 5. Motion and artwork

- **Intro.** An unfragmented homepage entry classified as a fresh navigation plays the branded overlay. Reloads, direct hashes, absent navigation timing and reduced motion bypass it. The background is inert until dismissal. The timeline drives the counter and bar over 0.72s, fades the overlay from 0.9s and reveals the hero and header. Skip, Escape and the 3200ms fallback provide exits. Focus returns to main when it was inside the overlay. [Intro](../../bha-app/src/app/shell/components/SiteIntro.tsx) · [Shell](../../bha-app/src/app/shell/MarketingShell.tsx)
- **Hero.** The three transparent layers float on a 3.2s `sine.inOut` cycle. Pointer following uses 1.1s `power3.out` tweens. ScrollTrigger separates the layers across the hero with 0.6 scrub smoothing. The particle ticker caps updates at 30fps and the canvas at DPR 1.5. Pause, offscreen visibility and hidden tabs suspend ambient effects. [CoreArtwork](../../bha-app/src/app/features/marketing/components/core/CoreArtwork.tsx) · [Particle field](../../bha-app/src/app/features/marketing/components/core/particleField.ts)
- **Viewer.** The artwork and View in 3D open the larger viewer. Three.js scene code and the GLB load on demand. Drag rotates the model and scroll adjusts layer spacing. Close, outside click and Escape exit. The viewer keeps a spacing control with layered WebP fallback if 3D loading fails. The expansion uses `power3.inOut` over 0.65s and reduced motion completes the timeline immediately. [Viewer](../../bha-app/src/app/features/marketing/components/core/CoreViewer.tsx) · [Three.js scene](../../bha-app/src/app/features/marketing/components/core/coreScene.ts)
- **Section choreography.** Product and service entrances use one-time ScrollTriggers with `power3.out` (0.7s and 0.68s). The coil rotates with scrolling and turns again when the selected service changes. The About statement rises once on entry. Each Process step starts at `top 85%` with 0.75s line growth, staggered SVG pieces and a 0.55s content reveal. The product gallery advances every seven seconds when visible, with a 30% intersection threshold. Hover suspends playback, keyboard-visible focus pauses it until resumed, and dots, arrows and horizontal gestures allow manual selection. [Gallery hook](../../bha-app/src/app/features/marketing/hooks/useProductGallery.ts) · [Products](../../bha-app/src/app/features/marketing/components/ProductDeck.tsx) · [Services](../../bha-app/src/app/features/marketing/sections/ServicesSection.tsx) · [Process](../../bha-app/src/app/features/marketing/sections/ProcessSection.tsx) · [About](../../bha-app/src/app/features/marketing/sections/AboutSection.tsx)
- **CSS transitions.** Shared CTA transitions use 250ms. The mobile menu uses 180ms ease for opacity and translation. Service disclosure sizing uses 320ms on opening and 400ms on closing, with ease timing and deferred content hiding. The reduced-motion stylesheet removes smooth scrolling and reduces animation and transition durations to 0.01ms. Component guards skip ambient motion, scroll effects and autoplay while retaining manual controls. [Theme CSS](../../bha-app/src/styles/theme.css) · [Shell CSS](../../bha-app/src/styles/shell.css) · [Section CSS](../../bha-app/src/styles/marketing.css)

**Artwork source and export workflow.** The original [BHA-Studio.blend](../../design/BHA-Studio.blend) stays outside the web build. As recorded in [DESIGN.md](../../DESIGN.md), open it in Blender 4.5 or later. Its scene selector contains BHA Core, Shabakat, three initials and the paper plane. The first scene has a six-second loop. To reproduce the three 1600-pixel transparent WebP passes in [public/core](../../bha-app/public/core), render the children of `Crown`, `Emitter` and `Base` separately at frame 1, sharing camera and canvas and retaining the hidden groups for shadow and reflection contributions. Export the three named groups as a static GLB at frame 1 and optimize with `gltfpack -kn -km -vp 15 -vn 12 -si 0.28 -se 0.0008 -sp` per the legacy script-policy compatibility guidance. Other scenes supplied the WebPs in [public/studio](../../bha-app/public/studio). Services uses SVG contours. The paper plane flies in once when the center of the Contact heading reaches 72% of the viewport height. Reduced motion shows the plane in its final position. Blender internals and the export workflow were carried forward from the legacy reference.

## 6. Accessibility and responsiveness

The public shell exposes a keyboard skip link, landmarks and focusable hash destinations. Global focus-visible styling draws a 3px accent outline with a 4px offset; controls may add their own focus treatment. Disclosures use native summary controls, the form exposes error and busy states, and inactive product panels and covered content are removed from interaction through inertness. Portraits use empty image alternatives beside each founder’s name. Viewer and menu support keyboard dismissal. Link, button and summary controls use touch manipulation; the product deck supports horizontal gestures.

Theme-specific colors apply to focus rings, borders, surfaces and feedback. The responsive test loops through 320, 360, 375, 390, 430, 600, 768, 1023, 1024, 1025, 1280, 1440 and 1920px in both themes and includes desktop axe scans. These are viewport simulations. Browser specs also cover hash and mobile focus, intro bypass and fallback, viewer keyboard and failed model, artwork pause, gallery movement, disclosure behavior, full-screen sections, founder portraits, mock contact and legal reflow. [Browser tests](../../bha-app/tests/e2e) · [Responsive assertions](../../bha-app/tests/e2e/responsive.spec.ts) · [Validation guide](../../VALIDATION.md)

## 7. Design maintenance guidelines

Start with the shell tokens, container and section utilities, shared button/link classes, brand lockup and existing section heading styles. Maintain the brand/accent distinction, themed surfaces, visual hierarchy and aligned gutters. Keep live product claims tied to the catalog and use the shared contact data for destinations. Preserve native interaction semantics, visible feedback, narrow-layout reflow and manual operation with reduced motion. Introduce a shared component when existing patterns cannot cover recurring needs. Follow repository design approval for meaningful visual changes, including an interactive prototype and approval, and verify changed behavior using the existing browser coverage.

## 8. Current limitations and future evolution

- **Known gaps.** Abdallah’s final portrait remains pending. Contact and Footer refinements have recorded browser evidence and were visually accepted. Legal pages are drafts pending company and professional legal review. Inquiry verification in the milestone uses mock delivery. The legacy reference predates the Geist kicker.
- **Competitor research.** Phase 4 reserves detailed Helix review of layout, presentation, motion and responsive patterns. Evaluation and prototype approval precede any adoption. Phase 5 separately evaluates additional sections.
- **Arabic and RTL.** English is the current baseline. Phase 7 still needs typography selection, localized content and legal review, language switching and a default-language decision, direction-aware layouts and interactions, and language-specific SEO and accessibility verification.
- **Performance and accessibility.** Phase 6 still calls for initial load and bundle measurements, artwork size and runtime review, Three.js and GSAP evaluation, and lower-powered-device testing. Existing simulations and axe scans leave physical touch, assistive technology, other browser engines and full contrast/semantic review open.

[Milestone verification and remaining phases](../development-milestones/01-landing-page-enhancement.md)

## 9. Social sharing and brand icons

The static `bha-app/index.html` head retains the approved page title and description and exposes Open Graph and Twitter Card metadata before React starts. The preview image is `/og-image.png`, a 1200 × 630 PNG with the current BHA mark and TECH wordmark on the marketing dark surface (`#09090b`) with the orange brand accent (`#ff6025`). The image is 32 KB. The Apple touch icon is a 180 × 180 dark square using the same mark paths, foreground and orange accent. The SVG favicon uses the same geometry and colors with a dark rounded-square background. [HTML metadata](../../bha-app/index.html) · [SVG favicon](../../bha-app/public/favicon.svg) · [Apple icon](../../bha-app/public/apple-touch-icon.png) · [Social image](../../bha-app/public/og-image.png)

The root-relative image path stays on the requesting host in production and in a Cloudflare Quick Tunnel, without baking in a deployment or temporary hostname. WhatsApp's published link-preview guidance asks for an absolute `og:image` URL; this static Vite HTML has no verified production origin to use. The metadata therefore resolves by same-origin URL handling but does not meet that documented absolute-URL requirement in crawlers that reject relative values. Phase 6 SEO work must set a verified origin in a deployment-aware metadata decision before claiming full WhatsApp crawler compliance. Existing previews may also remain cached by messaging platforms after the site changes. [WhatsApp link preview guidance](https://support2.chatarchitect.com/books/meta-whatsapp/page/link-previews-developer-documentation)
