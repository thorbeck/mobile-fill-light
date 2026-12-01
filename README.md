# Hushlight

A pocket light for available-light photography.

## Philosophy

Hushlight turns a smartphone display into a discreet, adjustable source of continuous light for low-light photography.

Flash interrupts moments, changes the atmosphere and draws attention to the photographer. Hushlight takes a different approach: supplement the ambient light rather than replace it.

The application should feel like a photographic instrument, not a website. The interface should disappear during use, leaving nothing but light.

## Principles

- Preserve the atmosphere.
- Supplement, never overpower.
- Light is the interface.
- Gestures over persistent controls.
- Instant, offline and distraction-free.
- Web standards over dependencies.
- Simplicity is a feature.

No accounts, tracking, backend or unnecessary features.

## MVP

- Edge-to-edge, uniform illumination.
- Vertical swipe to adjust intensity.
- Horizontal swipe to adjust color temperature (1800-4000 K, mired-scaled).
- Double tap to toggle illumination.
- Transient Kelvin indicator during temperature adjustment.
- Screen wake lock.
- Installable and offline-capable PWA.

## Roadmap

### Lighting

- [ ] Green/magenta tint adjustment.
- [ ] Color temperature presets.
- [ ] Linear light intensity scaling.

### Interaction

- [ ] Long press to reveal settings.
- [ ] Two-finger tap to reset.
- [ ] Transient adjustment indicators.
- [ ] Accessible alternative controls.
- [ ] Persist lighting preferences.

### Refinement

- [ ] Test across OLED and LCD displays.
- [ ] Investigate display PWM and photographic banding.
- [ ] Evaluate color accuracy and effective illumination distance.
- [ ] Refine gesture sensitivity.

## Development

Requirements: Node.js 20 or newer.

```powershell
npm install
npm run dev
```

Create and serve a production build:

```powershell
npm run build
npm run preview
```

## Deployment (GitHub Pages)

This repository includes a GitHub Actions workflow at [.github/workflows/deploy-pages.yml](./.github/workflows/deploy-pages.yml) that builds and deploys to GitHub Pages when changes are pushed to `main`.

To publish:

1. In GitHub, keep **Settings → Pages → Source** set to **GitHub Actions**.
2. Push to `main`.
3. Wait for the **Deploy to GitHub Pages** workflow to complete.
