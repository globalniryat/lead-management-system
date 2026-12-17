import { Box, Typography } from '@mui/material';
import { INK } from '../../theme/tokens';
import { COMPANY_NAME } from '../../utils/config';

export default function Wordmark({ light = false }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, color: light ? '#fff' : INK }}>
      <Box aria-hidden="true" sx={{ width: 28, height: 28, borderRadius: '8px', bgcolor: light ? '#fff' : INK, color: light ? INK : '#fff', display: 'grid', placeItems: 'center' }}>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
          <path d="M8 1.5 14.5 7v7.5h-4.25V10h-4.5v4.5H1.5V7z" />
        </svg>
      </Box>
      <Typography component="span" noWrap sx={{ fontSize: '1.0625rem', fontWeight: 600, letterSpacing: '-0.02em' }}>
        {COMPANY_NAME}
      </Typography>
    </Box>
  );
}
