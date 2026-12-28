/** Second line of the wordmark. Shares the wordmark's font, weight and color. */
export interface WordmarkLine2 {
  /** Artwork wins over text, as it does for line 1. */
  svg?: string;
  text: string;
  /** Relative to line 1. Ignored while the width is locked. */
  scale: number;
  gap: number;
  letterSpacing: number;
  /** Size the line so it spans exactly the width of line 1. */
  lockWidth: boolean;
}

export interface PreviewConfig {
  logomarks: { label: string; svg: string }[];
  wordmark?: string;
  tagline?: string;
  wordmarkLine2?: WordmarkLine2;
  /** Size the tagline so it spans exactly the width of wordmark line 1. */
  lockTaglineWidth?: boolean;
  fonts: string[];
  accentColor: string;
  primaryColor: string;
  layout: 'horizontal' | 'stacked' | 'mark-only';
  logoScale: number;
  wordmarkScale: number;
  taglineScale: number;
  backgroundColor: string;
  brandName?: string;
  taglineText?: string;
  defaultWordmarkFont?: string;
  defaultTaglineFont?: string;
  defaultWordmarkWeight?: number;
  defaultTaglineWeight?: number;
  logoGap: number;
  taglineGap: number;
  wordmarkLetterSpacing: number;
  taglineLetterSpacing: number;
  logoOffsetX: number;
  logoOffsetY: number;
}

export interface SelectionLockup {
  logomarkIndex: number;
  wordmarkFont: string;
  wordmarkFontWeight: number;
  taglineFont: string;
  taglineFontWeight: number;
  primaryColor: string;
  accentColor: string;
  layout: 'horizontal' | 'stacked' | 'mark-only';
  logoScale: number;
  wordmarkScale: number;
  taglineScale: number;
  backgroundColor: string;
  logoGap: number;
  taglineGap: number;
  wordmarkLetterSpacing: number;
  taglineLetterSpacing: number;
  logoOffsetX: number;
  logoOffsetY: number;
}

export interface Selection {
  id: string;
  preview_id: string;
  name: string;
  lockup: SelectionLockup;
  message: string | null;
  created_at: number;
}

/** Everything the editor holds, as saved to a session. */
export interface EditorState {
  logomarks: { label: string; svg: string | null }[];
  wordmark: string | null;
  taglineSvg: string | null;
  wordmarkLine2: WordmarkLine2;
  lockTaglineWidth: boolean;
  brandName: string;
  taglineText: string;
  selectedFonts: string[];
  wordmarkFont: string;
  wordmarkFontWeight: number;
  taglineFont: string;
  taglineFontWeight: number;
  primaryColor: string;
  accentColor: string;
  bgColor: string;
  layout: 'horizontal' | 'stacked' | 'mark-only';
  logoScale: number;
  wordmarkScale: number;
  taglineScale: number;
  logoGap: number;
  taglineGap: number;
  logoOffsetX: number;
  logoOffsetY: number;
  wordmarkLetterSpacing: number;
  taglineLetterSpacing: number;
}

export interface EditorSession {
  id: string;
  name: string;
  updatedAt: number;
  state: EditorState;
}
