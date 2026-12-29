/** Desktop placement and the console's drag handles use logical screen coordinates. */
export interface WindowFrame {
  x: number;
  y: number;
  width: number;
  height: number;
}

export type ResizeEdge = "n" | "ne" | "e" | "se" | "s" | "sw" | "w" | "nw";

const WINDOW_MIN_WIDTH = 280;
const WINDOW_MIN_HEIGHT = 240;
const WINDOW_MAX_WIDTH = 1100;
const WINDOW_MAX_HEIGHT = 750;
const LANDSCAPE_MAX_RATIO = 1100 / 470;
const PORTRAIT_LAYOUT_RATIO = 85 / 80;

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

// Some window managers only provide the full display bounds. An unavailable
// display can also come back from Electrobun as an empty object or zeroes.
export function getWorkArea(display: { workArea?: WindowFrame; bounds?: WindowFrame }) {
  return [display.workArea, display.bounds].find(area =>
    area && [area.x, area.y, area.width, area.height].every(Number.isFinite) &&
    area.width >= 1 && area.height >= 1
  );
}

export function getInitialWindowFrame(area: WindowFrame, frameless: boolean): WindowFrame {
  // Keep the edges within reach. Linux also needs room for the title bar.
  const maxWidth = clamp(area.width - 32, WINDOW_MIN_WIDTH, WINDOW_MAX_WIDTH);
  const maxHeight = clamp(area.height - (frameless ? 32 : 64), WINDOW_MIN_HEIGHT, WINDOW_MAX_HEIGHT);
  const height = Math.floor(Math.min(maxHeight, area.height));
  const width = Math.floor(Math.min(maxWidth, area.width, height * LANDSCAPE_MAX_RATIO));
  return {
    x: Math.floor(area.x + (area.width - width) / 2),
    y: Math.floor(area.y + (area.height - height) / 2),
    width,
    height,
  };
}

export function fitsWorkArea(frame: WindowFrame, area: WindowFrame): boolean {
  // Allow one logical pixel for the round trip through a scaled display.
  return frame.width > 0 && frame.height > 0 &&
    frame.x >= area.x - 1 && frame.y >= area.y - 1 &&
    frame.x + frame.width <= area.x + area.width + 1 &&
    frame.y + frame.height <= area.y + area.height + 1;
}

function frameWithSize(
  start: WindowFrame,
  edge: ResizeEdge,
  width: number,
  height: number
): WindowFrame {
  return {
    x: edge.includes("w") ? start.x + start.width - width : start.x,
    y: edge.includes("n") ? start.y + start.height - height : start.y,
    width,
    height,
  };
}

export function getResizedFrame(
  start: WindowFrame,
  edge: ResizeEdge,
  deltaX: number,
  deltaY: number
): WindowFrame {
  let { width, height } = start;

  if (edge.includes("e")) width += deltaX;
  if (edge.includes("s")) height += deltaY;
  if (edge.includes("w")) width = start.width - deltaX;
  if (edge.includes("n")) height = start.height - deltaY;

  width = clamp(width, WINDOW_MIN_WIDTH, WINDOW_MAX_WIDTH);
  height = clamp(height, WINDOW_MIN_HEIGHT, WINDOW_MAX_HEIGHT);

  const ratio = width / height;
  if (ratio > PORTRAIT_LAYOUT_RATIO) {
    if (ratio > LANDSCAPE_MAX_RATIO) {
      const horizontalOnly = edge === "e" || edge === "w";
      const verticalOnly = edge === "n" || edge === "s";
      const horizontalChange = Math.abs(width - start.width) / start.width;
      const verticalChange = Math.abs(height - start.height) / start.height;

      if (horizontalOnly || (!verticalOnly && horizontalChange >= verticalChange)) {
        width = Math.floor(height * LANDSCAPE_MAX_RATIO);
      } else {
        height = Math.ceil(width / LANDSCAPE_MAX_RATIO);
      }
    }

    return frameWithSize(start, edge, width, height);
  }

  // The interval between the landscape breakpoint and the established portrait
  // ratio remains traversable. Blocking it makes the two orientations feel like
  // disconnected resize zones; min/max and the panoramic limit still apply.
  return frameWithSize(start, edge, width, height);
}
