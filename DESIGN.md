# BHA Tech public website

BHA Tech is a software studio in Lebanon. The homepage introduces its work, the team, the product catalog, the services offered and the project inquiry form. The marketing shell also serves the legal drafts. The internal portal keeps its own navigation and component styles.

## Visual identity

- The public site opens in dark mode. The header switch saves a visitor’s explicit choice in `bha-theme`. The head script applies it before React mounts.
- Bright orange identifies the primary action and the light inside the BHA Core sculpture. The light theme uses a deeper orange for text. Tokens live under `.marketing-shell` in `bha-app/src/styles/theme.css`.
- Self-hosted Geist handles headings and body text. JetBrains Mono labels the sections and artwork controls. The vector mark follows the original BHA logo.
- The studio statement and team appear together. Product details come from the typed array in `bha-app/src/app/features/marketing/data/products.ts`. Only available products link to a live site. The gallery advances every seven seconds while visible. Visitors can swipe, select a dot or use the arrow keys. Hovering suspends playback. Keyboard focus pauses it until the visitor resumes. Reduced motion disables autoplay.

## Artwork and motion

Open [BHA-Studio.blend](design/BHA-Studio.blend) in Blender 4.5 or later to edit the artwork. The scene selector contains the BHA Core, Shabakat, three initials and the paper plane. The first scene includes a six-second loop. The source file stays outside the web build.

- The landing view uses three transparent 1600-pixel WebP renders in `bha-app/public/core/`. At frame 1, render the children of `Crown`, `Emitter` and `Base` separately. Keep the other parts visible to reflections and shadows while hiding them from the camera. The passes share a camera and canvas size.
- GSAP moves the layers independently, responds to pointer movement and separates them as the page scrolls. The particle canvas runs at up to 30 frames per second with a maximum pixel ratio of 1.5. Hidden tabs and offscreen artwork suspend continuous effects.
- **View in 3D** loads Three.js and `bha-core.glb` on demand. To replace it, export the three named groups as a static GLB at frame 1 and optimize with `gltfpack -kn -km -vp 15 -vn 12 -si 0.28 -se 0.0008 -sp`. This keeps the model compatible with the Express script policy. Selecting the artwork or its button enlarges it. Drag to rotate, scroll to adjust spacing and click outside or press Escape to return. The WebP layers keep the spacing control usable if the browser cannot open the model.
- The remaining scenes supply the lazy-loaded WebP files in `bha-app/public/studio/`. The services graphic uses SVG contours.

## Navigation and accessibility

- The short intro plays when the visitor opens the homepage without a hash. The percentage follows the animation timeline. Skip, Escape and reduced motion dismiss the intro. Direct links bypass it.
- Pause controls the moving hero. Reduced motion disables the entrance, scroll effects and ambient motion while retaining the viewer controls.
- The header contracts on downward scroll. The mobile menu supports Escape and keyboard navigation. Container queries adapt the layout to the available width at high zoom.
- Native service disclosures lead to the contact form with the chosen service preselected. Delivery uses the configured `VITE_API_BASE_URL` endpoint. The React form action validates entries locally before delivery. Without a configured endpoint, it reports the unavailable service and keeps the entries. The plane animates once when half its container is visible.
