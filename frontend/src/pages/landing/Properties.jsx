import { Box, Chip, Link, Typography } from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForwardRounded';
import { glass } from '../../theme/glass';
import { INK, RADIUS, transition } from '../../theme/tokens';
import { PROPERTIES } from './content';
import { band, heading, lede, onDark, wrap } from './styles';

export function PropertyCard({ item, contactEmail }) {
  const { title, location, type, image, tall, wide } = item;
  return (
    <Box
      component="article"
      sx={(theme) => ({
        position: 'relative',
        isolation: 'isolate',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
        borderRadius: `${RADIUS.card}px`,
        bgcolor: INK,
        color: '#fff',
        p: { xs: 2.5, md: 3 },
        ...(tall && { gridRow: { sm: 'span 2' } }),
        ...(wide && { gridColumn: { sm: 'span 2' } }),
        [theme.breakpoints.down('sm')]: { minHeight: tall ? 440 : 340 },
        '&:hover img': { transform: 'scale(1.03)' },
      })}
    >
      <Box
        component="img"
        src={image.src}
        width={image.width}
        height={image.height}
        alt={image.alt}
        loading="lazy"
        sx={{ position: 'absolute', inset: 0, zIndex: -2, width: '100%', height: '100%', objectFit: 'cover', transition: transition('transform') }}
      />
      <Box aria-hidden="true" sx={{ position: 'absolute', inset: 0, zIndex: -1, background: 'linear-gradient(to top, rgba(0, 0, 0, 0.84) 0%, rgba(0, 0, 0, 0.55) 38%, rgba(0, 0, 0, 0) 72%)' }} />
      <Chip label={type} sx={{ ...glass('sheet'), position: 'absolute', top: 20, left: 20, height: 28, color: INK, fontWeight: 500 }} />
      <Typography variant="h3" component="h3" sx={{ ...onDark, fontSize: { xs: '1.5rem', md: '1.75rem' }, fontWeight: 600, letterSpacing: '-0.025em' }}>
        {title}
      </Typography>
      <Typography sx={{ mt: 0.5, color: 'rgba(255, 255, 255, 0.9)', fontSize: '1rem' }}>{location}</Typography>
      {contactEmail && (
        <Link
          href={`mailto:${contactEmail}?subject=${encodeURIComponent(`Enquiry about ${title}`)}`}
          underline="hover"
          aria-label={`Enquire about ${title}`}
          sx={{ mt: 1.5, alignSelf: 'flex-start', display: 'inline-flex', alignItems: 'center', gap: 0.5, minHeight: { xs: 44, md: 24 }, color: '#fff', fontWeight: 500 }}
        >
          Enquire <ArrowForwardIcon sx={{ fontSize: '1rem !important' }} />
        </Link>
      )}
    </Box>
  );
}

export default function Properties({ contactEmail }) {
  return (
    <Box component="section" id="properties" aria-labelledby="properties-title" sx={band('#fff')}>
      <Box sx={wrap}>
        <Typography id="properties-title" variant="h2" sx={heading}>
          {PROPERTIES.title}
        </Typography>
        <Typography sx={{ ...lede, mt: 1.5 }}>{PROPERTIES.subtitle}</Typography>
        <Box sx={{ mt: { xs: 5, md: 7 }, display: 'grid', gap: { xs: 2, md: 2.5 }, gridTemplateColumns: { sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' }, gridAutoRows: { sm: 300, md: 340 } }}>
          {PROPERTIES.items.map((item) => (
            <PropertyCard key={item.title} item={item} contactEmail={contactEmail} />
          ))}
        </Box>
      </Box>
    </Box>
  );
}
