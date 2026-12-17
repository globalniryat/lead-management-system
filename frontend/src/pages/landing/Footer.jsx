import { Link as RouterLink } from 'react-router-dom';
import { Box, Link, Typography } from '@mui/material';
import { CANVAS, INK_SECONDARY } from '../../theme/tokens';
import { COMPANY_NAME } from '../../utils/config';
import Wordmark from './Wordmark';
import { hiddenWhilePending, wrap } from './styles';

export default function Footer({ access }) {
  return (
    <Box component="footer" sx={{ bgcolor: CANVAS, py: 5 }}>
      <Box sx={{ ...wrap, display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
        <Box sx={{ display: 'grid', gap: 1.5 }}>
          <Wordmark />
          <Typography variant="body2" sx={{ color: INK_SECONDARY }}>
            &copy; {new Date().getFullYear()} {COMPANY_NAME}. Sample content for demonstration.
          </Typography>
        </Box>
        <Link
          component={RouterLink}
          to={access.to}
          underline="hover"
          sx={{ minHeight: { xs: 44, md: 'auto' }, display: 'inline-flex', alignItems: 'center', fontSize: '0.875rem', ...hiddenWhilePending(access) }}
        >
          {access.label}
        </Link>
      </Box>
    </Box>
  );
}
