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

## Expo integration

Suggested values, assuming this directory is placed under the Expo app root. Merge into existing configuration; do not overwrite unrelated plugin or platform settings.

```json
{
  "expo": {
    "icon": "./assets/branding/icons/ios/icon.png",
    "android": {
      "icon": "./assets/branding/icons/android/icon.png",
      "adaptiveIcon": {
        "foregroundImage": "./assets/branding/icons/android/adaptive-foreground.png",
        "backgroundColor": "#171719",
        "monochromeImage": "./assets/branding/icons/android/adaptive-monochrome.png"
      }
    },
    "plugins": [
      [
        "expo-splash-screen",
        {
          "image": "./assets/branding/splash/splash-logo.png",
          "backgroundColor": "#171719",
          "imageWidth": 200,
          "resizeMode": "contain"
        }
      ]
    ]
  }
}
```

The example is not applied. Verify compatibility with the actual Expo SDK and test on Android/iOS before release. No trademark clearance or device testing has been performed.
