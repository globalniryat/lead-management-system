import { Box, Typography } from '@mui/material';
import ApartmentIcon from '@mui/icons-material/ApartmentOutlined';
import SupportAgentIcon from '@mui/icons-material/SupportAgentOutlined';
import VerifiedIcon from '@mui/icons-material/VerifiedOutlined';
import { ACCENT_TEXT, CANVAS, INK_SECONDARY } from '../../theme/tokens';
import { WHY } from './content';
import { band, heading, lede, wrap } from './styles';

const ICONS = { portfolio: ApartmentIcon, process: VerifiedIcon, care: SupportAgentIcon };

export default function WhyUs() {
  return (
    <Box component="section" id="why" aria-labelledby="why-title" sx={band(CANVAS)}>
      <Box sx={wrap}>
        <Typography id="why-title" variant="h2" sx={heading}>
          {WHY.title}
        </Typography>
        <Typography sx={{ ...lede, mt: 1.5, maxWidth: 640 }}>{WHY.subtitle}</Typography>
        <Box sx={{ mt: { xs: 5, md: 7 }, display: 'grid', gap: { xs: 4, md: 6 }, gridTemplateColumns: { sm: 'repeat(3, 1fr)' } }}>
          {WHY.points.map(({ icon, title, text }) => {
            const Icon = ICONS[icon];
            return (
              <Box key={title}>
                <Box aria-hidden="true" sx={{ width: 48, height: 48, borderRadius: '14px', bgcolor: 'rgba(0, 113, 227, 0.1)', color: ACCENT_TEXT, display: 'grid', placeItems: 'center' }}>
                  <Icon sx={{ fontSize: '1.625rem !important' }} />
                </Box>
                <Typography variant="h4" component="h3" sx={{ mt: 2.5, fontSize: '1.375rem' }}>
                  {title}
                </Typography>
                <Typography sx={{ mt: 1, color: INK_SECONDARY, fontSize: '1.0625rem', lineHeight: 1.45 }}>{text}</Typography>
              </Box>
            );
          })}
        </Box>
      </Box>
    </Box>
  );
}
