import { INK_SECONDARY, TOP_BAR_HEIGHT } from '../../theme/tokens';

export const wrap = { maxWidth: 1200, mx: 'auto', px: { xs: 2.5, sm: 4 } };
export const band = (bgcolor) => ({ bgcolor, py: { xs: 9, md: 14 }, scrollMarginTop: `${TOP_BAR_HEIGHT}px` });
export const heading = { fontSize: { xs: '2rem', md: '3rem' }, lineHeight: 1.08, letterSpacing: '-0.03em' };
export const lede = { color: INK_SECONDARY, fontSize: { xs: '1.0625rem', md: '1.3125rem' }, lineHeight: 1.4, letterSpacing: '-0.015em' };
export const onDark = { color: '#fff' };
export const hiddenWhilePending = (access) => ({ visibility: access.pending ? 'hidden' : 'visible' });
