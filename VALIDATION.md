# Public site validation

## Automated checks

- Run `npm run lint`, `npm run typecheck`, `npm test` and `npm run build` at the workspace root. The two unit tests cover the contact schema.
- `npm run test:browser` runs 27 independent Playwright tests in headless Microsoft Edge. It starts Vite by default. Set `PREVIEW_URL` to check a running build. Failure traces and screenshots go to the ignored `artifacts/playwright/` directory.
- Tests cover the intro, animation controls, reduced motion, theme persistence, keyboard focus after navigation, the mobile menu, gallery autoplay, swiping, the footer, team details, service selection, contact fields, legal routes, direct login and the portal guard.
- The viewer checks cover deferred model loading under the production script policy, rotation, wheel-controlled spacing, outside clicks and focus restoration. A failed request exercises the rendered fallback on a small screen.
- Both themes are checked at widths of 320, 390, 600, 768, 1024 and 1440 pixels. The suite also checks reflow at 200% zoom and scans the desktop homepage with axe WCAG 2 A/AA and 2.1 AA rules.

## Additional checks for this redesign

During the original 3D redesign the built app was served through Express with its production headers. The interactive viewer opened with no script policy violations. Headless Firefox and WebKit were also checked over local HTTPS for horizontal overflow in both themes, opening the model, menu navigation, service selection, returning to the top and pausing motion. These checks used simulated viewports. Physical devices and assistive technology still need a separate review.

A temporary 20-product catalog was cycled through all entries and back to the first. The gallery kept a stable height and showed up to three names and five navigation dots. The checked-in catalog contains three products.

A local mock of `POST /api/contact` exercised invalid input, service preselection, a failed response, retry and the confirmation state. No inquiry was sent to a live service.

## Delivery notes

The public routes are `/`, `/privacy` and `/terms`. The legal pages remain drafts. Inquiry delivery requires `VITE_API_BASE_URL` and an accessible contact endpoint. The finance API does not implement that endpoint. When the URL is unset, the form stays editable, submission is disabled and the notice links to email and WhatsApp. Playwright uses a separate configured local app to test contact delivery with intercepted requests.
