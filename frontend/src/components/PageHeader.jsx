import { useRef } from 'react';
import { Box, IconButton, Typography } from '@mui/material';
import BackIcon from '@mui/icons-material/ArrowBackIosNewRounded';
import { Link as RouterLink } from 'react-router-dom';
import { useCollapsingTitle } from './pageChrome';

export default function PageHeader({ title, subtitle, actions, primaryAction, backTo }) {
  const titleRef = useRef(null);
  useCollapsingTitle(typeof title === 'string' ? title : '', titleRef);

  return (
    <Box
      sx={{
        mb: { xs: 2.5, md: 3 },
        display: 'flex',
        flexDirection: { xs: 'column', sm: 'row' },
        alignItems: { sm: 'flex-end' },
        justifyContent: 'space-between',
        gap: { xs: 2, sm: 3 },
      }}
    >
      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, alignItems: 'flex-start', gap: { xs: 0.5, sm: 1 }, minWidth: 0 }}>
        {backTo && (
          <IconButton
            component={RouterLink}
            to={backTo}
            aria-label="Back"
            edge="start"
            sx={{ mt: { sm: 0.5, md: 1 }, ml: { xs: -0.5, sm: -1 }, bgcolor: 'rgba(0, 0, 0, 0.05)', color: 'text.primary', flexShrink: 0 }}
          >
            <BackIcon sx={{ fontSize: '1rem !important' }} />
          </IconButton>
        )}
        <Box sx={{ minWidth: 0 }}>
          <Typography ref={titleRef} variant="h1" component="h1" sx={{ fontSize: { xs: '2.125rem', md: '2.5rem' }, textWrap: 'balance', overflowWrap: 'anywhere' }}>
            {title}
          </Typography>
          {subtitle && (
            <Typography component="div" sx={{ color: 'text.secondary', mt: 0.5, fontSize: '1.0625rem', lineHeight: '24px', letterSpacing: '-0.02em' }}>
              {subtitle}
            </Typography>
          )}
        </Box>
      </Box>
      {(actions || primaryAction) && (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, flexShrink: 0, '& > *': { flex: { xs: '1 1 0', sm: 'none' } } }}>
          {actions}
          {primaryAction}
        </Box>
      )}
    </Box>
  );
}
