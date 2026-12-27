# Olympic — Brand 04A

Approved logo concept: 04A (italic O + pulse).
Brand palette: `#FF7A30` (orange), `#171719` (charcoal), `#FFFFFF` (white).

## Assets

- `logos/olympic-logo-light.{svg,png}`: for light backgrounds.
- `logos/olympic-logo-dark.{svg,png}`: for dark backgrounds.
- `logos/olympic-logo-monochrome-black.{svg,png}`: single-color dark logo.
- `logos/olympic-logo-monochrome-white.{svg,png}`: single-color light logo.
- `logos/olympic-symbol-light.{svg,png}` and `logos/olympic-symbol-dark.{svg,png}`: standalone symbol.
- `icons/ios/icon.png`: opaque 1024 × 1024 PNG.
- `icons/android/icon.png`: opaque 1024 × 1024 PNG fallback.
- `icons/android/adaptive-foreground.png`: transparent 1024 × 1024 PNG.
- `icons/android/adaptive-monochrome.png`: transparent Android themed icon.
- `splash/splash-logo.png`: transparent logo with white and orange artwork for a charcoal splash background.

SVG artwork has outlined text; no font dependency. Transparent PNG logos are provided for light, dark and monochrome use. App icon corners are intentionally square for platform masking.

## App integration

The Expo settings in `apps/mobile/app.json` use the 04A PNGs in `apps/mobile/assets/branding/`. The standalone Android and iOS PNGs are byte-identical, so both platforms, the mobile home header, and the Expo web favicon share `app-icon.png`. Android adds the adaptive foreground and themed monochrome layers. The splash uses the approved logo on charcoal.

The Next.js favicon at `apps/web/src/app/icon.png` also uses the 04A launcher image. Verify the launcher and splash on Android and iOS in a new native build before release.
