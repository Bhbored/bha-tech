# Milestone 01 — Landing Page Enhancement

## 1. Milestone Overview

| Property | Details |
|---|---|
| Project | BHA Tech |
| Milestone | 01 — Landing Page Enhancement |
| Status | Design architecture documentation complete and approved; Abdallah’s final portrait remains pending |
| Shared integration branch | `dev` (no direct implementation) |
| Personal integration branch | `abdallah-dev` |
| Development environment | Localhost |
| Primary scope | Public marketing website |
| Initial language | English |
| Final reviewer | Bourhan Hassoun |

This milestone aims to enhance the existing BHA Tech public website through improved content, visual presentation, animations, responsiveness, accessibility and performance.

The milestone builds upon the existing website and its established visual identity rather than introducing an unnecessary complete redesign.

Development will proceed incrementally, with research, discussion, design approval, implementation and verification for each meaningful enhancement.

## 2. Objectives

- Strengthen BHA Tech's positioning as a Lebanese software company that develops products and solutions addressing business needs.
- Enrich website content through research and customer-oriented communication.
- Improve the presentation of the company's products, services, development process and team.
- Preserve and enhance the existing visual identity.
- Improve animations, interactions and overall user experience.
- Ensure consistent responsiveness across desktop, tablet and mobile devices.
- Improve accessibility, loading behavior and runtime performance.
- Provide reliable direct communication channels alongside the existing inquiry form.
- Complete the Privacy Policy and Terms of Service.
- Evaluate additional sections only after enhancing the existing website.
- Introduce Arabic localization during the final enhancement stage.
- Establish permanent design architecture documentation reflecting the completed website.

## 3. Scope and Exclusions

### 3.1 In Scope

- Public website navigation and marketing layout.
- Hero section.
- Products section.
- Services section.
- Development process section.
- About Us and team presentation.
- Contact section.
- Footer.
- Privacy Policy and Terms of Service.
- Website content and copywriting.
- Visual design and reusable marketing components.
- Animations and interactive elements.
- Responsive layouts.
- Dark and light themes.
- Accessibility and performance.
- Public website SEO.
- Competitor research.
- Evaluation of additional website sections.
- English and Arabic localization.
- Relevant technical documentation.

### 3.2 Out of Scope

- Internal finance portal modifications.
- Unrelated backend changes.
- Introducing or purchasing an email delivery provider.
- Unapproved external services or infrastructure.
- Development of additional company software products.
- Unnecessary architectural refactoring.
- Modification of the original Blender artwork source.
- Production deployment.
- Merging changes into `main`.

Any requirement outside this scope must be discussed and approved separately.

### 3.3 Development Boundaries

- `dev` is Bourhan's shared integration branch; direct implementation there is forbidden.
- `abdallah-dev` is Abdallah's personal integration branch, created from `dev`.
- Create a separate task branch from `abdallah-dev` for each coherent task; keep implementation there.
- Use the existing checkout for task branches.
- Verified task changes may be integrated into `abdallah-dev` only after authorization.
- Bourhan reviews `abdallah-dev`, requests changes or approves integration into `dev`; pull requests are not required.
- Development and verification take place locally; do not push, commit, merge or deploy without separate explicit approval for the relevant action.
- Existing application contracts and unrelated work must be preserved.
- Meaningful visual changes require approval before implementation.
- Existing dependencies should be preferred over introducing unnecessary libraries.

## 4. Existing Website Baseline

### 4.1 Current Website Structure

1. Navigation
2. Hero
3. About Us
4. Our Products
5. Services
6. How We Work
7. Contact Us
8. Footer

The website also provides separate Privacy Policy and Terms of Service pages.

### 4.2 Existing Visual Identity

The website currently uses:

- Dark and light themes.
- Orange as its primary accent color.
- Geist typography.
- JetBrains Mono for supporting labels and artwork controls.
- Branded three-dimensional artwork.
- GSAP animations.
- Three.js interactive visualization.
- WebP and GLB artwork assets.
- Editorial layouts and interactive content sections.

The existing visual identity will remain the foundation for all enhancements.

### 4.3 Existing Technical Foundation

The public website is implemented using:

- React.
- TypeScript.
- Vite.
- Tailwind CSS.
- GSAP.
- Three.js.
- React Router.
- Existing shared components and marketing-specific styles.

Relevant existing content sources include:

- `bha-app/src/app/features/marketing/data/marketing.ts`
- `bha-app/src/app/features/marketing/data/products.ts`

The existing design documentation is maintained in `DESIGN.md`.

The original artwork source is located at `design/BHA-Studio.blend`.

### 4.4 Initial Findings

The initial website inspection identified the following enhancement opportunities:

- Insufficient company introduction and About Us content.
- Team presentation requiring responsive design improvements.
- Product card typography and content hierarchy improvements.
- Potentially misleading presentation of illustrative product examples.
- Service descriptions requiring richer customer-oriented explanations.
- Missing How We Work navigation item.
- Development process content requiring enhancement.
- Navigation active-section behavior requiring review.
- Opportunities to improve animation timing and loading behavior.
- Contact experience relying excessively on the inquiry form.
- Inquiry submission reported as temporarily unavailable during the initial inspection.
- Incomplete Privacy Policy and Terms of Service.
- Responsiveness, accessibility and performance requiring comprehensive verification.

These findings establish the initial investigation baseline. They do not represent a completed technical audit.

## 5. Requirements and Approved Decisions

### 5.1 Website Section Order

The homepage will use the following section order:

1. Navigation
2. Hero
3. Our Products
4. Services
5. How We Work
6. About Us
7. Contact Us
8. Footer

About Us will be moved immediately before Contact Us.

The navigation structure and relevant section links must reflect this order.

Additional sections may be introduced later only if their value is established and their inclusion is approved.

### 5.2 Visual Identity

- Preserve BHA Tech's established visual identity.
- Retain the existing brand direction, typography, colors and artwork unless specific improvements are approved.
- Maintain consistency between dark and light themes.
- Prefer targeted enhancements over complete section redesigns.
- Use GSAP and Three.js where they provide meaningful visual or functional value.
- Avoid excessive animations, unnecessary visual complexity and performance degradation.

### 5.3 Content Strategy

Website content must:

- Be written primarily from the customer's perspective.
- Explain business problems and practical solutions.
- Communicate the value of software rather than merely listing technologies.
- Reflect BHA Tech's actual capabilities.
- Use clear, professional and accessible language.
- Be supported by research and verified company information.
- Avoid generic marketing language where specific explanations are possible.
- Avoid unsupported claims, fabricated statistics, testimonials, partnerships or achievements.

English will remain the initial development language.

Arabic content will be introduced after the primary design and content enhancements are complete.

### 5.4 Navigation

- Add How We Work to the navigation.
- Reflect the updated homepage section order.
- Review active-section detection and scrolling behavior.
- Verify desktop and mobile navigation.
- Preserve the existing navigation design as the baseline.

### 5.5 Hero Section

- Preserve the existing hero design and branded artwork as the baseline.
- Review the headline and supporting content.
- Evaluate the introductory animation and loading behavior.
- Review existing artwork interactions.
- Improve responsiveness, accessibility and performance where necessary.

Any significant visual redesign requires an approved HTML prototype.

### 5.6 Our Products

Preserve the existing product gallery and card structure as the initial design baseline.

The product catalog must accurately distinguish between:

| Name | Classification |
|---|---|
| Shabakat | Actual company product |
| Shiftline | Illustrative software example |
| Parcelway | Illustrative software example |

Shiftline and Parcelway are not actual products or confirmed upcoming releases.

Initial enhancements include:

- Improve card typography.
- Improve spacing and visual hierarchy.
- Enrich product descriptions.
- Improve responsive presentation.
- Clarify the classification of illustrative examples.
- Preserve existing gallery interactions unless improvements are approved.

Potential subsequent enhancements to Shabakat include:

- Actual product screenshots.
- Product demonstrations.
- Intended users.
- Business problems addressed.
- Verified product capabilities.
- Improved product presentation.

These additional enhancements require further discussion and HTML visualization before implementation.

### 5.7 Services

Preserve the existing service section layout, accordion structure and general visual direction.

The existing service categories are:

1. Websites and customer portals.
2. Business software.
3. SaaS products.
4. Mobile apps.
5. APIs and integrations.
6. AI and automation.
7. Ongoing software care.

Each service must receive researched, customer-oriented content explaining:

- The customer's needs.
- Common business problems.
- How the service addresses those problems.
- Practical use cases.
- Expected business value.

Potential improvements to content visibility, illustrations and interactions must be evaluated through HTML prototypes before implementation.

### 5.8 How We Work

Preserve the existing four-stage development process:

1. Discover.
2. Plan.
3. Build.
4. Launch and support.

Enhance the content of each stage to explain:

- Its purpose.
- What happens during the stage.
- How the customer participates.
- The expected outcome.

Review existing animations and responsive behavior.

Add the section to the website navigation.

### 5.9 About Us

Move About Us immediately before Contact Us.

Enrich the section through research and verified company information.

Potential content areas include:

- Company introduction.
- Company purpose.
- Lebanese market positioning.
- Business problems addressed.
- Development approach.
- Company mission and vision, subject to confirmation.
- Team introduction.

The final content structure will be determined through research and discussion.

#### Team Presentation

The existing three separate team photo cards will be replaced by one interactive portrait presentation at the end of About Us.

Requirements:

- Present the three founders within a single visual component.
- Cycle between portraits through a circular hover interaction.
- Synchronize portraits with corresponding names and roles.
- Preserve the existing co-founder and developer titles.
- Provide equivalent touch interactions on mobile devices.
- Support keyboard interaction.
- Respect reduced-motion preferences.
- Ensure consistent portrait sizing and responsive behavior.

The exact visual presentation, animation and interaction behavior must be demonstrated through an HTML prototype and approved before implementation.

### 5.10 Contact Us

Enhance the contact section to prioritize direct communication alongside the existing inquiry form.

Potential contact channels include:

- Official business email.
- Telephone number.
- WhatsApp.
- LinkedIn.
- GitHub, if relevant to potential customers.

Only verified and useful contact channels will be included.

Design requirements:

- Evaluate a split layout containing direct contact information and the inquiry form.
- Give appropriate prominence to email and telephone contact.
- Preserve the existing form's general visual identity.
- Review form field presentation and required-field indicators.
- Maintain accessible validation and feedback.
- Provide useful alternatives when inquiry submission is unavailable.
- Ensure responsive behavior.

No email provider will be introduced during this milestone.

The existing inquiry submission contract must be preserved unless a separate change is approved.

### 5.11 Footer

Preserve the existing footer identity and prominent BHA Tech wordmark.

Review and update:

- Navigation links.
- Contact information.
- Relevant social links.
- Privacy Policy link.
- Terms of Service link.
- Responsive layout.
- Visual consistency with the enhanced website.

### 5.12 Privacy Policy and Terms of Service

Research and complete both existing legal pages.

Requirements:

- Replace incomplete placeholder content with appropriate provisions.
- Establish general website-related provisions first.
- Verify company-specific information before including it.
- Align privacy statements with actual website data collection and processing.
- Avoid inventing legal identities, policies, retention periods or contractual commitments.
- Maintain consistent visual presentation and accessibility.
- Obtain appropriate company and legal review before publication.

### 5.13 Additional Sections

Additional sections will not be implemented during the initial enhancement of existing sections.

After completing the existing website enhancements, evaluate whether additional content is necessary.

Potential additions include:

- Frequently asked questions.
- Company differentiators.
- Business problems and solutions.
- Industries served.
- Additional product demonstrations.
- Other relevant customer-oriented content.

Each proposed addition must have a clear purpose, avoid duplication and provide sufficient value to justify its inclusion.

### 5.14 Arabic Localization

Arabic localization will be introduced after the primary website enhancements are complete.

Requirements include:

- Professional Arabic copy adapted to the Lebanese market.
- Right-to-left layout support.
- Appropriate Arabic typography.
- Language switching.
- Consistent functionality in both languages.
- Responsive and accessible bilingual layouts.

The default website language will be decided during the localization phase.

## 6. Research and Design References

### 6.1 Research Objectives

Research will support:

- Company positioning.
- Customer-oriented content.
- Software service explanations.
- Product presentation.
- Company introduction.
- Contact experience.
- Legal content.
- Visual design.
- Animations and interactions.
- Responsive layouts.
- Arabic localization.

Content research may take place throughout the existing section enhancement phases.

Detailed competitor-inspired visual enhancements will be evaluated after the initial improvements are complete.

### 6.2 Primary Design Reference

**Helix**

https://www.helixlb.com/

Helix will be the primary external visual design reference.

Areas to investigate:

- Section composition.
- Visual hierarchy.
- Typography and spacing.
- Animations and transitions.
- Interactive components.
- Content presentation.
- Responsive behavior.
- Overall user experience.

Selected design principles may be adapted to BHA Tech's visual identity.

Direct copying of branding, proprietary assets or distinctive website implementations is not permitted.

### 6.3 Secondary Content Reference

**Incoding**

https://incoding.dev/

Incoding may be used as a secondary reference for:

- Customer-oriented software service content.
- Content organization.
- Lebanese market communication.
- Arabic copywriting during localization.

### 6.4 Research Documentation

Relevant findings must be recorded within this milestone or the corresponding implementation phase.

Research records should identify:

- Source.
- Relevant observation.
- Potential application.
- Expected benefit.
- Limitations.
- Approval status.

Research findings do not automatically authorize implementation.

## 7. Development Workflow and Approval Process

### 7.1 Incremental Development

Work on one meaningful enhancement at a time.

Each enhancement must follow this workflow:

1. Inspect the existing implementation.
2. Identify requirements and limitations.
3. Conduct relevant research.
4. Propose content or design improvements.
5. Discuss alternatives and trade-offs.
6. Obtain approval.
7. Implement the approved changes.
8. Test the implementation.
9. Review the result on localhost.
10. Record progress and verification results.

Do not expand the implementation scope without discussion.

### 7.2 HTML Design Prototypes

Meaningful visual enhancements must be demonstrated using working HTML prototypes before implementation.

Prototypes may include HTML, CSS and JavaScript to demonstrate:

- Layout.
- Typography.
- Content hierarchy.
- Responsive behavior.
- Hover and touch interactions.
- Animations and transitions.
- Dark and light themes.

Static images alone are not sufficient substitutes for interactive design prototypes.

Prototypes must remain separate from the application implementation until approved.

Prototype code is exploratory and does not automatically become production code.

### 7.3 Content Approval

Substantial content changes must be:

- Researched.
- Drafted.
- Reviewed for factual accuracy.
- Discussed and refined.
- Approved before final integration.

Company-specific claims must be verified.

### 7.4 Implementation Principles

- Preserve approved behavior and design decisions.
- Follow existing repository conventions.
- Prefer simple and maintainable solutions.
- Reuse existing components and dependencies where appropriate.
- Avoid unnecessary abstractions.
- Keep public website changes isolated from the internal portal.
- Verify changes before declaring completion.

### 7.5 Change Management

New requirements or significant changes must be recorded in this milestone.

Previously approved decisions may be revised when new evidence or requirements justify the change.

Superseded decisions must not remain active requirements.

## 8. Implementation Phases

### Phase 1.0 — Repository and Engineering Preparation

**Status:** Completed (2026-12-20)

#### Objective

Establish the approved developer-branch workflow, preserve existing local work, align agent instructions and documentation, and verify that the development environment is ready before Phase 1.

#### Approved branch and review workflow

```text
main (production)
  └── dev (Bourhan's global integration branch; no direct implementation)
       └── abdallah-dev (personal integration branch)
            ├── chore/phase-1-0-repository-preparation (this task)
            └── future task branches (created from abdallah-dev)
```

Work happens on task branches. Following authorized local integration, Bourhan reviews `abdallah-dev`, requests corrections or approves its merge into `dev`. There is no mandatory pull request workflow. Commit, push, merge, deployment, release and branch deletion require separate explicit authorization; creation of a task branch alone grants none.

#### Preparation tasks

- [x] Inspect current repository rules, Markab's relevant reusable principles, and BHA Tech's documented conventions.
- [x] Verify local `dev` matches the existing `origin/dev` reference at the time of inspection.
- [x] Create `abdallah-dev` from `dev` without modifying shared `dev`.
- [x] Create and switch to the Phase 1.0 task branch from `abdallah-dev`.
- [x] Preserve existing uncommitted Vite configuration and documentation changes.
- [x] Verify relocated database documentation matches the original tracked content.
- [x] Create root `AGENTS.md` with BHA-specific rules and approval boundaries.
- [x] Align existing Cursor repository rules without duplicating technical guidance.
- [x] Standardize the milestone directory to `docs/development-milestones/`.
- [x] Correct database documentation links and add milestone/rules references in `README.md`.
- [x] Confirm package scripts, Node/npm prerequisites, local preview and test tooling.
- [x] Run applicable non-destructive automated verification and inspect the final diff.
- [x] Record results, limitations and outstanding Git authorization steps.

#### Acceptance criteria

- Shared `dev` and personal `abdallah-dev` retain the verified base commit, with no unapproved commits, pushes or merges.
- The preparation task branch contains all prior local changes and the approved documentation/rule updates.
- The milestone and agent instructions consistently enforce the no-direct-`dev`, no-PR branch workflow.
- Existing Cursor conventions and relevant skills remain usable; relocated documentation links resolve.
- Verification commands, results and limitations are recorded.
- No landing-page design or finance-portal implementation has started in this phase.

#### Verification record — 2026-12-20

- **Git:** Verified local `dev` and the existing `origin/dev` reference at `4a1ab6c`. Created `abdallah-dev` and `chore/phase-1-0-repository-preparation` locally at that same base; pre-existing uncommitted changes remained present on the task branch. No remote fetch was required for this local comparison.
- **Document preservation:** Both files relocated from `doc/db/` to `docs/db/` match their original tracked versions by SHA-256. The previously modified Vite Tunnel configuration was not edited.
- **Rules/docs:** Created root `AGENTS.md`, aligned `.cursor/rules/repository.mdc`, corrected `README.md` documentation paths, and standardized the milestone directory.
- **Tooling:** Node.js v24.22.3, npm v11.19.1; localhost `http://127.0.0.1:5173/` responded HTTP 200; the existing `cloudflared` tunnel process was observed. Chrome was available for Playwright; Microsoft Edge was not found.
- **Validation:** `npm run lint` passed; `npm test` passed (2 tests); `BROWSER_CHANNEL=chrome npm run test:browser` passed (27 tests).
- **Environment repair:** Initial `npm run typecheck` and `npm run build` failed due to absent/out-of-date generated Prisma Client types. `npm run db:generate` regenerated local dependency artifacts without database migration. Repeated `npm run typecheck` and `npm run build` both passed.
- **Known limitations:** `git diff --check` reports pre-existing trailing whitespace in the user-modified `bha-app/vite.config.ts` (not touched in this phase). The public Quick Tunnel is still active, and Vite's existing `/api` proxy requires exposure review before sharing the tunnel URL externally. No live remote Git branch, public URL reachability, physical-device UX or production deployment was verified.
- **Authorization:** No staging, commit, push, PR, merge, branch deletion, production change or deployment performed. The work remains uncommitted on the task branch; integrating it into `abdallah-dev` requires separate explicit authorization.

**Result:** Preparation completed locally, with the documented pre-existing whitespace issue and public preview caveat. Phase 1 website investigation remains pending.

---

### Phase 1 — Baseline and Structural Improvements

**Status:** Completed. Abdallah accepted the implementation and verification.

#### Objective

Establish a reliable baseline and implement the agreed homepage structure.

#### Tasks

- [x] Inspect the current public website implementation.
- [x] Verify the local working branch and repository status.
- [x] Review existing marketing components, styles and assets.
- [x] Establish desktop, tablet and mobile baseline observations.
- [x] Review existing dark and light themes.
- [x] Establish initial accessibility and performance observations.
- [x] Move About Us before Contact Us.
- [x] Update the navigation order.
- [x] Add How We Work to the navigation.
- [x] Verify section anchors and active-section behavior.
- [x] Verify that structural changes do not introduce regressions.

#### Acceptance Criteria

- [x] Homepage sections follow the agreed order.
- [x] Navigation reflects the new structure.
- [x] Section links and scrolling behavior work correctly.
- [x] Existing functionality remains intact.
- [x] Baseline observations are documented.


#### Verified baseline for review

Source baseline is commit `78a78c3`. The public routes `/`, `/privacy`, and `/terms` use `MarketingShell` via `AppRoutes.tsx`. The shell owns the header, footer, intro, hash scrolling and back-to-top behavior. `HomePage.tsx` composes sections from `features/marketing/sections`. Typed content is in `features/marketing/data/{marketing,products}.ts`. Feature components and hooks own the gallery, contact form and artwork. React Router owns routes, GSAP owns motion, and Three.js powers the optional viewer. Keep this work in `bha-app`, preserving `bha-shared` contracts and the separate server and portal boundaries. Public CSS is split across `theme.css`, `shell.css`, `marketing.css`, `hero.css`, `viewer.css`, `product.css` and `legal.css`. Theme tokens sit under the marketing shell. Geist and JetBrains Mono are self-hosted. Blender artwork is maintained separately from the WebP renders and GLB shipped to browsers.

| Area and classification | Evidence, impact and recommended phase |
|---|---|
| Structure and navigation — confirmed gap against approved order, medium | `HomePage.tsx` renders Hero → About → Products → Services → How We Work → Contact. Header and footer share `shell/navigation.ts`. How We Work has no entry or anchor in `ProcessSection.tsx`, so it cannot be selected or tracked by the navbar today. Phase 1 should close this gap. |
| Anchors and keyboard — verified baseline | `Navbar.tsx` derives active state from the ordered DOM sections marked `data-nav-section` on scroll and resize. `HashScrollManager.tsx` focuses the target and scrolls it into view after the mobile menu releases the page. Browser tests verified keyboard navigation, menu closure and back-to-top behavior. Direct `/#services` focused Services and set the current link in all 12 preview runs. Preserve this behavior in Phase 1. |
| Responsive, themes and accessibility — verified within coverage | Headless Chrome production preview at 320, 375, 390, 768, 1024 and 1440 CSS px, height 900, both actual themes, reduced motion. Document scroll width matched viewport width in all 12 runs. Browser tests separately verified saved theme across reload, mobile keyboard operation, desktop focus, zoom reflow and axe in both themes. These checks do not certify every control, clipping condition, contrast pairing or assistive technology. Carry device and broader accessibility coverage into Phase 6. |
| Hero and intro — verified behavior and performance opportunity, medium | `SiteIntro.tsx` animates a timed counter, independent of network progress, with a 3.2 s fallback. Skip, Escape, direct hashes and reduced motion are covered. `CoreArtwork.tsx` keeps motion pausable, uses intersection visibility and reverts GSAP media contexts. `CoreViewer.tsx` imports the scene on demand and releases it on close. Three.js controls, focus restoration and failed-model fallback passed browser tests. Measure perceived blocking and low-power devices in Phases 2.1 and 6. |
| Product, services and process — verified behavior | `ProductDeck.tsx` and `useProductGallery.ts` provide autoplay, pause, dots and swipe. Tests covered these and verified live versus illustrative products. Services disclosures passed keyboard and preselection checks. `ProcessSection.tsx` uses a once-only GSAP scroll trigger for the ordered track and a reduced-motion condition. Its full visual animation was inspected in source. Preserve interactions in Phase 1 and revisit presentation in Phase 2. |
| Team, contact and legal — verified behavior and expected limitations | Team details and public footer links passed browser checks. Portraits are lazy loaded by `AboutSection.tsx`. Validation, retained input and service preselection passed. `api/contact.ts` requires `VITE_API_BASE_URL` and actual delivery is intentionally outside this baseline. No real inquiry was sent. Privacy and Terms routes passed direct navigation. They remain drafts for Phase 3. |
| Transfer size — measured optimization candidates, medium | Production build reports entry JS 373.04 kB / 113.40 kB gzip, GSAP 112.78 / 44.34, CSS 52.31 / 12.28, and the optional scene plus Three.js chunks 641.89 / 161.34 combined. Three eager hero WebPs total 435,686 bytes. The GLB is 753,132 bytes and stayed unloaded in the preview matrix. Bourhan’s lazy PNG is 1,535,566 bytes. Prioritize measuring the intro, eager imagery and portrait transfer on constrained devices in Phase 6. Size identifies likely costs and does not establish a production bottleneck. |

#### Verification evidence

- `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build` completed successfully. Vitest passed 2 tests in one file. The build transformed 1,722 modules.
- Default `BROWSER_CHANNEL=chrome npm run test:browser` could not start its configured server in the sandbox. Retried using `PREVIEW_URL=http://127.0.0.1:5194 BROWSER_CHANNEL=chrome npm run test:browser` on a dedicated Vite instance with contact delivery disabled. **27 passed**. Portal cases used mocked responses and exercised no persistent data.
- Headless Chrome production preview on loopback, fresh contexts, no CPU or bandwidth throttling, direct Services hash and reduced motion. DOMContentLoaded was 40–56 ms and load event 40–56 ms across the 12 samples. These are local navigation timings, not field metrics, LCP or normal intro duration.
- Supporting full-page screenshots are local temporary files at `/tmp/bha-phase1-{dark,light}-{375,1440}.png`. Physical devices, touch hardware, assistive technology and production network performance remain unverified.

#### Approved structural approach

1. In `HomePage.tsx`, move About immediately after How We Work and before Contact. Keep the existing section components, ids and content.
2. In `ProcessSection.tsx`, add a unique `process` id, `data-nav-section`, and `tabIndex={-1}`, matching its siblings. In `shell/navigation.ts`, reorder entries to Home, Products, Services, How We Work, About, Contact. The header and footer derive links from this list. Review the extra item at the desktop breakpoint and in the mobile menu before changing layout.
3. Update navigation expectations in `navigation.spec.ts` and any affected footer expectations in `content.spec.ts`. Verify all old hashes plus the new hash, direct loads and navigation from both legal pages, keyboard focus and the next Tab stop, Escape and mobile closure, scroll-based current state, reduced motion and back/forward history. Recheck both themes at 320 px and around 1024 px for wrapping, clipping and header overlap. Verify existing gallery, services, team, viewer, form and legal behavior using the browser suite.


#### Structural implementation and verification

- The homepage now follows Home (hero), Products, Services, How We Work, About, Contact. How We Work uses the focusable `#process` anchor and the same scroll tracking convention as the other sections. Desktop and mobile headers and the footer use the shared navigation list. The footer continues to provide Home via its existing Back to top link. The added item required no CSS changes.
- `npm run lint`, `npm run typecheck`, `npm test` (2 passed), and `VITE_API_BASE_URL= npm run build` passed.
- `PREVIEW_URL=http://127.0.0.1:5197 BROWSER_CHANNEL=chrome npm run test:browser -- --output=/tmp/bha-phase1-final-browser-artifacts` passed all 29 tests. The initial browser run passed 28 of 29. Its mobile order assertion also selected the separate project CTA. Scope was corrected to section links before rerunning the complete suite.
- Regression coverage verifies homepage and navigation order, existing hashes, direct `/#process`, navigation from Privacy and Terms, back and forward history, focus and the subsequent Tab, scroll-based current state, mobile menu closure and Escape, reduced motion, and existing interactions. Both themes passed desktop axe scans and the viewport matrix at 320, 375, 390, 600, 768, 1023, 1024, 1025 and 1440 px. It checks document overflow and desktop header spacing and link wrapping.
- Reviewed production preview screenshots of the light header at 1024 px and the open dark mobile menu at 375 px. Links were visible, in order and free of overlap in the captures. Evidence is in `/tmp/bha-phase1-implemented-light-1024.png` and `/tmp/bha-phase1-implemented-dark-375.png`.
- Physical devices, other browsers and assistive technology were outside this run. Inquiry delivery was disabled for local verification. Baseline findings assigned to later phases remain open.

---

### Phase 2 — Existing Section Design and Content Enhancement

**Status:** Phases 2.1–2.7 are implemented and Contact and Footer refinements are visually accepted. Abdallah’s final portrait remains a pending asset.

#### Objective

Enhance the existing website sections without introducing unnecessary additional sections.

Each subsection must follow the research, prototype, approval, implementation and verification workflow where applicable.

#### Phase 2.1 — Navigation and Hero

**Status:** Completed. Abdallah accepted the visual implementation. The defensive fallback was restored and regression checks passed.

- **Approved headline:** We turn business problems into software.
- **Approved description:** From everyday operations to ambitious digital products, we design and develop software around real business needs.
- **CTA hierarchy:** Start a project → `#contact`, Explore our services → `#services`, Scroll to explore → `#products`. The desktop and mobile project CTAs match the hero. Desktop spacing tightens near the breakpoint so the longer label stays on one line. The logo, menu, theme switcher, section order and scroll behavior are preserved.
- **Metadata:** BHA Tech — Software Development Company. Description: BHA Tech is a software development company in Lebanon. We turn business problems and ideas into custom software and digital products. Both initial HTML and the homepage route use the approved values.
- **Historical Phase 2.1 intro (superseded by the restoration below):** Abdallah selected Option 3 — Seamless transition in `bha-intro-animation-v2.html`. The site uses its shared logo lockup in a scoped GSAP timeline. The centered logo holds for 312 ms, then moves into the navbar position by 1.3 s. The veil fades from 430 ms to 1.28 s. The counter and progress bar were removed. At the time, this superseded the percentage-based introduction. A 3.2 s defensive timeout releases the page if the timeline stalls and is cleared on dismissal. Skip, Escape, reduced motion, direct hash bypass and focus restoration remain available. Resizing during the intro releases the page. The original layered art, motion, viewer and deferred Three.js loading remain in place.
- **Verification:** `npm run lint`, `npm run typecheck`, `npm test` (2 passed), and `VITE_API_BASE_URL= npm run build` passed. `PREVIEW_URL=http://127.0.0.1:5199 BROWSER_CHANNEL=chrome npm run test:browser` passed all 31 tests, including intro cleanup in both themes, CTA destinations, responsive layout and accessibility, and deferred viewer loading. The separate localhost server had inquiry delivery disabled.
- **Visual evidence:** Production-preview screenshots and short WebM recordings are in `/tmp/bha-phase21-review/` for dark desktop (1440 px) and light mobile (390 px). In both recordings the moving lockup had the same width as the navbar lockup and landed within 1 CSS px of its center on the last sampled frame.
- **Limitations:** Browser verification used headless Chrome. Physical devices, other browser engines, assistive technology and live inquiry delivery were not verified. Phase 2.2 verification is recorded below.

##### Introduction restoration

**Status:** Completed and visually accepted by Abdallah.

- Bourhan requested the original introduction from `d5c5a58`. Restored `SiteIntro.tsx` and the intro-specific block of `shell.css` verbatim. The centered BHA mark, percentage and bar, overlay fade and staggered headline, copy, sculpture and navbar entrances use the original GSAP timeline, timing and easing. The percentage measures animation progress.
- `MarketingShell.tsx` plays the intro only when mounted on a hashless homepage with motion enabled and a Navigation Timing entry of type `navigate`. Normal and hard reloads, history traversal, direct hashes and reduced motion bypass the overlay. An unavailable entry also bypasses it. New tabs can play the intro independently. Playback uses no storage.
- The original Skip, Escape, 3.2-second fallback, focus restoration and GSAP cleanup remain in place. The approved copy, CTA destinations, metadata, navigation, theme, artwork and Products implementation remain intact.
- Lint, typecheck, 2 unit tests, production build and the complete Chrome suite (40 tests) passed. Coverage includes the original counter and overlay, normal and cache-bypassing reloads, new tabs, direct hashes, section navigation, Skip and Escape, reduced motion, missing timing, a forced animation stall, focus restoration and the existing hero and Products checks.
- Chrome recordings show the introduction and dismissal in both themes at 390 and 1440 px. Local evidence is in `/tmp/bha-intro-restoration-review/`. Physical devices and other browser engines were outside verification.

#### Phase 2.2 — Our Products

**Status:** Completed. Abdallah accepted the Products changes and final CTA alignment correction.

- Shabakat now shows **Live product**, the approved electricity billing and customer management heading and description, and six approved features. Explore Shabakat keeps its destination at `https://shabakatlb.com`.
- All three cards use a slightly larger identifier and orange accent, 16 px checklist text with 24 px line height, checks aligned to the first line, and larger status labels. Shiftline and Parcelway retain their existing concept status and copy. Selection panel, detail card, gallery motion, autoplay, swipe, controls and keyboard behavior use the existing implementation.
- Lint, typecheck, 2 unit tests and the production build passed. The complete Chrome suite passed **31 tests** on a separate loopback server with inquiry delivery disabled. The catalog regression checks the approved Shabakat content, CTA destination and concept cards. Existing tests cover gallery controls, autoplay, swiping, keyboard input, reduced motion and wider landing-page behavior.
- **CTA alignment correction:** The GSAP entrance and the button CSS transition both affected the link transform, leaving up to 22 px of horizontal offset after the card settled. Animate a wrapper and leave the link responsible for its hover transform. Lint, typecheck and the full Chrome suite passed after the fix (35 tests). The new matrix checks normal and cache-bypassing refresh, direct Products links, autoplay and manual selection in both themes at 390 and 1440 px.
- Checked all three cards at 320, 390, 899, 900, 1024 and 1440 px in light and dark themes on the existing localhost server. Text fit, check icons aligned and the document had no horizontal overflow. Desktop and mobile screenshots from both themes are in `/tmp/bha-phase22-review/`.
- Browser checks used headless Chrome and simulated viewports. The external CTA destination was checked from the rendered link. Physical devices, other browser engines and live inquiry delivery were outside verification. Product imagery, demonstrations, pages and Phase 2.3 remain outside this change.

#### Phase 2.3 — Services

**Status:** Completed. Abdallah accepted the visual implementation and functionality.

- Abdallah approved the original “What we build.” heading, the supporting description, and all seven revised titles and descriptions. The approved copy is in `marketing.ts`. Service identifiers and inquiry values are unchanged. The contact form uses the new labels with the existing values.
- The CTA is now **Discuss your project**, with 16 px text and the existing 44 px minimum interaction height. The desktop sticky heading and coil, mobile layout, row numbering, separators, fonts, colors and GSAP entrances remain in place.
- Reproduced the original collapse at zero height with its native content visibility already hidden on the first frame. A double-click also selected text in a trigger. The corrected shared CSS transitions height and defers content hiding until the collapse completes. Pointer opening retains 320 ms with the existing ease curve. Pointer closing uses 400 ms with the same curve to provide a smoother exit while the description and CTA are progressively clipped. Keyboard focus and reduced motion bypass the animated height change. Selection is disabled on summaries only.
- The first service starts expanded. Native named disclosures keep at most one open, allow the current service to close, and handle interrupted transitions without component state or timers.
- Lint, typecheck, two unit tests, production build and the complete local Chrome suite (43 tests) passed. Regression tests cover all approved copy, keyboard interaction, default opening, exclusive disclosure, collapse frames, rapid changes, text selection and all seven contact mappings.
- Chrome visual checks at 390, 768 and 1440 px in both themes showed readable wrapping and no horizontal overflow. Screenshots and desktop/mobile interaction recordings are under `/tmp/bha-phase23-review/`. Other browser engines, physical devices and assistive technology were outside this run. Phase 2.4 has not started.

#### Phase 2.4 — How We Work

**Status:** Completed. Abdallah visually accepted the updated timeline. The recorded verification includes all 44 passing Chrome tests.

- Abdallah approved a copy-only update. The four stage titles are Discover, Plan, Build and Deliver. The exact approved descriptions are in `marketing.ts`. “Our process” and “How we work.” remain the kicker and heading, with no additional section description.
- Timeline markup, styling, responsive grid, numbering, connecting lines, GSAP reveal, reduced motion and navigation were preserved.
- Lint, typecheck, 2 unit tests, the production build and all 44 Chrome browser tests passed. The suite asserts the exact copy, direct hash focus, reduced-motion rendering and single-line headings at nine viewport widths from 320 to 1440 px in both themes.
- The localhost visual review verified the scroll reveal, single-line headings, wrapping and no horizontal overflow at 390, 768 and 1440 px in both themes. Screenshots are in `/tmp/bha-phase24-review/`. Physical devices and other browser engines were outside this run.

#### Phase 2.5 — About Us and Team

**Design preparation:** Completed. Abdallah accepted the final standalone HTML prototype as a design reference.

**Production implementation:** Completed. Abdallah accepted the final About section and refined carousel for integration. Abdallah’s final portrait remains an open asset item.

**Final prototype:** `/home/ahdevworker03/Downloads/bha-about-design-concepts.html`

**Approved decisions**

- Use Concept A’s editorial composition as one unified About section, with the company introduction as the lead and Mission, Why BHA Tech, and Our Team as subordinate groups.
- Preserve the exact approved customer-oriented copy in the prototype, the clear heading hierarchy, refined spacing, and subtle separators.
- Use a rotating rectangular portrait carousel with perspective, a prominent active portrait, and two recessed secondary portraits. Preserve founder names and roles, and synchronize the active portrait with the member information.
- Provide deliberate hover, touch, and keyboard controls, reduced-motion support, and dark and light themes. Keep operation user initiated.

**Production requirements and refinements**

- Refine the spacing and alignment for the actual site. Improve portrait proportions, secondary portrait visibility, rotation and transition quality, and composition across desktop, tablet, and mobile.
- Improve accessibility and interaction behavior, including visible focus, keyboard navigation, touch targets, and motion preferences. Validate those behaviors in the production implementation.
- Integrate with the existing BHA design tokens, typography, and component conventions. Use the prototype to guide the result while adapting it to the production layout.
- **Pending asset:** Abdallah’s production portrait. The prototype uses a neutral placeholder. Preserve existing portraits until separately approved changes are available.
- The standalone reference was checked in offline Chrome in both themes at 320, 390, 768, and 1440 px. Touch was simulated. These checks do not establish production verification.

**Implementation**

- The approved copy is rendered in one named About section. A shared editorial rail aligns the content groups on desktop. The rail stacks at narrower widths, and the customer benefits flow from two columns to one on mobile.
- The founder carousel uses the original lazy-loaded portraits and the existing missing-photo fallback. CSS turns the three upright portraits around a shared vertical axis over 600 ms. A wider spread exposes more of the rear portraits than the prototype. The selected member, role and count update together. Pointer hover requires deliberate movement and a 240 ms dwell. Direct selection, arrows, keyboard and touch are available. Reduced motion disables the transition, and the carousel has no autoplay.
- Verified desktop, tablet and mobile composition at 1440, 768 and 390 px in light and dark Chrome. Measured the active desktop portrait at about 318 px and the rear hit areas at 56 CSS px or wider in the sampled views. Frame sampling verified that portraits remained upright while rotating. Screenshots and an interaction recording are in `/tmp/bha-phase25-review/`.
- Lint, typecheck, two unit tests, production build, and all 48 Chrome browser tests passed. The browser checks cover exact approved copy, direct About navigation, wraparound, member synchronization, hover, touch selection, keyboard, rapid turns, reduced motion, and responsive overflow. Tab from How We Work now reaches the founder controls before the contact form.
- **Final carousel refinement:** Abdallah visually accepted the company introduction, Mission, Why BHA Tech, and editorial layout. The earlier straight-on rear portraits overlapped the foreground because their horizontal travel was limited by the circular radius and perspective. Widened the horizontal rotation path, counter-scaled portraits to preserve foreground dimensions, and added 11° of opposing rear yaw without tilting the portraits. Moved the caption closer and increased name prominence. The 600 ms transition and input behavior remain unchanged. At 390, 768, and 1440 px, both themes showed 59, 76–77, and 96–97 CSS px of exposed rear hit area respectively, without resting clipping or horizontal overflow. Frame sampling verified no roll during rotation. Lint, typecheck, 2 unit tests, build, and all 48 Chrome browser tests passed after refinement. Screenshots and recording are in `/tmp/bha-phase25-refinement/`.
- Abdallah’s final portrait remains pending. Touch was simulated; physical devices, assistive technology and other browser engines were outside this run. Abdallah accepted the refined production design. The placeholder remains until the final portrait is supplied.

#### Phase 2.6 — Contact Us

- [x] Confirm available official contact information.
- [x] Evaluate useful communication channels.
- [x] Review the existing inquiry form and submission behavior.
- [x] Design the direct-contact and inquiry-form layout.
- [x] Refine the About-to-Contact transition using the measured baseline.
- [x] Review required-field indicators and validation feedback.
- [x] Abdallah approved direct implementation and waived the standalone prototype.
- [x] Implement approved contact enhancements.
- [x] Verify contact links, form behavior and responsiveness.

**Baseline before implementation approval**

> Refine the About-to-Contact transition in the Contact prototype. Both sections use `.section-space` and share the page background without a boundary rule. Chrome measured 72 px of padding on each side at 390 and 768 px (144 px combined) and about 118 px on each side at 1440 px (236 px combined), in both themes. Other major transitions use the existing `--color-line` border and/or a surface change. Evaluate one subtle 1 px Contact top rule using that token and a shorter Contact top inset, starting at half the shared section spacing. Preserve the approved About layout and Contact bottom spacing. Verify the scroll transition and `/#contact` in both themes before implementation approval.

**Implementation**

- The approved introduction leads to email and WhatsApp links. Their destinations are also available in the form notice. The desktop columns stack on smaller screens, and the decorative plane was removed to give the contact information priority.
- With `VITE_API_BASE_URL` unset, the notice links to both direct channels and Send Inquiry is disabled. Entries remain editable. A configured base still uses the existing validation, service prefilling, consent, and `POST /api/contact` contract.
- One 1 px `--color-line` border marks Contact. Its top padding is half the shared section spacing. About's bottom padding and Contact's bottom padding continue to use the shared spacing. This implements the transition discussed in the baseline above.

**Verification**

- Lint, workspace typecheck, 2 unit tests, production build with `VITE_API_BASE_URL` unset, and `git diff --check` passed. All 51 Chrome tests passed against the local production preview, with the configured contact case using a separate Vite instance and intercepted requests. Coverage includes exact links and copy, service prefilling, keyboard focus, validation announcements, disabled submission without a request, and mocked loading, failure, retry and success.
- Both themes passed direct `/#contact` navigation and layout checks at 320, 390, 768 and 1440 px. Contact starts after the About section with a 1 px rule and 36 px of top padding at the first three widths, rising to about 59 px at 1440 px. About's bottom padding stayed at 72 px and about 118 px respectively. The Chrome suite also ran axe scans in both themes.
- Desktop and mobile screenshots are in `/tmp/bha-phase26-review.igFYFa/`. Delivery verification used mock requests. Physical devices and screen readers were outside this run. Abdallah's visual review is pending.

**Visual refinement**

- The direct channels now have a group label, larger full-row links, a WhatsApp icon, and small diagonal arrows. The form has its own heading, explicit optional labels, aligned controls, clearer focus outlines, and a wider primary action when delivery is configured. The unavailable notice sits before the fields, with direct alternatives and a disabled send action.
- Reviewed the refined composition in both themes at 390, 768, and 1440 px. The form stacks below the contact details at 390 and 768 px and sits alongside them at 1440 px. Screenshots are in `/tmp/bha-phase26-refined-review/`.
- Lint, typecheck, 2 unit tests, production build, and `git diff --check` passed. The full Chrome run passed 48 cases and exposed three selectors that matched both the new form heading and the textarea. After scoping them to the textbox, all five Contact tests passed on the production preview before the full rerun was interrupted. The standalone Chrome Contact suite then passed all five cases. Requests used local mocks.

**Approved Concept A**

- Abdallah approved Concept A in `~/Downloads/bha-contact-design-concepts.html`. Production now uses two bordered, full-card contact links alongside the form, a rule beneath the form heading, and an inline availability message. The cards sit side by side at tablet width and stack on mobile. The About transition, approved destinations, and form delivery behavior are preserved.
- Lint, workspace typecheck, 2 unit tests, the production build, all 51 Chrome tests, and `git diff --check` passed. Contact was reviewed at 390, 768, and 1440 px in both themes. Configured delivery used intercepted requests. Screenshots are in `/tmp/bha-concept-a-review.xYyxGe/`. Abdallah’s visual review is recorded with the final Contact and Footer refinement acceptance.

#### Phase 2.7 — Footer

- [x] Review existing footer content and design.
- [x] Preserve the existing Explore links and destinations.
- [x] Add approved contact and social information.
- [x] Verify legal page links.
- [x] Implement approved visual improvements.
- [x] Verify responsiveness and theme consistency.

Abdallah approved direct implementation. The upper footer groups BHA Tech, Explore, and Connect, with three desktop columns and reflow at smaller widths. Connect uses the shared email and WhatsApp details and the approved LinkedIn destination. The original wordmark, Back to top, copyright, and legal links are preserved.

Chrome verified the footer at 390, 768 and 1440 px in both themes, the exact link destinations, keyboard focus, the legal links, and Back to top. Desktop and mobile screenshots are in `/tmp/bha-footer-legal-review.Cs3too/`.

**Final design refinement.** Abdallah approved `~/Downloads/bha-footer-concepts.html` as the design reference. The production footer uses the reference’s editorial grouping with BHA section labels, a larger company statement, and icon-led contact rows. A ruled band frames the original vector wordmark, and Back to top sits with the legal links and copyright. The grid keeps three desktop columns, gives the company statement a full tablet row, and stacks the groups on mobile.

Lint, workspace typecheck, 2 unit tests, production build, all 54 Chrome tests, and `git diff --check` passed. Footer checks verified link destinations, keyboard focus, legal navigation, Back to top, logo alignment, and reflow at 390, 768, and 1440 px in both themes. Screenshots are in `/tmp/bha-final-footer.9rUdcB/`. Verification used simulated Chrome viewports. Abdallah’s visual review is recorded with the final Contact and Footer refinement acceptance.

#### Pending refinements from Abdallah's visual review — 2026-12-21

**Observed in desktop, tablet, and mobile review.** Orange horizontal rules appeared at the About–Contact and Contact–Footer transitions. The small editorial labels, product identifiers, and Footer communication text need more prominence. At smaller widths, editorial alignment varies by section, the Contact email wraps awkwardly, and the Footer groups and lower links need tighter alignment. Mobile menu dismissal, scrolling, and navigation state need further review.

**Approved refinement direction.** Implementation awaits separate authorization.

- **Design consistency.** Remove the orange rules at both transitions while preserving alternating section backgrounds and appropriate neutral separators. Trace the source of the orange lines, including whether they appear as part of keyboard focus, and preserve visible focus. Inspect shared components and CSS before slightly increasing the three-bar label sizes in Hero, Products, Services, Process, About and its subsections, Contact, and Footer. Slightly increase small product identifiers, including Shabakat.
- **Footer communication rows.** Preserve the approved desktop composition. Slightly increase the Email, WhatsApp, and LinkedIn typography and ensure the entire row is clickable. On hover, turn the label orange while keeping contact details neutral. Remove unnecessary underlining and provide a subtle hover background, smooth transitions, and visible keyboard focus.
- **Tablet and mobile alignment.** Review Products, Services, How We Work, About, Contact, and Footer individually. Center editorial headings, descriptions, and other suitable content while preserving the centered Hero. Keep form labels, input text, and functional controls left-aligned where appropriate. Scope alignment to individual sections and components.
- **Mobile Contact.** Center the introduction and direct communication presentation. Keep the full email address on one line at standard mobile widths where practical. At narrower widths, allow a readable wrap that avoids horizontal overflow. Preserve functional form alignment.
- **Mobile Footer.** Center the company, navigation, and communication groups. Remove redundant horizontal separators, refine communication typography and spacing, align the copyright and legal links, and integrate Back to top. Preserve the original oversized BHA TECH logo.

**Pending navigation investigation.** Trace the mobile menu close, scroll, and focus sequence and determine how the active indicator is set. The target behavior is smooth menu dismissal and scrolling to the selected section, with the correct fixed-header offset and active indicator. Preserve URL hashes, focus behavior, and reduced-motion support. Verify navigation from the homepage and both legal pages.

**Verification for eventual implementation.** Check both themes at 320, 360, 390, 430, 768, 1024, 1280, 1440, and 1920 CSS px. Cover navigation, typography, alignment, wrapping, hover, keyboard focus, accessibility, and horizontal overflow. Run lint, workspace typecheck, unit tests, production build, the Chrome browser suite, and `git diff --check`.

**Implementation for final visual review.** Abdallah authorized the visual and responsive refinements. The About and Contact focus indication now appears on their headings. The neutral section borders and alternating surfaces are preserved. Shared kicker and product identifier sizes increased. Footer communication rows use larger type and a subtle interaction surface, with an accent label and neutral contact details. Scoped responsive rules center editorial content and the mobile Footer while preserving form and control alignment. The mobile menu animates out with its links inert, releases the page before moving focus, and uses a fixed-header scroll offset. The active indicator follows the section just below the header. Reduced motion continues to disable animation.

**Verification results.** Lint, workspace typecheck, 2 unit tests, production build, all 55 Chrome tests, and `git diff --check` passed. Chrome checked both themes at all nine requested widths, including horizontal overflow, keyboard navigation, and desktop accessibility scans. Added regressions verify a single-line email address at 390 px and mobile navigation from the homepage, Privacy Policy, and Terms of Use, including focus, URL, header offset, and active indicator with motion enabled and reduced. Complete Contact and Footer screenshots at 390, 768, and 1440 px are in `/tmp/bha-final-landing.K6VEmu/`. Verification used simulated Chrome viewports. Abdallah's final visual review is pending.

**Final visual acceptance and Footer adjustments — 2026-12-21.** Abdallah visually approved the landing page refinements. The Footer adds `@bhasolution` beneath LinkedIn in the same secondary-detail style as the other channels. Connect titles now use an animated orange underline consistent with Explore hover; secondary contact details stay neutral and unadorned. Entire rows remain clickable and keyboard-focusable. Lint, workspace typecheck, five targeted Chrome checks (including destinations, keyboard focus, and hover consistency at 390 and 1440 px in both themes), and `git diff --check` passed. The browser checks ran at simulated viewports.

#### Final targeted refinements — visually accepted

- Contact links used rectangular corners and the email wrapped at 320 and 360 px. Both links now use the Hero CTA radius with content-sized padding. In narrow columns the detail spans the row beneath the icon, title and arrow.
- Centering each Connect row independently staggered the icons and text. The centered list now aligns rows to a common start below 900 px. LinkedIn retains `@bhasolution`. Explore previously used a static underline. It now shares the animated underline with Connect titles while secondary details remain neutral.
- Hidden grid panels stretched shorter products to Shabakat’s height despite zero minimum height. At 430 px Parcelway went from 609 to 353 px including borders. Below 900 px only the active panel sizes the grid. GSAP eases the stage from the outgoing height and clears the inline height afterward. Reduced motion skips the tween. Desktop sizing is unchanged.

Chrome checked all three products, alignment, single-line email and overflow at 320, 360, 390, 430, 768, 1024 and 1440 px in both themes. Lint, workspace typecheck, two unit tests, production build and all 61 Chrome tests passed. After expanding hover and keyboard coverage, all 17 Footer/legal tests passed. `git diff --check` passed. Before and after screenshots from simulated Chrome viewports are in `/tmp/bha-target/`.

Abdallah clarified that the three Connect titles themselves should center on narrow mobile. The title blocks now center above their details, with icons aligned to a common left edge. A focused regression checks title centers at 320, 360, 390 and 430 px in both themes. All 14 focused Footer hover and alignment checks pass.

#### Section label and Footer refinement — visually accepted

Shared marketing section kickers now use Geist at 14 px, semibold, with reduced tracking. The individual product identifier uses the same rule. Footer Connect separators and hover backgrounds were removed. On smaller layouts the icon remains alongside the centered title and the detail sits below, with larger icons and added vertical spacing. Destinations and title hover and focus styling are preserved.

Lint, workspace typecheck, two unit tests, production build, all 71 Chrome tests and `git diff --check` passed. The responsive suite covers both themes and the nine requested widths, and the Footer suite exercises hover and keyboard focus. Simulated Chrome Footer screenshots at 390, 768 and 1440 px in both themes are under `artifacts/playwright/footer-legal-Footer-and-legal-drafts-fit-in-{dark,light}-mode/`. Physical device verification remains pending. Abdallah visually accepted the refinements.

#### Separate development tooling investigation — Cloudflare Quick Tunnel

This is a historical record. The repository tunnel runner was removed. See the [README](../../README.md#start-locally) for the manual command.

**Observed.** Restarting Quick Tunnel generates a new hostname and currently requires a manual update to Vite's `allowedHosts` configuration. The earlier repository preparation record also flagged possible exposure through Vite's `/api` proxy.

**Implementation.** The tunnel defaults to port 5174 and accepts a `BHA_TUNNEL_PORT` override. Normal development defaults to port 5173. `npm run dev:tunnel` passes the generated hostname through Vite’s exact host environment variable. The runner owns the loopback port before starting cloudflared and keeps it until cloudflared exits. The listener returns 503 until Vite is ready. Tunnel mode disables the local API proxy and narrows Vite’s file allowlist. Normal development retains its API proxy.

**Final exposure review.** Requests to the live tunnel’s local origin with the assigned Host header returned HTML for `/`, `/login`, `/portal`, and `/api/health`. The API path returned the SPA shell. A frontend route module and the Vite client returned JavaScript. Requests for the root environment example and Express source through Vite’s filesystem endpoint returned 403. A direct request for `/.env` returned the SPA shell. A different hostname returned 403. These checks cover the sampled files. Client routes, frontend source, development assets and browser-visible configuration remain exposed through the dev server. A marketing-only artifact requires a separate decision.

**Lifecycle review.** Added regression tests for failed spawn, timeout listener removal, and interrupted startup. A second invocation rejected the occupied port before starting cloudflared. Cloudflared registered an edge connection to the updated runner. A forced runner crash can bypass ordered shutdown and leave cloudflared alive temporarily. The supported shutdown path stops cloudflared before releasing the port.

**Port verification.** The normal dev server on 5173 and the tunnel origin on its new default, 5174, both returned 200 while running together. An unauthorized Host returned 403. Stopping the tunnel released 5174 while 5173 continued serving. Manual HTTPS verification succeeded on Abdallah’s laptop and phone. ChatGPT’s remote HTTPS access remains unverified because DNS resolution failed from that environment.

**Startup regression.** Port parsing moved into `main()` while `startVite()` still referenced the old outer variable. Cloudflared could generate a URL before Vite failed with a reference error. The runner now passes the resolved port to `startVite()`. The loopback regression (`node --test scripts/dev-tunnel-startup.test.mjs`) reproduced the failure before the fix and passed afterward with a fake cloudflared and real Vite. All nine unit tests, lint, workspace typecheck and `git diff --check` passed. A live `npm run dev:tunnel` served Vite on 5174, rejected another Host with 403, and served the frontend shell for `/api/health`. The normal server continued responding on 5173 during the run and after Ctrl+C released 5174. Manual HTTPS verification succeeded on laptop and phone. ChatGPT remote access remains unverified because the generated hostname did not resolve from that environment.

#### Acceptance Criteria

- Existing sections contain approved, enriched content.
- Approved visual enhancements are implemented.
- The website retains a consistent visual identity.
- Product classifications are accurate.
- Team presentation supports desktop and mobile interactions.
- Direct contact information is available where confirmed.
- Existing functionality is preserved.
- Each enhanced section has been individually verified.

---

### Phase 3 — Privacy Policy and Terms of Use

**Status:** Drafts implemented locally. Company and professional legal review pending.

#### Objective

Complete the existing legal pages with researched and appropriate content.

#### Tasks

- [x] Inspect existing legal pages.
- [x] Research relevant general website provisions.
- [x] Inspect website behavior in the repository.
- [x] Identify company-specific information requiring confirmation.
- [x] Draft Privacy Policy content.
- [x] Draft Terms of Use content.
- [x] Review factual and legal assumptions for draft preparation.
- [ ] Obtain company approval for company-specific provisions.
- [ ] Integrate approved content.
- [x] Verify layout, accessibility and navigation.
- [x] Record outstanding legal review requirements.

#### Evidence and review questions

- The public form collects name, email, service, project type, message and response consent, with optional phone and company. It holds draft entries in component state. An unconfigured build disables sending. A configured build posts validated information to its configured endpoint. The included Express server has no contact route. Confirm the deployed configuration, who handles direct inquiries, and any delivery provider, recipients and storage before enabling online submission.
- The public app stores the theme in local storage under `bha-theme`. The finance portal sets its own session cookie on sign-in. No public analytics, tracking tags, or session storage usage was found in the reviewed source. Fonts and artwork are served with the app. Express is the documented serving arrangement and sets security headers. Confirm the live host, network intermediaries, region, request logs, analytics, cookies, mailbox and messaging practices, access safeguards, retention and deletion schedules, backups, and international transfers. Repository evidence alone does not establish live deployment behavior.
- Articles 31 and 74 call for separate review. Article 31 addresses identification and related disclosures for electronic commerce. Article 74 refers professional online publishers to Article 31 identification details, so the absence of an online checkout does not settle the identification question. Confirm the operator’s legal name, legal form, representative, business address, registration and tax details where applicable, and whether other disclosures apply. [Lebanese National Human Rights Commission, Law No. 81/2018](https://nhrclb.org/archives/8228).
- Articles 85–93 inform scope, purpose, notice at collection, retention, objection and security. Counsel should confirm the operator and recipients, the notice required under Article 88, and whether any notice belongs directly on the inquiry form before it is enabled. Confirm whether Article 94 exemptions apply or Article 95 declaration or Article 97 licensing steps are needed, with their records under Articles 96 and 98. An inquiry checkbox alone does not resolve those questions. [Law text in Arabic](https://nhrclb.org/archives/8228) · [English reference translation](https://smex.org/wp-content/uploads/2018/10/E-transaction-law-Lebanon-Official-Gazette-English.pdf).
- Articles 99–102 address access, correction and related remedies, with specific exceptions in Articles 103–105. Articles 106–109 address enforcement. Confirm who receives and verifies rights requests, the applicability of Article 107’s ten-working-day provision, the escalation process, and current implementing requirements. Confirm rights to use and license website materials, any mandatory consumer terms, governing law and forum, warranties and liability wording, notice process, and the effective date. [Law text in Arabic](https://nhrclb.org/archives/8228) · [Council of Europe comparative study](https://rm.coe.int/3692-1-2-study-pdp-lebanon-coe-108-/1680a1caa2).

#### Verification

Both direct routes passed in Chrome at 390, 768 and 1440 px in both themes, including draft notices, numbered headings, contact links and layout without horizontal overflow. Lint, workspace typecheck, 2 unit tests, production build with inquiry delivery unconfigured, all 54 Chrome tests, and `git diff --check` passed for the combined work. The review folder `/tmp/bha-footer-legal-review.Cs3too/` contains screenshots and the complete rendered text of both drafts. Checks used simulated viewports and local infrastructure.

#### Acceptance Criteria

- Both pages contain complete draft content appropriate to the verified website behavior.
- Unverified legal or company-specific claims are not presented as facts.
- Both pages are accessible and responsive.
- Outstanding legal approval requirements are documented.

---

### Phase 4 — Competitor Research and Design Enhancement

**Status:** Pending

#### Objective

Evaluate further design improvements after enhancing the existing website sections.

#### Tasks

- [ ] Conduct a detailed visual inspection of Helix.
- [ ] Investigate its section layouts and content presentation.
- [ ] Investigate animations, transitions and interactions.
- [ ] Evaluate responsive design patterns.
- [ ] Review relevant secondary references.
- [ ] Identify improvements suitable for BHA Tech.
- [ ] Evaluate expected value, complexity and performance impact.
- [ ] Create HTML prototypes for selected improvements.
- [ ] Discuss and approve proposed changes.
- [ ] Implement only approved enhancements.
- [ ] Verify consistency with BHA Tech's identity.

#### Acceptance Criteria

- Relevant research findings are documented.
- Selected enhancements provide identifiable value.
- BHA Tech retains its independent visual identity.
- No unnecessary animation or architectural complexity is introduced.
- All implemented visual enhancements are approved and verified.

---

### Phase 5 — Additional Section Evaluation

**Status:** Pending

#### Objective

Determine whether the enhanced website requires additional content or sections.

#### Tasks

- [ ] Review the enhanced website as a complete experience.
- [ ] Identify remaining customer information gaps.
- [ ] Evaluate potential additional sections.
- [ ] Assess content duplication and implementation complexity.
- [ ] Determine the expected value of each proposed section.
- [ ] Research and draft content for selected additions.
- [ ] Create HTML prototypes where appropriate.
- [ ] Obtain approval for selected additions.
- [ ] Implement and verify approved sections.
- [ ] Update navigation and footer links where necessary.

#### Acceptance Criteria

- Every additional section has a justified purpose.
- Unnecessary sections are excluded.
- New content does not duplicate existing information.
- Approved additions are consistent with the website's design and content strategy.

This phase may conclude without implementing additional sections.

---

### Phase 6 — Responsiveness, Accessibility and Performance

**Status:** Pending

#### Objective

Conduct comprehensive quality verification and resolve remaining public website issues.

Quality checks must also take place throughout earlier implementation phases.

#### Responsiveness

- [ ] Verify mobile layouts.
- [ ] Verify tablet layouts.
- [ ] Verify desktop and wide-screen layouts.
- [ ] Verify navigation and mobile menu behavior.
- [ ] Verify typography, spacing and content wrapping.
- [ ] Verify product gallery and team presentation.
- [ ] Verify service disclosures and process layout.
- [ ] Verify contact and legal page layouts.
- [ ] Resolve unintended horizontal overflow.

#### Accessibility

- [ ] Verify keyboard navigation.
- [ ] Verify visible focus indicators.
- [ ] Review semantic HTML and heading hierarchy.
- [ ] Verify interactive component accessibility.
- [ ] Review text and interface contrast.
- [ ] Verify reduced-motion behavior.
- [ ] Verify form labels, validation and feedback.
- [ ] Verify image alternative text.
- [ ] Review accessibility in both themes.

#### Performance

- [ ] Measure initial loading performance.
- [ ] Review JavaScript bundle impact.
- [ ] Review image and artwork asset sizes.
- [ ] Review Three.js loading behavior.
- [ ] Review GSAP animation performance.
- [ ] Verify offscreen and hidden-tab animation behavior.
- [ ] Evaluate performance on lower-powered devices.
- [ ] Investigate and resolve identified performance bottlenecks.
- [ ] Compare results against the established baseline.

#### SEO and Functional Verification

- [ ] Review page titles and descriptions.
- [ ] Review semantic content structure.
- [ ] Verify public website links.
- [ ] Verify inquiry form behavior.
- [ ] Verify theme switching and persistence.
- [ ] Verify direct section navigation.
- [ ] Review browser console errors.
- [ ] Run relevant automated checks.
- [ ] Verify that unrelated application functionality remains intact.

#### Acceptance Criteria

- The public website is usable across representative screen sizes.
- No known critical accessibility issues remain.
- Animations do not prevent access to essential content.
- Performance results are measured and documented.
- Identified performance regressions are resolved or explicitly accepted.
- Existing functional contracts are preserved.

---

### Phase 7 — Arabic Localization

**Status:** Pending

#### Objective

Introduce a complete Arabic website experience after the primary enhancements are complete.

#### Tasks

- [ ] Inspect the final English content and component structure.
- [ ] Evaluate localization implementation approaches.
- [ ] Research Arabic software company copywriting.
- [ ] Draft and review Arabic content.
- [ ] Establish appropriate Arabic typography.
- [ ] Implement approved localization architecture.
- [ ] Implement right-to-left layout support.
- [ ] Implement language switching.
- [ ] Decide the default website language.
- [ ] Localize navigation and all public website sections.
- [ ] Localize contact form labels and feedback.
- [ ] Localize legal pages with appropriate review.
- [ ] Verify animations and interactions in both directions.
- [ ] Verify responsiveness and accessibility in both languages.
- [ ] Review language-specific SEO requirements.

#### Acceptance Criteria

- English and Arabic public website experiences are complete.
- Arabic content is professionally adapted rather than mechanically translated.
- Right-to-left layouts behave correctly.
- Language switching works consistently.
- Both languages preserve the approved visual identity and functionality.
- The default language decision is documented.

---

### Phase 8 — Final Verification, Documentation and Approval

**Status:** Design architecture documentation complete and approved. Other Phase 8 final verification and approval items remain pending.

#### Objective

Complete final verification, consolidate design documentation and prepare the enhanced website for Bourhan's review.

#### Tasks

- [ ] Review all milestone requirements.
- [ ] Verify completion of approved implementation phases.
- [ ] Perform final functional regression testing.
- [ ] Perform final responsive verification.
- [ ] Perform final accessibility and performance verification.
- [ ] Review English and Arabic content.
- [ ] Review unresolved issues and accepted limitations.
- [ ] Inspect the final implemented design architecture.
- [x] Create and verify the [living design architecture](../architecture/landing-page-design.md) against the implemented baseline.
- [ ] Integrate all relevant information from the existing `DESIGN.md`.
- [ ] Verify that existing technical artwork and interaction documentation is preserved.
- [ ] Verify that the new design document reflects the implemented website.
- [ ] Update documentation references.
- [ ] Delete the original `DESIGN.md` after successful integration and verification.
- [ ] Verify that `design/BHA-Studio.blend` remains unchanged.
- [ ] Update relevant README documentation links.
- [ ] Prepare the final milestone review.
- [ ] Present the completed website to Bourhan.
- [ ] Address approved review feedback.
- [ ] Obtain final approval.

#### Acceptance Criteria

- All approved requirements are implemented and verified.
- Outstanding issues and limitations are explicitly documented.
- The permanent design architecture document accurately describes the completed website.
- Relevant information from `DESIGN.md` is preserved.
- The original Blender source remains unchanged.
- Documentation references are valid.
- Bourhan has reviewed the completed milestone.
- No unauthorized push, merge or deployment has occurred.

## 9. Acceptance Criteria

The milestone is considered complete when:

- The approved homepage structure is implemented.
- Existing website sections contain enriched and approved content.
- All meaningful design changes have received approval.
- Product information accurately distinguishes actual products from illustrative examples.
- The team presentation meets its approved design and interaction requirements.
- Direct contact channels are presented appropriately.
- Legal pages are completed to the approved extent, with any outstanding legal review requirements documented.
- Additional sections are included only where justified and approved.
- English and Arabic website experiences meet their approved requirements.
- Responsive behavior is verified across representative devices.
- Accessibility and performance have been evaluated and improved where necessary.
- Existing application functionality is preserved.
- Permanent design architecture documentation is complete.
- Final review and approval have been obtained from Bourhan.

Completion must be supported by verification evidence rather than implementation claims alone.

## 10. Testing and Verification

### 10.1 Automated Verification

Use existing repository checks where relevant:

- `npm run lint`
- `npm run typecheck`
- `npm run test`
- `npm run test:browser`
- `npm run build`

Run additional targeted checks when required by the implemented changes.

Existing test commands and coverage must be inspected before relying on them.

Add targeted regression tests for corrected behavior where appropriate.

### 10.2 Manual Verification

Manual verification must cover:

- Navigation and section anchors.
- Hero loading and artwork interactions.
- Product gallery behavior.
- Service disclosures.
- Development process animations.
- Team portrait interactions.
- Direct contact links.
- Inquiry form validation and feedback.
- Legal page navigation.
- Theme switching.
- Language switching.
- Responsive layouts.
- Keyboard and touch interactions.
- Reduced-motion behavior.

### 10.3 Responsive Verification

Test representative viewport widths, including:

- 320px.
- 375px.
- 390px.
- 768px.
- 1024px.
- 1440px.
- Wider desktop displays where relevant.

Viewport checks must be supplemented by intermediate-width testing and real-device verification where available.

### 10.4 Performance Verification

Performance improvements must be supported by measurements.

Relevant indicators may include:

- Largest Contentful Paint.
- Interaction to Next Paint, where measurable.
- Cumulative Layout Shift.
- Total Blocking Time.
- JavaScript bundle size.
- Artwork and image asset sizes.
- Animation runtime behavior.

Establish a baseline before optimization and compare equivalent test conditions.

Performance targets should be determined from applicable standards and actual baseline measurements rather than arbitrary scores.

### 10.5 Verification Records

For each completed phase, record:

- Implemented changes.
- Relevant files or components.
- Automated checks performed.
- Manual scenarios verified.
- Results and evidence.
- Known limitations.
- Outstanding tasks.

Failed, skipped or unavailable checks must be reported explicitly.

## 11. Progress and Outstanding Tasks

### 11.1 Phase Status

| Phase | Description | Status |
|---|---|---|
| 1.0 | Repository and engineering preparation | Completed |
| 1 | Baseline and structural improvements | Completed |
| 2 | Existing section design and content enhancement | Implemented (2.1–2.7); Contact and Footer refinements accepted; founder portrait pending |
| 3 | Privacy Policy and Terms of Service | Drafts implemented; company and professional legal review pending |
| 4 | Competitor research and design enhancement | Pending |
| 5 | Additional section evaluation | Pending |
| 6 | Responsiveness, accessibility and performance | Pending |
| 7 | Arabic localization | Pending |
| 8 | Final verification, documentation and approval | Design architecture documentation complete and approved; other final verification items pending |

### 11.2 Status Definitions

- **Pending:** Work has not started.
- **In Progress:** Investigation, design or implementation is underway.
- **Awaiting Approval:** A decision or design requires approval.
- **Blocked:** Progress depends on an unresolved requirement or dependency.
- **In Review:** Implementation is complete and undergoing verification.
- **Completed:** Acceptance criteria are satisfied and verification is recorded.
- **Deferred:** Work has been intentionally postponed.
- **Not Applicable:** The task has been evaluated and is not required.

### 11.3 Outstanding Decisions

| Decision | Status |
|---|---|
| Final hero content | Approved and implemented in Phase 2.1 |
| Final Shabakat card presentation | Implemented and visually accepted in Phase 2.2 |
| Additional Shabakat screenshots or demonstrations | Pending |
| Enriched service descriptions | Implemented and accepted in Phase 2.3 |
| Final development process content | Implemented and accepted in Phase 2.4 |
| About Us content structure | Implemented and accepted in Phase 2.5 |
| Unified team portrait design | Implemented and visually accepted; Abdallah portrait pending |
| Official contact information | Pending confirmation |
| Final contact channels | Email and WhatsApp implemented; official contact information confirmation remains open |
| Contact section layout | Implemented and visually accepted |
| Footer refinements | Implemented and visually accepted |
| Abdallah’s final founder portrait | Pending asset |
| Company-specific legal provisions | Pending confirmation |
| Helix-inspired enhancements | Pending research |
| Additional website sections | Deferred to Phase 5 |
| Arabic localization approach | Deferred to Phase 7 |
| Default website language | Deferred to Phase 7 |

### 11.4 Known Dependencies and Limitations

- Official contact information must be confirmed before publication.
- Company-specific legal information must be confirmed.
- Legal content requires appropriate review before publication.
- Inquiry delivery is intentionally unavailable without a configured delivery endpoint. No email provider or backend contact implementation is included in this milestone.
- Actual Shabakat screenshots and demonstrations depend on approved assets and verified product information.
- Comprehensive responsive, accessibility and performance baselines remain to be established.
- Detailed Helix visual research remains pending.

### 11.5 Decision and Progress Log

Maintain this section throughout development.

Each meaningful entry should record:

- Date.
- Phase or section.
- Decision or completed work.
- Reason or supporting evidence.
- Approval status.
- Verification result.
- Outstanding follow-up, if applicable.

Initial milestone entry:

- **Status:** Phase 1.0 completed on 2026-12-20; Phase 1 pending; no landing-page implementation started.
- **Completed planning:** Initial website inspection, scope discussion, section ordering, enhancement requirements and documentation strategy.
- **2026-12-20 — Phase 1.0:** Bourhan's revised workflow supersedes direct-`dev` work. Created local `abdallah-dev` and `chore/phase-1-0-repository-preparation` from the same verified base (commit `4a1ab6c`); preserved the Vite configuration change and uncommitted documentation relocation/milestone. Both relocated database files matched their tracked originals by SHA-256.
- **2026-12-20 — Phase 1.0 completion:** Root `AGENTS.md` created, Cursor repository conventions aligned, milestone directory standardized and README references corrected. `npm run lint`, `npm run typecheck`, `npm test` (2/2), `npm run build` and Chrome Playwright suite (27/27) passed after local `npm run db:generate`. Existing trailing whitespace in the previously modified Vite config remains untouched. See Phase 1.0 verification record.
- **2026-12-20 — Phase 1.0 rules correction and completion:** Evaluated all 16 Markab rule modules. Retained 12 applicable modules covering core behavior, development workflow, Git, coding standards, safety, testing, UI/UX, documentation, design decisions, TypeScript, workspaces, and project context. Excluded API contracts, authentication, backend, and database modules as outside assigned frontend and public website responsibilities. `AGENTS.md` routes frontend tasks, Cursor rules defer to that index, and README points to the rule modules. Verified internal Markdown links, coverage of all 16 Markab source modules, rule consistency, and whitespace with repository-local checks. Application validation was not rerun because this change is documentation-only. Phase 1 remains pending and has not started.
- **2026-12-20 — Phase 1 setup:** Initial repository preparation used the existing checkout. Verified that local `abdallah-dev` contains `fdec292` and `78a78c3` with all 12 rule modules and this milestone. Abdallah approved the branch-only workflow for this repository. Created `chore/phase-1-landing-page-baseline` at `78a78c3`. A read-only remote check found both the previous task branch and remote `abdallah-dev` at `78a78c3`. No remote changes were made during this baseline. The authorization and actor for the earlier remote `abdallah-dev` update could not be established.
- **2026-12-20 — Phase 1 implementation:** Abdallah accepted the baseline and approved the structural changes. Implemented and verified on `chore/phase-1-landing-page-baseline`.
- **Phase 1 closure:** Abdallah accepted the implementation and verification and authorized local integration into `abdallah-dev`. Confirm integration in Git history.
- **Phase 2.1:** Abdallah approved the navigation and hero copy, CTA hierarchy, metadata and Option 3 Seamless intro. Implemented and verified on `feat/phase-2-navigation-and-hero`.
- **Phase 2.1 closure:** Lint, typecheck, 2 unit tests, build and 13 targeted Chrome intro and navigation tests passed after restoring the timeout. Abdallah authorized local integration into `abdallah-dev`.
- **Phase 2.1 integration:** Local `abdallah-dev` fast-forwarded to `f2d9f78`. Verified there were no unique commits before deleting the local Phase 2.1 branch. Created `feat/phase-2-products` from that commit.
- **Phase 2.2 closure:** Abdallah accepted the implementation and authorized local integration into `abdallah-dev`. Verify integration in Git history.
- **Phase 2.2 integration:** Local `abdallah-dev` fast-forwarded to `f4bdaf0`. Verified a clean checkout and no unique commits before deleting local `feat/phase-2-products`. Created `fix/intro-animation-restoration` from the integrated commit.
- **Intro closure:** Abdallah visually accepted the restored introduction and authorized local integration. The recorded 40-test Chrome run is the verification evidence. Confirm integration in Git history.
- **Phase 2.3:** Abdallah approved the Services copy and interaction refinements. Implemented and verified on `feat/phase-2-services` from `6084848`.
- **Phase 2.3 closure:** Abdallah accepted the visuals and functionality and authorized local integration into `abdallah-dev`. The 43 passing Chrome tests remain the verification evidence.
- **Phase 2.4:** Implemented Abdallah’s approved How We Work copy on `feat/phase-2-how-we-work` from `f71cae4`.
- **Phase 2.4 closure:** Abdallah accepted the visuals and authorized local integration into `abdallah-dev`.
- **Phase 2.5 design preparation:** Abdallah accepted the final Concept A prototype as a design reference. Production implementation remains pending explicit authorization.
- **Phase 2.5 implementation:** Built the authorized editorial About section and founder carousel on `feat/phase-2-about`.
- **Phase 2.5 closure:** Abdallah accepted the final visuals and authorized local integration and a non-force push of `abdallah-dev`. The closure rerun passed lint, typecheck, two unit tests, production build and all 48 Chrome browser tests, including both themes, responsive overflow, axe checks, carousel interaction and reduced motion.
- **2026-12-28 — Public site rework:** Bourhan asked for full-screen sections, a simpler About and footer, shorter copy and no rotating portraits, and delegated the design choices without a prototype step. About is now two sections, About and Team. This supersedes the interactive portrait presentation in section 5.9 and the earlier approved copy for Hero, Services, How We Work, About and Contact. Visual acceptance is pending.
- **Next action at that time:** Contact and Footer discussion and Phase 2.6 approval were pending. Subsequent implementation and visual acceptance are recorded in the later Phase 2.6 and 2.7 entries.
- **Authorization status for intro closure:** Abdallah authorized the local commit, fast-forward into `abdallah-dev`, deletion of the merged local correction branch and creation of the Phase 2.3 branch. Pushes, remote branch changes, integration into shared `dev` or `main`, and deployment were outside this authorization.

## 12. Final Review and Approval

### 12.1 Permanent Documentation

The approved [landing page design architecture](../architecture/landing-page-design.md) records the implemented public frontend, including identity, tokens, layout, components, artwork and motion, accessibility, maintenance and remaining work. Documentation verification is complete. The original `DESIGN.md` remains preserved for later Phase 8 consolidation.

The existing `DESIGN.md` must remain available throughout development.

Its relevant content will be integrated into the permanent design architecture document. After verifying successful integration and updating references, the original `DESIGN.md` will be deleted.

The original artwork source, `design/BHA-Studio.blend`, must remain unchanged.

### 12.2 Final Review Deliverables

The final review must include:

- Summary of implemented enhancements.
- Approved design and content decisions.
- Responsive verification results.
- Accessibility verification results.
- Performance measurements.
- Automated and manual testing results.
- Known limitations.
- Outstanding legal or operational requirements.
- Final documentation references.
- Any remaining recommendations.

### 12.3 Approval

| Review Item | Status |
|---|---|
| Requirements verification | Pending |
| Design review | Pending |
| Content review | Pending |
| Functional verification | Pending |
| Responsive verification | Pending |
| Accessibility verification | Pending |
| Performance verification | Pending |
| Localization review | Pending |
| Documentation review | Pending |
| Bourhan's final approval | Pending |

### 12.4 Social sharing brand assets — 2026-12-21

- Replaced the legacy blue Apple touch image with a 180 × 180 dark icon using the exact BHA mark paths from the shared logo component, the current foreground color and orange insert. Updated the SVG favicon and PNG fallback to use the complete BHA mark with the same palette.
- Added `bha-app/public/og-image.png` at 1200 × 630 (32 KB). It uses the current BHA mark geometry, TECH wordmark, `#09090b` background, `#ff6025` accent and generous margins. No new logo or site section was introduced.
- Added static Open Graph and Twitter Card fields to `bha-app/index.html`; retained the approved page title and description. The image path is root-relative so the request remains on the production or Quick Tunnel host.
- **Crawler limitation:** No verified production hostname is present in this checkout. WhatsApp's published guidance requires an absolute `og:image`, so root-relative metadata may not satisfy crawlers that enforce that requirement. Production-domain compliance remains open until a verified origin can be supplied. Existing platform previews may be cached.
- **Manual preview verification:** Abdallah visually verified and approved the new WhatsApp link preview on 2026-12-21. The final preview used the current BHA mark and wordmark. Track a verified absolute production `og:image` origin in Phase 6 SEO; do not infer or invent the hostname.
- **Verification:** Lint, workspace typecheck, 9 unit tests, production build and `git diff --check` passed. The initial HTML and PNG returned HTTP 200 from a local static production-build server and from a temporary public Quick Tunnel, with the expected metadata, content type and image dimensions. Vite's development server and repository tunnel runner both stopped with `EMFILE` while starting file watchers; the tunnel check therefore used the built static frontend. The tunnel and local server were stopped after verification.
- The checkout was clean on `abdallah-dev` before branch creation, and its local upstream-tracking ref matched. A fresh remote fetch and `ls-remote` could not complete because GitHub DNS resolution was unavailable. The task branch was created from the locally matching `abdallah-dev` ref. No commit, merge, push or deployment is authorized by this entry.

Bourhan reviews `abdallah-dev` and either requests further changes or approves its integration into shared `dev`. Pull requests are not required. Final milestone approval does not automatically authorize a commit, push, merge, production promotion or deployment; each protected operation requires the applicable explicit authorization.
