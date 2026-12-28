/** Where a line's visible letterforms sit, in ems from the start of its box. */
export interface TextMetrics {
  /** Left edge of the first letter. */
  left: number;
  /** Right edge of the last letter. */
  right: number;
  /** Full width of the box, including the letter spacing CSS adds after the last letter. */
  advance: number;
}

/** Measured large, so hinting and rounding don't show up in the ratios. */
const MEASURE_PX = 200;

// Shared by every lockup on the page: one canvas, one record of which faces were asked for.
const requested = new Set<string>();
const fontsLoaded = ref(0);
let context: CanvasRenderingContext2D | null = null;

/** A face that isn't in yet measures as its fallback, so fetch it and have readers measure again. */
function requestFont(font: string, text: string) {
  const key = `${font}|${text}`;
  if (requested.has(key) || document.fonts.check(font, text)) return;
  requested.add(key);
  document.fonts.load(font, text)
    .then(() => { fontsLoaded.value++; })
    .catch(() => { requested.delete(key); });
}

/** The line's width as the page lays it out: kerning, ligatures and letter spacing included. */
function layoutWidth(text: string, font: string, letterSpacing: number): number {
  const probe = document.createElement('span');
  probe.textContent = text;
  probe.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap';
  probe.style.font = font;
  probe.style.letterSpacing = `${letterSpacing}em`;
  document.body.append(probe);
  const { width } = probe.getBoundingClientRect();
  probe.remove();
  return width;
}

/**
 * Canvas knows where a glyph's edges are but runs a fraction of a percent off
 * the page's own text width, enough to show against SVG artwork. So it supplies
 * only the slivers at either end, and layout supplies the width between.
 *
 * Reactive when called inside a computed: re-runs once a missing font arrives.
 */
export function measureText(rawText: string, family: string, weight: number, letterSpacing: number): TextMetrics | null {
  // Matches how the browser collapses whitespace when it lays the line out.
  const text = rawText.trim().replace(/\s+/g, ' ');
  context ??= document.createElement('canvas').getContext('2d');
  if (!text || !context) return null;

  void fontsLoaded.value;
  const font = `${weight} ${MEASURE_PX}px "${family}"`;
  requestFont(font, text);
  context.font = font;

  const ink = context.measureText(text);
  const advance = layoutWidth(text, font, letterSpacing) / MEASURE_PX;
  const left = -ink.actualBoundingBoxLeft / MEASURE_PX;
  const right = advance - letterSpacing - (ink.width - ink.actualBoundingBoxRight) / MEASURE_PX;
  return right > left ? { left, right, advance } : null;
}
