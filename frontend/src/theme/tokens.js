export const ACCENT = '#0071e3';
export const ACCENT_HOVER = '#0077ed';
export const ACCENT_PRESSED = '#006edb';
export const ACCENT_TEXT = '#0062c4';

export const INK = '#1d1d1f';
export const INK_SECONDARY = '#66666b';
export const INK_TERTIARY = '#86868b';
export const CANVAS = '#f5f5f7';
export const FILL = '#e8e8ed';
export const HAIRLINE = 'rgba(0, 0, 0, 0.08)';
export const INPUT_BORDER = '#d2d2d7';
export const INPUT_BORDER_HOVER = '#aeaeb2';

export const SUCCESS = '#34c759';
export const SUCCESS_TEXT = '#248a3d';
export const DESTRUCTIVE = '#ff3b30';
export const DESTRUCTIVE_TEXT = '#d70015';
export const WARNING_TEXT = '#b25000';

export const RADIUS = { control: 12, surface: 20, sheet: 24, card: 28, pill: 980 };

export const EASE = 'cubic-bezier(0.4, 0, 0.6, 1)';
export const DURATION = '0.32s';
export const transition = (...properties) => properties.map((property) => `${property} ${DURATION} ${EASE}`).join(', ');

export const FOCUS_RING = '0 0 0 4px rgba(0, 113, 227, 0.28)';
// Below this width tables become card lists and the dashboard stacks. The sidebar switches at MUI's md (900px).
export const TABLET_MIN_WIDTH = 720;
export const COARSE_POINTER = '@media (pointer: coarse)';

export const TOP_BAR_HEIGHT = 48;
export const SIDEBAR_WIDTH = 244;

export const FONT_STACK = [
  '"SF Pro Text"',
  '"SF Pro Display"',
  '-apple-system',
  'BlinkMacSystemFont',
  '"Inter Variable"',
  '"Inter"',
  '"Segoe UI"',
  'system-ui',
  'sans-serif',
].join(',');

export const AMBIENT_WASH = [
  'radial-gradient(60vmax 45vmax at 0% 0%, rgba(0, 113, 227, 0.10), transparent 70%)',
  'radial-gradient(55vmax 42vmax at 100% 0%, rgba(175, 82, 222, 0.08), transparent 70%)',
  'radial-gradient(70vmax 45vmax at 50% 100%, rgba(255, 149, 0, 0.05), transparent 70%)',
].join(', ');
