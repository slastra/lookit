import type { EditorState, PreviewConfig } from '~/types';

/** Unpacks a shared preview back into what the editor holds, so it can be worked on again. */
export function previewToEditorState(config: PreviewConfig): EditorState {
  const fonts = config.fonts.map(toFontName);
  const firstFont = fonts[0] ?? 'Inter';

  return {
    logomarks: config.logomarks.length ? config.logomarks : [{ label: 'Option A', svg: null }],
    wordmark: config.wordmark ?? null,
    taglineSvg: config.tagline ?? null,
    wordmarkLine2: config.wordmarkLine2 ?? emptyWordmarkLine2(),
    lockTaglineWidth: config.lockTaglineWidth ?? false,
    brandName: config.brandName ?? '',
    taglineText: config.taglineText ?? '',
    selectedFonts: fonts.length ? fonts : [firstFont],
    wordmarkFont: toFontName(config.defaultWordmarkFont ?? firstFont),
    wordmarkFontWeight: config.defaultWordmarkWeight ?? 700,
    taglineFont: toFontName(config.defaultTaglineFont ?? firstFont),
    taglineFontWeight: config.defaultTaglineWeight ?? 400,
    primaryColor: config.primaryColor,
    accentColor: config.accentColor,
    bgColor: config.backgroundColor,
    layout: config.layout,
    logoScale: config.logoScale,
    wordmarkScale: config.wordmarkScale,
    taglineScale: config.taglineScale,
    logoGap: config.logoGap ?? 1,
    taglineGap: config.taglineGap ?? 1,
    logoOffsetX: config.logoOffsetX ?? 0,
    logoOffsetY: config.logoOffsetY ?? 0,
    wordmarkLetterSpacing: config.wordmarkLetterSpacing ?? 0,
    taglineLetterSpacing: config.taglineLetterSpacing ?? 0,
  };
}
