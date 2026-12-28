import type { H3Event } from 'h3';
import type { PreviewConfig } from '~/types';
import { clampWeight, curatedFonts } from '~/utils/fonts';
import { isRecord, MAX_PREVIEW_BYTES, readJsonObject } from '~~/server/utils/validation';

const LAYOUTS = ['horizontal', 'stacked', 'mark-only'] as const;

/** Multipart fields that arrive as text but are numbers in the config. */
const NUMBER_FIELDS = [
  'logoScale', 'wordmarkScale', 'taglineScale', 'logoGap', 'taglineGap',
  'logoOffsetX', 'logoOffsetY', 'wordmarkLetterSpacing', 'taglineLetterSpacing',
  'defaultWordmarkWeight', 'defaultTaglineWeight',
];

function invalid(message: string): never {
  throw createError({ statusCode: 400, statusMessage: message });
}

function optionalText(value: unknown, field: string): string | undefined {
  if (value == null || value === '') return undefined;
  return typeof value === 'string' ? value : invalid(`${field} must be text`);
}

function svg(value: unknown, field: string): string {
  return typeof value === 'string' && /<svg[\s>/]/i.test(value) ? value : invalid(`${field} must be SVG markup`);
}

function number(value: unknown, field: string, fallback: number): number {
  if (value == null) return fallback;
  return typeof value === 'number' && Number.isFinite(value) ? value : invalid(`${field} must be a number`);
}

function color(value: unknown, field: string, fallback: string): string {
  if (value == null) return fallback;
  return typeof value === 'string' && /^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i.test(value)
    ? value
    : invalid(`${field} must be a hex color`);
}

function font(value: unknown, field: string): string {
  const match = curatedFonts.find(name => typeof value === 'string' && name.toLowerCase() === value.trim().toLowerCase());
  return match ?? invalid(`${field} is not one of the supported fonts`);
}

function logomark(value: unknown, index: number): PreviewConfig['logomarks'][number] {
  const mark = typeof value === 'string' ? { svg: value } : value;
  if (!isRecord(mark)) invalid(`logomarks[${index}] must be SVG markup or { label, svg }`);
  return {
    label: optionalText(mark.label, `logomarks[${index}].label`) ?? `Option ${String.fromCharCode(65 + index)}`,
    svg: svg(mark.svg, `logomarks[${index}].svg`),
  };
}

/** Checks a posted config and fills what it leaves out with the editor's own defaults. */
export function toPreviewConfig(body: Record<string, unknown>): PreviewConfig {
  const { logomarks = [], fonts = [], layout = 'stacked' } = body;
  if (!Array.isArray(logomarks)) invalid('logomarks must be a list');
  if (!Array.isArray(fonts)) invalid('fonts must be a list');

  const validLayout = LAYOUTS.find(name => name === layout)
    ?? invalid(`layout must be one of ${LAYOUTS.join(', ')}`);

  const fontNames = fonts.map((name, i) => font(name, `fonts[${i}]`));
  const firstFont = fontNames[0] ?? 'Inter';
  const wordmarkFont = body.defaultWordmarkFont ? font(body.defaultWordmarkFont, 'defaultWordmarkFont') : firstFont;
  const taglineFont = body.defaultTaglineFont ? font(body.defaultTaglineFont, 'defaultTaglineFont') : firstFont;

  const config: PreviewConfig = {
    logomarks: logomarks.map(logomark),
    wordmark: body.wordmark ? svg(body.wordmark, 'wordmark') : undefined,
    tagline: body.tagline ? svg(body.tagline, 'tagline') : undefined,
    fonts: fontNames.length ? fontNames : [firstFont],
    primaryColor: color(body.primaryColor, 'primaryColor', '#18181b'),
    accentColor: color(body.accentColor, 'accentColor', '#3b82f6'),
    backgroundColor: color(body.backgroundColor, 'backgroundColor', '#ffffff'),
    layout: validLayout,
    logoScale: number(body.logoScale, 'logoScale', 1),
    wordmarkScale: number(body.wordmarkScale, 'wordmarkScale', 1),
    taglineScale: number(body.taglineScale, 'taglineScale', 1),
    brandName: optionalText(body.brandName, 'brandName'),
    taglineText: optionalText(body.taglineText, 'taglineText'),
    defaultWordmarkFont: wordmarkFont,
    defaultTaglineFont: taglineFont,
    defaultWordmarkWeight: clampWeight(wordmarkFont, number(body.defaultWordmarkWeight, 'defaultWordmarkWeight', 700)),
    defaultTaglineWeight: clampWeight(taglineFont, number(body.defaultTaglineWeight, 'defaultTaglineWeight', 400)),
    logoGap: number(body.logoGap, 'logoGap', 1),
    taglineGap: number(body.taglineGap, 'taglineGap', 1),
    wordmarkLetterSpacing: number(body.wordmarkLetterSpacing, 'wordmarkLetterSpacing', 0),
    taglineLetterSpacing: number(body.taglineLetterSpacing, 'taglineLetterSpacing', 0),
    logoOffsetX: number(body.logoOffsetX, 'logoOffsetX', 0),
    logoOffsetY: number(body.logoOffsetY, 'logoOffsetY', 0),
  };

  if (!config.logomarks.length && !config.wordmark && !config.brandName) {
    invalid('Add a logomark, a wordmark or a brand name first');
  }
  return config;
}

/** Turns an upload form into the JSON shape: `logomark` and `fonts` repeat, the rest are single. */
async function readUploadForm(event: H3Event): Promise<Record<string, unknown>> {
  const parts = await readMultipartFormData(event) ?? [];
  if (parts.reduce((total, part) => total + part.data.length, 0) > MAX_PREVIEW_BYTES) {
    throw createError({ statusCode: 413, statusMessage: 'Request too large' });
  }

  const logomarks: { label?: string; svg: string }[] = [];
  const fonts: string[] = [];
  const body: Record<string, unknown> = { logomarks, fonts };

  for (const { name, filename, data } of parts) {
    if (!name) continue;
    const value = data.toString('utf8');
    if (name === 'logomark') logomarks.push({ label: filename?.replace(/\.svg$/i, ''), svg: value });
    else if (name === 'fonts') fonts.push(...value.split(',').filter(part => part.trim()));
    else if (NUMBER_FIELDS.includes(name)) body[name] = value.trim() ? Number(value) : undefined;
    else if (name !== 'logomarks') body[name] = value;
  }
  return body;
}

export async function readPreviewConfig(event: H3Event): Promise<PreviewConfig> {
  const isForm = getRequestHeader(event, 'content-type')?.startsWith('multipart/form-data');
  return toPreviewConfig(isForm ? await readUploadForm(event) : await readJsonObject(event, MAX_PREVIEW_BYTES));
}
