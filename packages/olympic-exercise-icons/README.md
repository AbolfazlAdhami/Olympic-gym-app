# Olympic exercise icons • v0.1
Original 64×64 SVG masters for Olympic (gym-app). Orange #FF7A30 is the accent; neutral shapes differ for light and dark. 28 equipment drawings and 43 anatomy/target drawings; 116 literal enum entries mapped. Aliases such as abs/abdominals and traps/trapezius deliberately share one drawing. The human silhouettes are simplified region markers, not medical illustrations.

## Layout
- svg/light/equipment and svg/dark/equipment
- svg/light/anatomy and svg/dark/anatomy
- manifest.json: exact enum value → stable icon ID, localized labels, file paths
- src/index.ts: typed registry, SVG lookup, safe runtime lookup
- src/native.tsx: optional Expo / react-native-svg component adapter (source)
- preview.html: offline visual browser with search and theme switch

Copy this folder to packages/exercise-icons after the project is accessible. The package exports TypeScript source (monorepo bundler must transpile it). This is a starter package, not an installed dependency or published package. Review the React Native adapter against the project's installed React Native SVG version. The SVG assets themselves require no dependency. No changes to existing app / database.

```tsx
import { ExerciseIcon } from '@gym-app/exercise-icons/native';
<ExerciseIcon category="equipment" value="dumbbell" size={40} theme="dark" />
<ExerciseIcon category="target" value="quads" size={48} theme="light" />
```

For React web, use a data URI from getIconSvg:
```tsx
import { getIconSvg } from '@gym-app/exercise-icons';
const svg = getIconSvg('muscleGroup', 'shoulders', 'light');
<img width={48} height={48} src={'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg)} alt="Shoulders" />
```

For data from API, use findIconSvg(category, value, theme) and handle undefined. Do not use normalized labels as record IDs. Use the exact listed enum strings. For icon-only controls provide an accessible name; for icons next to readable text, treat them as decorative.

## Validation
All 116 provided enum entries resolve to 71 distinct original drawings; 142 themed SVG assets were parsed as XML and both contact sheets were rendered and visually checked. Core TypeScript registry passed strict type checking and lookup assertions. The optional React Native adapter has not been tested in the actual gym-app checkout or on a handset.
