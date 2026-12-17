import { Box, CircularProgress } from '@mui/material';

export default function FullPageLoader() {
  return (
    <Box role="status" aria-label="Loading" sx={{ minHeight: '100dvh', display: 'grid', placeItems: 'center' }}>
      <CircularProgress size={24} sx={{ color: 'text.secondary' }} />
    </Box>
  );
}
