import { Link as RouterLink } from 'react-router-dom';
import { Box, Button, Link, Typography } from '@mui/material';
import { CANVAS, INK, RADIUS } from '../../theme/tokens';
import { CONTACT } from './content';
import { band, heading, hiddenWhilePending, lede, onDark, wrap } from './styles';

export default function Contact({ access, contactEmail }) {
  const copy = contactEmail ? CONTACT.withEmail : CONTACT.staffOnly;
  return (
    <Box component="section" id="contact" aria-labelledby="contact-title" sx={band('#fff')}>
      <Box sx={wrap}>
        <Box sx={{ bgcolor: INK, color: '#fff', borderRadius: `${RADIUS.card}px`, px: { xs: 3, md: 8 }, py: { xs: 6, md: 10 }, textAlign: 'center' }}>
          <Typography id="contact-title" variant="h2" sx={{ ...heading, ...onDark }}>
            {copy.title}
          </Typography>
          <Typography sx={{ ...lede, color: 'rgba(255, 255, 255, 0.8)', mt: 2, mx: 'auto', maxWidth: 560 }}>{copy.text}</Typography>
          <Box sx={{ mt: 4, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: 1.5 }}>
            <Button
              component={RouterLink}
              to={access.to}
              variant="contained"
              size="large"
              sx={{ bgcolor: '#fff', color: INK, '&:hover': { bgcolor: CANVAS }, ...hiddenWhilePending(access) }}
            >
              {access.label}
            </Button>
            {contactEmail && (
              <Link href={`mailto:${contactEmail}`} underline="hover" sx={{ color: '#fff', fontSize: '1.0625rem', minHeight: 44, display: 'inline-flex', alignItems: 'center', px: 1.5 }}>
                {contactEmail}
              </Link>
            )}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
