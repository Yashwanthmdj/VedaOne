# Sacred Ivory design system

The interface is light, warm, and editorial. Cream paper, antique gold, sandalwood text, and temple maroon actions. Do not introduce a dark purple theme, a bright orange page background, glassmorphism, or decorative gradients.

Tokens live in `src/theme/tokens.ts`. Feature code uses those tokens instead of repeating hex values.

## Color

The page is warm ivory, not plain white. Cards sit a step lighter than the page, and grouped sections use the warmer section fill.

| Token | Value | Use |
| --- | --- | --- |
| background | `#FBF7F0` | Page, `appBackground` |
| surfaceSecondary | `#F6EFE3` | Section bands and chips |
| surface | `#FFFDF9` | Cards |
| elevated | `#FFF8EE` | Hero cards, service cards, empty states |
| border | `#E7DCCB` | Hairline card edges |
| primary | `#8A4B3D` | Temple maroon. Buttons and selected states |
| sandal | `#5D4037` | Reserved deep brown |
| accentGold | `#C4973F` | Antique gold lines, icons, ornaments |
| festiveAmber | `#D88B4A` | Muted saffron. Lamp flame only |
| success | `#6F7E5A` | Leaf green. Confirmed success |
| rose | `#D7A299` | Soft rose wells |
| textPrimary | `#2E241D` | Body and titles |
| textSecondary | `#6B6258` | Supporting copy |
| textMuted | `#8D847B` | Captions and pending labels |
| error | `#B42318` | Errors |
| inverse | `#FFFFFF` | Text on maroon |

Shadows use warm brown `rgb(106, 77, 52)` at low opacity, matching `shadowWarm`.

Gold is for ornament and large accents. Small reading text uses sandalwood or maroon, not gold.

## Typography

- Cormorant Garamond for the wordmark and selected headings. Loaded from `@expo-google-fonts/cormorant-garamond` under the SIL Open Font License.
- Manrope for interface text. Loaded from `@expo-google-fonts/manrope`.
- Noto Sans Telugu for Telugu interface text. Loaded from `@expo-google-fonts/noto-sans-telugu`.
- If a font fails to load, the interface falls back to the platform face and still hides the splash.
- Text scales with the system. Do not lock font scaling off.

## Shape, space, elevation

- Spacing: 4, 8, 12, 16, 24, 32, 48.
- Radius: 8, 12, 16, 24, pill.
- Shadows are warm and low. Cards use a hairline border plus the small shadow.
- Touch targets are at least 44 points.
- Content column max width is 720 so larger phones and web stay readable.

## Motion

- Fast 180ms, normal 320ms, slow 700ms. The launch intro runs for 3800ms.
- Each cold start plays the intro once: ivory field, doodles fade in, bells and deepalu slide down and keep their swing and flicker, a gold mandala draws once, then the temporary VedaOne wordmark and “Tradition without borders.” appear with a single shimmer. It then fades into the existing next route. A first-time guest still continues to onboarding. A guest who already chose a city continues to Home.
- Reduced motion, and the moment before that preference is known, skips the timed sequence and shows the resting frame briefly.
- Bells swing slowly and out of phase. Flames flicker on a short loop. The mandala does not loop.
- In-screen cards and rows scale slightly on press and fire a selection haptic. The notification bell has a slow pulse. The native tab bar keeps the system press and adds the same haptic. It is not a custom JavaScript tab bar.
- Home sections fade and slide in once, staggered, when motion is allowed.
- Ornaments use `pointerEvents="none"` and stay out of the header text, buttons, and safe-area controls.
- Smaller screens drop to fewer doodles and fewer hanging ornaments.
- Scroll parallax is a slight vertical shift of the watermark layer only, and only when motion is allowed.

## Signature background

`SpiritualBackground` paints the ivory field with original low-opacity lotus, kolam, mandala, mango-leaf, rangoli, and kalash line work. Doodle opacity is 6 percent. `full` density adds hanging bells and deepalu with a small amber glow. `quiet` density keeps two watermarks and no hanging pieces, for forms and settings.

Artwork is original geometry in `src/components/spiritual` and `scripts/generate-splash-mark.js`. Do not download decorative assets.

## Components

Shared interface pieces live in `src/components/ui`: AppButton, AppText, AppCard, AppInput, AppHeader, ScreenContainer, LoadingSkeleton, EmptyState, ErrorState, BottomSheet, SectionHeader, and Motion (`PressableScale`, `Reveal`, `GentlePulse`).

Buttons: maroon primary, gold-outline secondary, ghost. Icon buttons keep a visible accessible name even when the text is hidden. Cards use the warm card fill. Elevated cards use the warmer fill and the larger shadow. Empty states sit in that elevated card with a rose well around the lotus mark.
