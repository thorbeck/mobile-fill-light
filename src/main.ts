import "./styles.css";
import { kelvinToRgb, type RgbColor } from "./color-temperature";

const MIN_KELVIN = 1800;
const MAX_KELVIN = 4000;
const DEFAULT_KELVIN = 2700;
const DEFAULT_INTENSITY = 50;
const DOUBLE_TAP_DELAY_MS = 300;
const DOUBLE_TAP_DISTANCE_PX = 40;
const KELVIN_OVERLAY_HIDE_DELAY_MS = 300;
const TEMPERATURE_ADJUSTMENT_THRESHOLD_PX = 2;

const light = document.querySelector<HTMLElement>("#light");

if (!light) {
  throw new Error("Missing #light element");
}
const surface = light;
const kelvinOverlay = document.createElement("div");
kelvinOverlay.id = "kelvin-overlay";
kelvinOverlay.setAttribute("aria-hidden", "true");
surface.appendChild(kelvinOverlay);

let kelvin = DEFAULT_KELVIN;
let intensity = DEFAULT_INTENSITY;
let illuminated = true;
let activePointerId: number | null = null;
let gestureStartX = 0;
let gestureStartY = 0;
let gestureStartKelvin = kelvin;
let gestureStartIntensity = intensity;
let lastTapTime = 0;
let lastTapX = 0;
let lastTapY = 0;
let wakeLock: WakeLockSentinel | null = null;
let kelvinOverlayHideTimer: number | null = null;

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.max(minimum, Math.min(maximum, value));
}

function scaleForIntensity(color: RgbColor, percentage: number): RgbColor {
  const factor = percentage / 100;
  return {
    red: Math.round(color.red * factor),
    green: Math.round(color.green * factor),
    blue: Math.round(color.blue * factor),
  };
}

function kelvinToMired(value: number): number {
  return 1_000_000 / value;
}

function miredToKelvin(value: number): number {
  return 1_000_000 / value;
}

function clearKelvinOverlayHideTimer(): void {
  if (kelvinOverlayHideTimer === null) {
    return;
  }

  window.clearTimeout(kelvinOverlayHideTimer);
  kelvinOverlayHideTimer = null;
}

function showKelvinOverlay(): void {
  clearKelvinOverlayHideTimer();
  kelvinOverlay.textContent = `${kelvin} K`;
  kelvinOverlay.classList.add("visible");
}

function hideKelvinOverlaySoon(): void {
  clearKelvinOverlayHideTimer();
  kelvinOverlayHideTimer = window.setTimeout(() => {
    kelvinOverlay.classList.remove("visible");
    kelvinOverlayHideTimer = null;
  }, KELVIN_OVERLAY_HIDE_DELAY_MS);
}

function render(): void {
  if (!illuminated) {
    surface.style.backgroundColor = "rgb(0 0 0)";
    document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.setAttribute("content", "#000000");
    return;
  }

  const baseColor = kelvinToRgb(kelvin);
  const color = scaleForIntensity(baseColor, intensity);
  const cssColor = `rgb(${color.red} ${color.green} ${color.blue})`;
  surface.style.backgroundColor = cssColor;
  document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.setAttribute("content", cssColor);
}

async function requestWakeLock(): Promise<void> {
  if (!("wakeLock" in navigator) || document.visibilityState !== "visible" || !illuminated) {
    return;
  }

  try {
    wakeLock = await navigator.wakeLock.request("screen");
    wakeLock.addEventListener("release", () => {
      wakeLock = null;
    });
  } catch {
    wakeLock = null;
  }
}

async function releaseWakeLock(): Promise<void> {
  if (!wakeLock) {
    return;
  }

  const sentinel = wakeLock;
  wakeLock = null;
  try {
    await sentinel.release();
  } catch {
    // Wake lock cleanup is best effort.
  }
}

function setIlluminated(nextValue: boolean): void {
  illuminated = nextValue;
  lastTapTime = 0;
  render();

  if (illuminated) {
    void requestWakeLock();
  } else {
    void releaseWakeLock();
  }
}

function isDoubleTap(event: PointerEvent): boolean {
  const now = performance.now();
  const distance = Math.hypot(event.clientX - lastTapX, event.clientY - lastTapY);
  const doubleTap = now - lastTapTime <= DOUBLE_TAP_DELAY_MS
    && distance <= DOUBLE_TAP_DISTANCE_PX;

  lastTapTime = now;
  lastTapX = event.clientX;
  lastTapY = event.clientY;
  return doubleTap;
}

surface.addEventListener("pointerdown", (event: PointerEvent) => {
  activePointerId = event.pointerId;
  gestureStartX = event.clientX;
  gestureStartY = event.clientY;
  gestureStartKelvin = kelvin;
  gestureStartIntensity = intensity;
  try {
    surface.setPointerCapture(event.pointerId);
  } catch {
    // Pointer capture is unavailable for some synthetic or unsupported pointers.
  }
});

surface.addEventListener("pointermove", (event: PointerEvent) => {
  if (activePointerId !== event.pointerId) {
    return;
  }

  const horizontalDelta = event.clientX - gestureStartX;
  const verticalDelta = event.clientY - gestureStartY;
  const minMired = kelvinToMired(MAX_KELVIN);
  const maxMired = kelvinToMired(MIN_KELVIN);
  const miredSpan = maxMired - minMired;
  const miredDelta = -(horizontalDelta / window.innerWidth) * miredSpan;
  const nextMired = clamp(kelvinToMired(gestureStartKelvin) + miredDelta, minMired, maxMired);
  const intensityDelta = -(verticalDelta / window.innerHeight) * 100;
  const adjustingTemperature = Math.abs(horizontalDelta) >= TEMPERATURE_ADJUSTMENT_THRESHOLD_PX
    && Math.abs(horizontalDelta) >= Math.abs(verticalDelta);

  kelvin = clamp(Math.round(miredToKelvin(nextMired)), MIN_KELVIN, MAX_KELVIN);
  intensity = clamp(Math.round(gestureStartIntensity + intensityDelta), 0, 100);

  if (adjustingTemperature) {
    showKelvinOverlay();
  } else {
    hideKelvinOverlaySoon();
  }

  render();
});

surface.addEventListener("pointerup", (event: PointerEvent) => {
  if (activePointerId !== event.pointerId) {
    return;
  }

  const movement = Math.hypot(event.clientX - gestureStartX, event.clientY - gestureStartY);
  activePointerId = null;
  hideKelvinOverlaySoon();

  if (movement <= 10 && isDoubleTap(event)) {
    setIlluminated(!illuminated);
  }
});

surface.addEventListener("pointercancel", (event: PointerEvent) => {
  if (activePointerId === event.pointerId) {
    activePointerId = null;
    hideKelvinOverlaySoon();
  }
});

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") {
    void requestWakeLock();
  } else {
    void releaseWakeLock();
  }
});

render();
void requestWakeLock();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    void navigator.serviceWorker.register("./sw.js").catch(() => {
      console.warn("Offline support is unavailable.");
    });
  });
}
