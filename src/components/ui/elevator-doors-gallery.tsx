"use client";

import * as React from "react";

export interface ElevatorFloorItem {
  src: string;
  alt?: string;
  title?: string;
  caption?: string;
  floor?: string | number;
}

export interface ElevatorDoorsLabels {
  chooseFloor: string;
  floor: string;
  stepInside: string;
  backToElevator: string;
  returnHint: string;
  arrived: string;
  imageUnavailable: string;
  empty: string;
}

type GalleryDivProps = React.ComponentProps<"div">;
type Phase = "idle" | "closing" | "travelling" | "opening";

export interface ElevatorDoorsGalleryProps extends GalleryDivProps {
  items: ElevatorFloorItem[];
  /** Item index, independent of the printed floor label. */
  defaultFloor?: number;
  floor?: number;
  onFloorChange?: (index: number) => void;
  /** Controlled scene view. Omit for click-to-enter behavior. */
  inside?: boolean;
  onInsideChange?: (inside: boolean) => void;
  /** Called when an open floor is entered, including controlled entry. */
  onStepInside?: (item: ElevatorFloorItem) => void;
  /** Opt in to automatic floor changes. Any user selection stops them. */
  autoplay?: boolean;
  /** Milliseconds between requests, with a 2300 ms minimum for a complete journey. */
  interval?: number;
  /** Delay before the first automatic selection; defaults to interval. */
  initialDelay?: number;
  /** Interface text, merged over the English defaults. */
  labels?: Partial<ElevatorDoorsLabels>;
  /** Optional custom right-hand panel (e.g., MagicCalendar date selector). */
  renderPanel?: (ctx: {
    selected: number;
    selectFloor: (index: number) => void;
    busy: boolean;
  }) => React.ReactNode;
  ref?: GalleryDivProps["ref"];
}

const DEFAULT_LABELS: ElevatorDoorsLabels = {
  chooseFloor: "Choose a floor",
  floor: "Floor",
  stepInside: "Step inside",
  backToElevator: "Back to the elevator",
  returnHint: "Click anywhere to return",
  arrived: "Arrived at",
  imageUnavailable: "Image unavailable",
  empty: "No floors to explore",
};

const CLOSE_MS = 420;
const OPEN_MS = 520;
const TRAVEL_MS = 1200;
const EASING = "cubic-bezier(0.2, 0.8, 0.2, 1)";
const OPEN_POSITION = 94;

const ELEVATOR_STYLES = `
[data-slot="elevator-doors-gallery"] {
  --edg-card: #ffffff;
  --edg-card-fg: #18181b;
  --edg-muted: #e4e4e7;
  --edg-muted-fg: #71717a;
  --edg-fg: #18181b;
  --edg-bg: #ffffff;
  --edg-border: rgba(24, 24, 27, 0.12);
  --edg-accent: #e76e50;
  --edg-ring: rgba(24, 24, 27, 0.35);

  container-type: inline-size;
  position: relative;
  isolation: isolate;
  width: 100%;
  max-width: 560px;
  overflow: hidden;
  border-radius: 28px;
  border: 1px solid var(--edg-border);
  background: var(--edg-card);
  padding: 16px;
  color: var(--edg-card-fg);
  box-shadow: 0 22px 50px -12px rgba(0, 0, 0, 0.35), 0 4px 16px rgba(0, 0, 0, 0.12);
}

[data-slot="elevator-doors-gallery"][data-has-custom-panel="true"] {
  max-width: min(94vw, 1240px);
  padding: 20px;
}

@container (min-width: 700px) {
  [data-slot="elevator-doors-gallery"][data-has-custom-panel="true"] {
    padding: 28px 36px;
  }
}

@container (min-width: 960px) {
  [data-slot="elevator-doors-gallery"][data-has-custom-panel="true"] {
    padding: 34px 48px;
  }
}

[data-slot="elevator-doors-gallery"] [data-cabin] {
  display: grid;
  width: 100%;
  min-width: 0;
  align-items: center;
  justify-items: center;
  gap: 20px;
  transition: opacity 500ms ease, filter 500ms ease;
}

@container (min-width: 480px) {
  [data-slot="elevator-doors-gallery"]:not([data-has-custom-panel="true"]) [data-cabin] {
    grid-template-columns: minmax(0, 300px) 136px;
    justify-content: center;
    gap: 32px;
  }
}

@container (min-width: 700px) {
  [data-slot="elevator-doors-gallery"][data-has-custom-panel="true"] [data-cabin] {
    grid-template-columns: minmax(250px, min(430px, 46vh)) minmax(310px, 1fr);
    justify-content: center;
    gap: clamp(24px, 4vw, 56px);
  }
}

[data-slot="elevator-doors-gallery"] [data-custom-panel] {
  width: 100%;
  max-width: 600px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

[data-slot="elevator-doors-gallery"] [data-landing] {
  display: flex;
  width: 100%;
  min-width: 0;
  max-width: 288px;
  flex-direction: column;
  align-items: center;
}

@container (min-width: 480px) {
  [data-slot="elevator-doors-gallery"] [data-landing] {
    max-width: 300px;
  }
}

@container (min-width: 700px) {
  [data-slot="elevator-doors-gallery"][data-has-custom-panel="true"] [data-landing] {
    max-width: min(430px, 46vh);
  }
}

[data-slot="elevator-doors-gallery"] [data-indicator] {
  margin-bottom: 10px;
  display: flex;
  height: 36px;
  min-width: 112px;
  align-items: center;
  justify-content: center;
  gap: 10px;
  border-radius: 8px;
  border: 1px solid rgba(24, 24, 27, 0.85);
  background: #18181b;
  padding: 0 16px;
  color: #fafafa;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.22);
  transition: box-shadow 300ms ease;
}

[data-slot="elevator-doors-gallery"] [data-indicator][data-arrived] {
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.22), 0 0 0 2px rgba(231, 110, 80, 0.5);
}

[data-slot="elevator-doors-gallery"] [data-indicator-value] {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 18px;
  font-weight: 500;
  line-height: 1;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.14em;
}

[data-slot="elevator-doors-gallery"] [data-car] {
  position: relative;
  aspect-ratio: 5 / 7;
  width: 100%;
  overflow: hidden;
  border-radius: 22px 22px 8px 8px;
  background: linear-gradient(135deg, #d4d4d8, #f4f4f5 50%, #d4d4d8);
  padding: 10px 10px 14px;
  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.16), inset 0 0 0 1px rgba(24, 24, 27, 0.14);
}

[data-slot="elevator-doors-gallery"] [data-doorway] {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  border-radius: 14px 14px 3px 3px;
  background: #18181b;
}

[data-slot="elevator-doors-gallery"] [data-step-inside] {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  padding: 0;
  margin: 0;
  border: 0;
  background: transparent;
  overflow: hidden;
  text-align: left;
  outline: none;
}

[data-slot="elevator-doors-gallery"] [data-step-inside]:enabled {
  cursor: zoom-in;
}

[data-slot="elevator-doors-gallery"] [data-floor-view] {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

[data-slot="elevator-doors-gallery"] [data-door-caption] {
  pointer-events: none;
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(to top, rgba(12, 12, 16, 0.94), rgba(12, 12, 16, 0.56) 58%, transparent);
  padding: 72px 16px 20px;
  color: #fafafa;
  transition: opacity 200ms ease;
}

[data-slot="elevator-doors-gallery"] [data-door] {
  pointer-events: none;
  position: absolute;
  top: 0;
  bottom: 0;
  z-index: 10;
  width: 50%;
  overflow: hidden;
  background: linear-gradient(90deg, #d4d4d8, #ececee 55%, #d4d4d8);
  will-change: transform;
}

[data-slot="elevator-doors-gallery"] [data-door="left"] {
  left: 0;
  border-right: 2px solid rgba(24, 24, 27, 0.25);
}

[data-slot="elevator-doors-gallery"] [data-door="right"] {
  right: 0;
  border-left: 2px solid rgba(24, 24, 27, 0.25);
}

[data-slot="elevator-doors-gallery"] [data-floor-panel] {
  position: relative;
  display: flex;
  width: 100%;
  max-width: 340px;
  flex-direction: column;
  justify-content: center;
  overflow: hidden;
  border-radius: 16px;
  background: linear-gradient(180deg, #f4f4f5, #e4e4e7);
  padding: 14px 12px;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.12), inset 0 0 0 1px rgba(24, 24, 27, 0.14);
}

@container (min-width: 480px) {
  [data-slot="elevator-doors-gallery"] [data-floor-panel] {
    min-height: 300px;
    max-width: none;
    padding: 24px 12px;
  }
}

[data-slot="elevator-doors-gallery"] [data-floor-panel] p {
  position: relative;
  margin: 0 0 12px;
  text-align: center;
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.16em;
  color: #52525b;
  line-height: 1.35;
}

[data-slot="elevator-doors-gallery"] [data-floor-button] {
  position: relative;
  margin: 0 auto;
  display: flex;
  width: 40px;
  height: 40px;
  align-items: center;
  justify-content: center;
  border-radius: 9999px;
  border: 1px solid rgba(24, 24, 27, 0.16);
  background: linear-gradient(180deg, #ffffff, #e4e4e7);
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  color: rgba(24, 24, 27, 0.78);
  cursor: pointer;
  outline: none;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.12), inset 0 1px 2px rgba(255, 255, 255, 0.85);
  transition: color 150ms ease, box-shadow 150ms ease, filter 150ms ease, transform 150ms ease;
}

@container (min-width: 480px) {
  [data-slot="elevator-doors-gallery"] [data-floor-button] {
    width: 44px;
    height: 44px;
    font-size: 13px;
  }
}

[data-slot="elevator-doors-gallery"] [data-floor-button]:hover {
  filter: brightness(1.04);
  transform: scale(1.04);
}

[data-slot="elevator-doors-gallery"] [data-floor-button][aria-pressed="true"] {
  border-color: rgba(24, 24, 27, 0.38);
  color: #18181b;
  font-weight: 700;
  box-shadow: 0 0 0 2px rgba(212, 175, 55, 0.55), 0 3px 10px rgba(0, 0, 0, 0.16);
}

[data-slot="elevator-doors-gallery"] [data-floor-button][data-floor-lamp="on"] {
  color: #d97706;
  box-shadow: 0 0 0 2px #f59e0b, 0 0 14px rgba(245, 158, 11, 0.55);
}

[data-slot="elevator-doors-gallery"] [data-lookout] {
  position: absolute;
  inset: 0;
  z-index: 30;
  cursor: zoom-out;
  outline: none;
}

[data-slot="elevator-doors-gallery"] [data-vista-mask] {
  position: absolute;
  inset: 0;
  overflow: hidden;
}

[data-slot="elevator-doors-gallery"] [data-vista] {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  max-width: none;
  object-fit: cover;
}

[data-slot="elevator-doors-gallery"] [data-vista-caption] {
  pointer-events: none;
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(to top, rgba(10, 10, 14, 0.94), rgba(10, 10, 14, 0.52) 55%, transparent);
  padding: 20% 6% 6%;
  color: #fafafa;
}

[data-slot="elevator-doors-gallery"] [data-back-to-elevator] {
  position: absolute;
  right: 16px;
  top: 16px;
  border-radius: 9999px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  background: rgba(15, 15, 20, 0.72);
  padding: 8px 14px;
  font-size: 12px;
  font-weight: 500;
  color: #fafafa;
  cursor: pointer;
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  outline: none;
}

[data-slot="elevator-doors-gallery"] [data-back-to-elevator]:hover {
  background: rgba(15, 15, 20, 0.9);
}

[data-slot="elevator-doors-gallery"] .edg-sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
`;

function clampFloor(index: number, total: number) {
  return Math.max(0, Math.min(total - 1, Number.isFinite(index) ? Math.trunc(index) : 0));
}

function floorLabel(item: ElevatorFloorItem | undefined, index: number) {
  return String(item?.floor ?? index + 1);
}

function displayLabel(label: string) {
  return /^\d$/.test(label) ? label.padStart(2, "0") : label;
}

function arrivalLabel(item: ElevatorFloorItem | undefined, index: number, arrived: string) {
  const label = floorLabel(item, index);
  return `${arrived} ${Number.isFinite(Number(label)) ? `${label}` : label}${item?.title ? ` · ${item.title}` : ""}`;
}

export function ElevatorDoorsGallery({
  items,
  defaultFloor = 0,
  floor,
  onFloorChange,
  inside,
  onInsideChange,
  onStepInside,
  autoplay = false,
  interval = 3200,
  initialDelay,
  labels,
  renderPanel,
  className,
  ref,
  ...rest
}: ElevatorDoorsGalleryProps) {
  const text = { ...DEFAULT_LABELS, ...labels };
  const total = items.length;
  const [localFloor, setLocalFloor] = React.useState(() => clampFloor(defaultFloor, total));
  const selected = clampFloor(floor ?? localFloor, total);
  const [reducedMotion, setReducedMotion] = React.useState(false);
  const [userStopped, setUserStopped] = React.useState(false);
  const [visual, setVisual] = React.useState(() => ({
    index: selected,
    label: floorLabel(items[selected], selected),
    phase: "idle" as Phase,
    direction: 0,
    arrived: false,
  }));
  const [announcement, setAnnouncement] = React.useState("");
  const [failedSrc, setFailedSrc] = React.useState("");
  const [loadedSrc, setLoadedSrc] = React.useState("");
  const [localInside, setLocalInside] = React.useState(false);
  const requestedInside = inside ?? localInside;
  const [scene, setScene] = React.useState(null as { item: ElevatorFloorItem; index: number } | null);
  const [flight, setFlight] = React.useState("entering");
  const sourceView = React.useRef(null as HTMLImageElement | null);
  const stepButton = React.useRef(null as HTMLButtonElement | null);
  const lookRef = React.useRef(null as HTMLDivElement | null);
  const maskRef = React.useRef(null as HTMLDivElement | null);
  const vistaRef = React.useRef(null as HTMLImageElement | null);
  const captionRef = React.useRef(null as HTMLDivElement | null);
  const flightAnimations = React.useRef([] as Animation[]);
  const entered = React.useRef(false);
  const closing = React.useRef(false);
  const returnRequested = React.useRef(false);
  const focusAfterReturn = React.useRef(false);
  const finishReturn = React.useRef(null as (() => void) | null);
  const shownRef = React.useRef(selected);
  const doors = React.useRef([] as (HTMLDivElement | null)[]);
  const travelLight = React.useRef(null as HTMLDivElement | null);
  const buttons = React.useRef([] as (HTMLButtonElement | null)[]);
  const panelRef = React.useRef(null as HTMLDivElement | null);
  const [widePanel, setWidePanel] = React.useState(false);
  const panelFocus = React.useRef(null as number | null);
  const command = React.useRef(null as ((index: number) => void) | null);
  const openAfterCommit = React.useRef(null as (() => void) | null);
  const everOpened = React.useRef(false);
  const latest = React.useRef({ items, selected, floor, onFloorChange, onStepInside, insideVisible: scene !== null, arrived: text.arrived });
  latest.current = { items, selected, floor, onFloorChange, onStepInside, insideVisible: scene !== null, arrived: text.arrived };

  // Keep DOM reading order aligned with the panel's responsive visual order.
  React.useLayoutEffect(() => {
    const container = panelRef.current?.closest('[data-slot="elevator-doors-gallery"]');
    if (!container) return;
    const update = (width: number) => {
      const active = document.activeElement as HTMLElement | null;
      panelFocus.current = active && panelRef.current?.contains(active) && active.dataset.floorButton !== undefined ? Number(active.dataset.floorButton) : null;
      setWidePanel(width >= 480);
    };
    const style = getComputedStyle(container);
    update(container.clientWidth - Number.parseFloat(style.paddingLeft) - Number.parseFloat(style.paddingRight));
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) update(entry.contentRect.width);
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  React.useLayoutEffect(() => {
    if (panelFocus.current !== null) buttons.current[panelFocus.current]?.focus({ preventScroll: true });
    panelFocus.current = null;
  }, [widePanel]);

  React.useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  React.useEffect(() => {
    for (const item of items) {
      const image = new Image();
      image.src = item.src;
    }
  }, [items]);

  // One driver owns both doors and the journey. Retargeting only changes its
  // destination; it never starts another timer, animation loop, or queue.
  React.useEffect(() => {
    let shown = clampFloor(shownRef.current, total);
    let target = shown;
    let phase: Phase = "idle";
    let phaseStart = 0;
    let lastStep = 0;
    let frame = 0;
    let direction = 0;
    let animations: Animation[] = [];
    const values = latest.current.items.map((item, index) => Number(item.floor ?? index + 1));
    const numeric = values.every(Number.isSafeInteger) && new Set(values).size === total;
    const level = (index: number) => numeric ? (values[index] ?? 1) : index;
    let indicated = level(shown);

    const publish = (arrived = false) => {
      shownRef.current = shown;
      setVisual({
        index: shown,
        label: numeric ? String(indicated) : floorLabel(latest.current.items[indicated], indicated),
        phase,
        direction,
        arrived,
      });
    };

    const setDoors = (open: boolean, duration: number) => {
      const starts = doors.current.map((door) => door ? getComputedStyle(door).transform : "none");
      animations.forEach((animation) => animation.cancel());
      animations = [];
      doors.current.forEach((door, index) => {
        if (!door) return;
        const transform = `translateX(${open ? (index === 0 ? -OPEN_POSITION : OPEN_POSITION) : 0}%)`;
        door.style.transform = transform;
        if (duration > 0) {
          animations.push(door.animate([{ transform: starts[index] }, { transform }], { duration, easing: EASING }));
        }
      });
    };

    const close = (now: number) => {
      openAfterCommit.current = null;
      phase = "closing";
      phaseStart = now;
      direction = Math.sign(level(target) - indicated);
      setDoors(false, CLOSE_MS);
      publish();
    };

    const tick = (now: number) => {
      frame = 0;
      if (phase === "closing" && now - phaseStart >= CLOSE_MS) {
        phase = "travelling";
        phaseStart = now;
        lastStep = now;
        publish();
      }
      if (phase === "travelling") {
        const destination = level(target);
        const distance = Math.abs(destination - indicated);
        direction = Math.sign(destination - indicated);
        const remaining = Math.max(0, TRAVEL_MS - (now - phaseStart));
        const stepMs = Math.min(140, remaining / Math.max(1, distance));
        if (distance > 0 && now - lastStep >= stepMs) {
          indicated += direction;
          lastStep = now;
          // A large numeric gap must still fit the 1.2-second travel budget.
          if (remaining === 0) indicated = destination;
          publish();
        }
        if (indicated === destination) {
          shown = target;
          phase = "opening";
          phaseStart = Infinity;
          // Commit the new image while the doors are still shut, then open.
          openAfterCommit.current = () => {
            phaseStart = performance.now();
            everOpened.current = true;
            setDoors(true, OPEN_MS);
          };
          publish(true);
          setAnnouncement(arrivalLabel(latest.current.items[shown], shown, latest.current.arrived));
        }
      }
      if (phase === "opening" && now - phaseStart >= OPEN_MS) {
        phase = "idle";
        direction = 0;
        publish();
      }
      if (phase !== "idle") frame = requestAnimationFrame(tick);
    };

    const prefersReduced = reducedMotion || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!everOpened.current && !prefersReduced && total > 0) {
      setDoors(false, 0);
      phase = "opening";
      phaseStart = Infinity;
      openAfterCommit.current = () => {
        phaseStart = performance.now();
        everOpened.current = true;
        setDoors(true, OPEN_MS);
      };
      frame = requestAnimationFrame(tick);
    } else {
      everOpened.current = true;
      setDoors(true, 0);
    }
    publish();
    command.current = (index) => {
      if (latest.current.insideVisible) return;
      target = index;
      if (reducedMotion) {
        cancelAnimationFrame(frame);
        frame = 0;
        shown = target;
        indicated = level(target);
        phase = "idle";
        direction = 0;
        setDoors(true, 0);
        publish();
        if (total > 0) setAnnouncement(arrivalLabel(latest.current.items[shown], shown, latest.current.arrived));
        return;
      }
      if (phase === "idle" && shown === target) return;
      if (phase === "idle" || (phase === "opening" && shown !== target)) close(performance.now());
      if (!frame) frame = requestAnimationFrame(tick);
    };
    command.current(latest.current.selected);
    return () => {
      cancelAnimationFrame(frame);
      animations.forEach((animation) => animation.cancel());
      command.current = null;
      openAfterCommit.current = null;
    };
  }, [total, reducedMotion]);

  // Doors open onto a loaded photo; a slow image still opens them after 1.2 s.
  const arrivingSrc = items[clampFloor(visual.index, total)]?.src;
  React.useLayoutEffect(() => {
    if (visual.phase !== "opening" || !openAfterCommit.current) return;
    const open = () => {
      const run = openAfterCommit.current;
      openAfterCommit.current = null;
      run?.();
    };
    if (!arrivingSrc || loadedSrc === arrivingSrc || failedSrc === arrivingSrc) { open(); return; }
    const timer = window.setTimeout(open, 1200);
    return () => window.clearTimeout(timer);
  }, [visual.phase, visual.index, arrivingSrc, loadedSrc, failedSrc]);

  // Close the doors before the first client paint so the first floor arrives too.
  React.useLayoutEffect(() => {
    if (everOpened.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    doors.current.forEach((door) => { if (door) door.style.transform = "translateX(0%)"; });
  }, []);

  React.useEffect(() => {
    if (!scene) command.current?.(selected);
  }, [selected, total, reducedMotion, scene]);

  React.useEffect(() => {
    const light = travelLight.current;
    if (!light || visual.phase !== "travelling" || reducedMotion) return;
    const distance = light.parentElement?.clientHeight ?? 300;
    const down = visual.direction < 0;
    const animation = light.animate([
      { transform: `translateY(${down ? 0 : distance}px)` },
      { transform: `translateY(${down ? distance : 0}px)` },
    ], { duration: 650, iterations: Infinity });
    return () => animation.cancel();
  }, [visual.phase, visual.direction, reducedMotion]);

  const selectFloor = React.useCallback((index: number, user = true) => {
    if (user) setUserStopped(true);
    const current = latest.current;
    if (current.items.length === 0 || current.insideVisible) return;
    const next = clampFloor(index, current.items.length);
    if (next === current.selected) return;
    if (current.floor === undefined) setLocalFloor(next);
    current.onFloorChange?.(next);
  }, []);

  React.useEffect(() => {
    if (!autoplay || userStopped || reducedMotion || total < 2 || requestedInside || scene) return;
    const every = Number.isFinite(interval) ? Math.max(2300, interval) : 3200;
    const first = initialDelay === undefined || !Number.isFinite(initialDelay) ? every : Math.max(0, initialDelay);
    let timer = window.setTimeout(function advance() {
      selectFloor((latest.current.selected + 1) % total, false);
      timer = window.setTimeout(advance, every);
    }, first);
    return () => window.clearTimeout(timer);
  }, [autoplay, userStopped, reducedMotion, total, interval, initialDelay, selectFloor, requestedInside, scene]);

  const item = items[clampFloor(visual.index, total)];
  const busy = visual.phase !== "idle";
  const playing = autoplay && !userStopped && !reducedMotion && total > 1 && !requestedInside && !scene;
  const displayedLabel = displayLabel(visual.label);
  const ascendingFloors = items.map((_, index) => index);
  if (items.every((entry, index) => Number.isFinite(Number(floorLabel(entry, index))))) {
    ascendingFloors.sort((a, b) => Number(floorLabel(items[a], a)) - Number(floorLabel(items[b], b)));
  }
  const rows = widePanel
    ? Array.from({ length: Math.ceil(total / 2) }, (_, row) => ascendingFloors.slice(row * 2, row * 2 + 2)).reverse()
    : [ascendingFloors];
  const panelButtons = rows.flatMap((row, rowIndex) => row.map((index, column) => ({ index, row: rowIndex + 1, column: column + 1 })));

  const cancelFlight = React.useCallback(() => {
    flightAnimations.current.forEach((animation) => { animation.onfinish = null; animation.cancel(); });
    flightAnimations.current = [];
  }, []);

  // The stage-sized image starts with exactly the same painted object-cover
  // crop as the portrait opening, using the airplane window's vista geometry.
  const windowCrop = React.useCallback(() => {
    const source = sourceView.current;
    const opening = stepButton.current?.getBoundingClientRect();
    const stage = lookRef.current?.getBoundingClientRect();
    if (!source || !opening || !stage || !opening.width || !stage.width) return null;
    const image = source.getBoundingClientRect();
    const naturalWidth = source.naturalWidth || image.width;
    const naturalHeight = source.naturalHeight || image.height;
    const smallCover = Math.max(image.width / naturalWidth, image.height / naturalHeight);
    const fullCover = Math.max(stage.width / naturalWidth, stage.height / naturalHeight);
    const scale = smallCover / fullCover;
    const x = opening.left - stage.left + opening.width / 2;
    const y = opening.top - stage.top + opening.height / 2;
    const tx = image.left - stage.left + image.width / 2 - (x + (stage.width / 2 - x) * scale);
    const ty = image.top - stage.top + image.height / 2 - (y + (stage.height / 2 - y) * scale);
    const radius = lookRef.current?.parentElement ? getComputedStyle(lookRef.current.parentElement).borderRadius : "28px";
    return {
      clip: `inset(${opening.top - stage.top}px ${stage.right - opening.right}px ${stage.bottom - opening.bottom}px ${opening.left - stage.left}px round 0px)`,
      fullClip: `inset(0px 0px 0px 0px round ${radius})`,
      origin: `${x}px ${y}px`,
      transform: `translate(${tx}px, ${ty}px) scale(${scale})`,
    };
  }, []);

  React.useLayoutEffect(() => {
    if (!requestedInside || scene || entered.current || busy || visual.index !== selected || !item || loadedSrc !== item.src) return;
    entered.current = true;
    returnRequested.current = false;
    setScene({ item, index: visual.index });
    latest.current.onStepInside?.(item);
  }, [requestedInside, scene, busy, visual.index, selected, item, loadedSrc]);

  React.useLayoutEffect(() => {
    if (!scene) {
      if (focusAfterReturn.current) {
        focusAfterReturn.current = false;
        stepButton.current?.focus({ preventScroll: true });
      }
      return;
    }
    if (reducedMotion && closing.current) { finishReturn.current?.(); return; }
    const mask = maskRef.current;
    const view = vistaRef.current;
    const crop = windowCrop();
    if (!mask || !view || !crop) return;
    closing.current = false;
    lookRef.current?.focus({ preventScroll: true });
    mask.style.clipPath = crop.fullClip;
    view.style.transformOrigin = crop.origin;
    if (reducedMotion) { setFlight("vista"); return cancelFlight; }
    setFlight("entering");
    const clip = mask.animate([{ clipPath: crop.clip }, { clipPath: crop.fullClip }], { duration: 650, easing: EASING, fill: "both" });
    const zoom = view.animate([{ transform: crop.transform }, { transform: "translate(0px, 0px) scale(1)" }], { duration: 650, easing: EASING, fill: "both" });
    const fade = mask.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120, fill: "both" });
    const caption = captionRef.current?.animate([{ opacity: 0, transform: "translateY(20px)" }, { opacity: 1, transform: "translateY(0px)" }], { delay: 300, duration: 350, easing: EASING, fill: "both" });
    flightAnimations.current = [clip, zoom, fade, ...(caption ? [caption] : [])];
    zoom.onfinish = () => {
      if (closing.current) return;
      clip.cancel(); zoom.cancel(); fade.cancel(); caption?.cancel();
      setFlight("vista");
    };
    return cancelFlight;
  }, [scene, reducedMotion, cancelFlight, windowCrop]);

  React.useEffect(() => {
    if (!scene || flight !== "vista" || reducedMotion) return;
    const view = vistaRef.current;
    if (!view) return;
    view.style.transformOrigin = "50% 50%";
    const ambient = view.animate([{ transform: "scale(1)" }, { transform: "scale(1.04)" }], { duration: 32000, iterations: Infinity, direction: "alternate", easing: "ease-in-out" });
    flightAnimations.current.push(ambient);
    return () => ambient.cancel();
  }, [scene, flight, reducedMotion]);

  React.useLayoutEffect(() => {
    if (requestedInside || !scene || closing.current) return;
    const finish = () => {
      cancelFlight();
      closing.current = false;
      entered.current = false;
      returnRequested.current = false;
      finishReturn.current = null;
      focusAfterReturn.current = true;
      setScene(null);
    };
    const mask = maskRef.current;
    const view = vistaRef.current;
    const crop = windowCrop();
    if (!mask || !view || !crop || reducedMotion) { finish(); return; }
    const currentClip = getComputedStyle(mask).clipPath;
    const matrix = new DOMMatrixReadOnly(getComputedStyle(view).transform);
    const origin = getComputedStyle(view).transformOrigin.split(" ").map(Number.parseFloat);
    const nextOrigin = crop.origin.split(" ").map(Number.parseFloat);
    const tx = matrix.m41 + (1 - matrix.m11) * ((origin[0] ?? 0) - (nextOrigin[0] ?? 0));
    const ty = matrix.m42 + (1 - matrix.m22) * ((origin[1] ?? 0) - (nextOrigin[1] ?? 0));
    const captionOpacity = captionRef.current ? getComputedStyle(captionRef.current).opacity : "0";
    cancelFlight();
    view.style.transformOrigin = crop.origin;
    closing.current = true;
    finishReturn.current = finish;
    setFlight("returning");
    const clip = mask.animate([{ clipPath: currentClip }, { clipPath: crop.clip }], { duration: 480, easing: EASING, fill: "both" });
    const zoom = view.animate([{ transform: `translate(${tx}px, ${ty}px) scale(${matrix.m11})` }, { transform: crop.transform }], { duration: 480, easing: EASING, fill: "both" });
    const fade = mask.animate([{ opacity: 1 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], { duration: 480, fill: "both" });
    const caption = captionRef.current?.animate([{ opacity: captionOpacity }, { opacity: 0 }], { duration: 160, fill: "both" });
    flightAnimations.current = [clip, zoom, fade, ...(caption ? [caption] : [])];
    zoom.onfinish = finish;
  }, [requestedInside, scene, reducedMotion, cancelFlight, windowCrop]);

  const stepInside = () => {
    if (busy || scene || visual.index !== selected || !item || loadedSrc !== item.src) return;
    setUserStopped(true);
    if (inside === undefined) setLocalInside(true);
    onInsideChange?.(true);
  };
  const backToElevator = React.useCallback(() => {
    if (!scene || closing.current || returnRequested.current) return;
    returnRequested.current = true;
    if (inside === undefined) setLocalInside(false);
    onInsideChange?.(false);
    // A controlled host may decline the request; another input may request it again.
    queueMicrotask(() => { returnRequested.current = false; });
  }, [scene, inside, onInsideChange]);

  React.useEffect(() => {
    if (!scene) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") backToElevator(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [scene, backToElevator]);

  return (
    <div
      {...rest}
      ref={ref}
      role="region"
      aria-label={rest["aria-label"] ?? "Elevator doors image gallery"}
      aria-busy={busy}
      data-slot="elevator-doors-gallery"
      data-has-custom-panel={renderPanel ? "true" : undefined}
      data-phase={visual.phase}
      data-floor={visual.index}
      data-target={selected}
      data-inside={scene !== null}
      data-autoplay={autoplay}
      data-playing={playing}
      className={className}
    >
      <style>{ELEVATOR_STYLES}</style>
      <div
        data-cabin
        inert={scene !== null}
        style={{
          opacity: scene && flight !== "returning" ? 0.25 : 1,
          filter: scene && flight !== "returning" ? "brightness(0.5)" : "none",
          transitionDelay: scene && flight !== "returning" && !reducedMotion ? "120ms" : "0ms",
        }}
      >
        <div data-landing>
          <div
            data-indicator
            data-arrived={visual.arrived || undefined}
            data-direction={visual.direction}
            aria-hidden="true"
          >
            <span
              style={{
                fontSize: 10,
                lineHeight: 1,
                color: busy ? "#f59e0b" : undefined,
                opacity: busy ? 1 : 0.4,
                transition: "opacity 150ms ease",
              }}
            >
              {visual.direction < 0 ? "▼" : "▲"}
            </span>
            <span data-indicator-value>{displayedLabel}</span>
          </div>

          <div data-car>
            <span aria-hidden="true" className="pointer-events-none absolute inset-0" />
            <div data-doorway>
              {item ? (
                <button
                  ref={stepButton}
                  data-step-inside
                  type="button"
                  aria-label={`${text.stepInside}${item.title ? ` · ${item.title}` : ""}`}
                  disabled={busy || visual.index !== selected || loadedSrc !== item.src || failedSrc === item.src}
                  onClick={stepInside}
                >
                  <img
                    ref={sourceView}
                    data-floor-view
                    data-index={visual.index}
                    src={item.src}
                    alt={item.alt ?? item.title ?? ""}
                    draggable={false}
                    onLoad={(event) => setLoadedSrc(event.currentTarget.getAttribute("src") ?? "")}
                    onError={() => setFailedSrc(item.src)}
                    style={{ visibility: failedSrc === item.src ? "hidden" : "visible" }}
                  />
                  {failedSrc === item.src && (
                    <span
                      style={{
                        position: "absolute",
                        inset: 0,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 14,
                        color: "rgba(255,255,255,0.7)",
                      }}
                    >
                      {text.imageUnavailable}
                    </span>
                  )}
                  <span
                    data-door-caption
                    style={{ opacity: busy || loadedSrc !== item.src ? 0 : 1 }}
                  >
                    <span
                      style={{
                        display: "block",
                        marginBottom: 6,
                        fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
                        fontSize: 11,
                        textTransform: "uppercase",
                        letterSpacing: "0.18em",
                        opacity: 0.82,
                      }}
                    >
                      {text.floor} {displayLabel(floorLabel(item, visual.index))}
                    </span>
                    {item.title && (
                      <span
                        style={{
                          display: "block",
                          fontSize: 20,
                          fontWeight: 600,
                          lineHeight: 1.2,
                          letterSpacing: "-0.01em",
                        }}
                      >
                        {item.title}
                      </span>
                    )}
                    {item.caption && (
                      <span
                        style={{
                          display: "block",
                          marginTop: 6,
                          maxWidth: "30ch",
                          fontSize: 12,
                          lineHeight: 1.5,
                          opacity: 0.88,
                        }}
                      >
                        {item.caption}
                      </span>
                    )}
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 8,
                        marginTop: 14,
                        borderBottom: "1px solid rgba(255, 255, 255, 0.5)",
                        paddingBottom: 3,
                        fontSize: 12,
                        fontWeight: 500,
                      }}
                    >
                      {text.stepInside}{" "}
                      <svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M6 18 18 6M6 6h12v12" />
                      </svg>
                    </span>
                  </span>
                </button>
              ) : (
                <span
                  style={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 14,
                    color: "rgba(255,255,255,0.7)",
                  }}
                >
                  {text.empty}
                </span>
              )}

              {["left", "right"].map((side, index) => (
                <div
                  key={side}
                  ref={(node) => { doors.current[index] = node; }}
                  data-door={side}
                  aria-hidden="true"
                  style={{ transform: `translateX(${index === 0 ? -OPEN_POSITION : OPEN_POSITION}%)` }}
                />
              ))}
              {visual.phase === "travelling" && !reducedMotion && (
                <div
                  data-travel-light
                  aria-hidden="true"
                  style={{
                    pointerEvents: "none",
                    position: "absolute",
                    left: 0,
                    right: 0,
                    zIndex: 20,
                    height: 2,
                    background: "rgba(245, 158, 11, 0.75)",
                    boxShadow: "0 0 10px rgba(245, 158, 11, 0.7)",
                  }}
                  ref={travelLight}
                />
              )}
            </div>
          </div>
        </div>

        {renderPanel ? (
          <div data-custom-panel>
            {renderPanel({ selected, selectFloor, busy })}
          </div>
        ) : (
        <div
          ref={panelRef}
          data-floor-panel
          data-panel-layout={widePanel ? "two-column" : "single-row"}
          role="group"
          aria-label={text.chooseFloor}
          onKeyDown={(event) => {
            let position = ascendingFloors.indexOf(selected);
            if (event.key === "ArrowUp") position = Math.min(total - 1, position + 1);
            else if (event.key === "ArrowDown") position = Math.max(0, position - 1);
            else if (event.key === "Home") position = 0;
            else if (event.key === "End") position = total - 1;
            else return;
            const next = ascendingFloors[position];
            if (next === undefined) return;
            event.preventDefault();
            selectFloor(next);
            buttons.current[next]?.focus({ preventScroll: true });
          }}
        >
          <p>{text.chooseFloor}</p>
          <div
            style={{
              position: "relative",
              display: "grid",
              gap: widePanel ? "16px 8px" : "8px",
              gridTemplateColumns: `repeat(${widePanel ? 2 : Math.max(1, total)}, minmax(0, 1fr))`,
            }}
          >
            {panelButtons.map(({ index, row, column }) => {
              const entry = items[index];
              if (!entry) return null;
              const lampOn = selected === index && (visual.index !== selected || visual.phase === "closing" || visual.phase === "travelling");
              return (
                <button
                  key={index}
                  ref={(node) => { buttons.current[index] = node; }}
                  type="button"
                  data-floor-button={index}
                  data-floor-lamp={lampOn ? "on" : "off"}
                  style={{ gridRow: row, gridColumn: column }}
                  aria-label={`${text.floor} ${floorLabel(entry, index)}${entry.title ? ` · ${entry.title}` : ""}`}
                  aria-pressed={selected === index}
                  onClick={() => selectFloor(index)}
                >
                  <span style={{ position: "relative" }}>{displayLabel(floorLabel(entry, index))}</span>
                </button>
              );
            })}
          </div>
        </div>
        )}
      </div>
      {scene && (
        <div
          ref={lookRef}
          data-lookout
          data-flight={flight}
          role="dialog"
          aria-modal="false"
          aria-label={scene.item.title ?? `${text.floor} ${displayLabel(floorLabel(scene.item, scene.index))}`}
          tabIndex={-1}
          onClick={backToElevator}
        >
          <div ref={maskRef} data-vista-mask>
            <img ref={vistaRef} data-vista src={scene.item.src} alt={scene.item.alt ?? scene.item.title ?? ""} draggable={false} />
          </div>
          <div ref={captionRef} data-vista-caption>
            <p
              style={{
                marginBottom: 8,
                fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
                fontSize: 11,
                textTransform: "uppercase",
                letterSpacing: "0.2em",
                opacity: 0.82,
              }}
            >
              {text.floor} {displayLabel(floorLabel(scene.item, scene.index))}
            </p>
            {scene.item.title && (
              <h3 style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.015em", margin: 0 }}>
                {scene.item.title}
              </h3>
            )}
            {scene.item.caption && (
              <p style={{ marginTop: 8, fontSize: 14, opacity: 0.9, marginBottom: 0 }}>
                {scene.item.caption}
              </p>
            )}
            <p
              style={{
                marginTop: 18,
                fontSize: 11,
                textTransform: "uppercase",
                letterSpacing: "0.16em",
                opacity: 0.68,
                marginBottom: 0,
              }}
            >
              {text.returnHint}
            </p>
          </div>
          <button
            data-back-to-elevator
            type="button"
            onClick={(event) => { event.stopPropagation(); backToElevator(); }}
          >
            {text.backToElevator}
          </button>
        </div>
      )}
      <div role="status" aria-live="polite" aria-atomic="true" className="edg-sr-only">{announcement}</div>
    </div>
  );
}

export default ElevatorDoorsGallery;
