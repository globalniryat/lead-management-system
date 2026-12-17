import { Box } from '@mui/material';
import { INK } from '../theme/tokens';

export default function AppMark({ size = 28 }) {
  return (
    <Box
      aria-hidden="true"
      sx={{ width: size, height: size, flexShrink: 0, borderRadius: `${Math.round(size * 0.28)}px`, bgcolor: INK, display: 'grid', placeItems: 'center' }}
    >
      <svg width={size * 0.56} height={size * 0.56} viewBox="0 0 16 16" fill="#fff">
        <rect x="1.5" y="9" width="3" height="5.5" rx="1.5" />
        <rect x="6.5" y="5.5" width="3" height="9" rx="1.5" />
        <rect x="11.5" y="1.5" width="3" height="13" rx="1.5" />
      </svg>
    </Box>
  );
}
