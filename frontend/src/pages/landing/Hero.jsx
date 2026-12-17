import { Link as RouterLink } from 'react-router-dom';
import { Box, Button, Typography } from '@mui/material';
import { glass } from '../../theme/glass';
import { INK, TOP_BAR_HEIGHT } from '../../theme/tokens';
import { HERO } from './content';
import { hiddenWhilePending, onDark, wrap } from './styles';

export default function Hero({ access }) {
  return (
    <Box
      sx={{
        position: 'relative',
        isolation: 'isolate',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'flex-end',
        minHeight: `max(560px, min(calc(90svh - ${TOP_BAR_HEIGHT}px), 760px))`,
        bgcolor: INK,
        color: '#fff',
      }}
    >
      <Box
        component="img"
        src={HERO.image.src}
        width={HERO.image.width}
        height={HERO.image.height}
        alt={HERO.image.alt}
        fetchPriority="high"
        sx={{ position: 'absolute', inset: 0, zIndex: -2, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 35%' }}
      />
      <Box aria-hidden="true" sx={{ position: 'absolute', inset: 0, zIndex: -1, background: 'linear-gradient(to top, rgba(0, 0, 0, 0.78) 0%, rgba(0, 0, 0, 0.5) 42%, rgba(0, 0, 0, 0.12) 100%)' }} />
      <Box sx={{ ...wrap, width: '100%', pt: 10, pb: { xs: 6, md: 10 } }}>
        <Typography variant="h1" sx={{ ...onDark, maxWidth: 880, fontSize: { xs: '2.5rem', sm: '4rem', lg: '5rem' }, fontWeight: 700, lineHeight: 1.04, letterSpacing: '-0.035em' }}>
          {HERO.title}
        </Typography>
        <Typography sx={{ mt: 2.5, maxWidth: 600, color: 'rgba(255, 255, 255, 0.92)', fontSize: { xs: '1.0625rem', md: '1.375rem' }, lineHeight: 1.4, letterSpacing: '-0.015em' }}>
          {HERO.subtitle}
        </Typography>
        <Box sx={{ mt: 4, display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
          <Button component="a" href="#properties" variant="contained" size="large">
            View properties
          </Button>
          <Button
            component={RouterLink}
            to={access.to}
            variant="contained"
            size="large"
            sx={{ ...glass('sheet'), backgroundColor: 'rgba(255, 255, 255, 0.9)', color: INK, '&:hover': { backgroundColor: '#fff' }, ...hiddenWhilePending(access) }}
          >
            {access.label}
          </Button>
        </Box>
      </Box>
    </Box>
  );
}
