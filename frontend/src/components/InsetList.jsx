import { useId } from 'react';
import { Box } from '@mui/material';
import ChevronIcon from '@mui/icons-material/ChevronRightRounded';
import { Link as RouterLink } from 'react-router-dom';
import { CANVAS, DURATION, EASE, FILL, HAIRLINE, INK_TERTIARY, transition } from '../theme/tokens';
import SectionHeading from './SectionHeading';
import Surface from './Surface';

const rowSeparator = {
  position: 'relative',
  '&:not(:last-of-type)::after': { content: '""', position: 'absolute', left: 16, right: 0, bottom: 0, height: '1px', bgcolor: HAIRLINE },
};

// A row that links to a page shows a chevron. A row with its own trailing control (menu, switch) does not, so there is one clear affordance.
export function InsetListItem({ to, children, trailing }) {
  const rowSx = { flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 1, minHeight: 56, pl: 2, pr: trailing ? 0.5 : 2, py: 1, color: 'inherit', textDecoration: 'none' };
  const content = (
    <>
      <Box sx={{ flex: 1, minWidth: 0 }}>{children}</Box>
      {to && !trailing && <ChevronIcon aria-hidden="true" sx={{ color: INK_TERTIARY, flexShrink: 0, mr: -0.5 }} />}
    </>
  );

  return (
    <Box component="li" sx={{ ...rowSeparator, display: 'flex', alignItems: 'center', animation: `lmsFade ${DURATION} ${EASE} both` }}>
      {to ? (
        <Box
          component={RouterLink}
          to={to}
          sx={{ ...rowSx, alignSelf: 'stretch', transition: transition('background-color'), '&:hover': { bgcolor: CANVAS }, '&:active': { bgcolor: FILL } }}
        >
          {content}
        </Box>
      ) : (
        <Box sx={rowSx}>{content}</Box>
      )}
      {trailing && <Box sx={{ pr: 1, flexShrink: 0, display: 'flex', alignItems: 'center' }}>{trailing}</Box>}
    </Box>
  );
}

export default function InsetList({ title, children }) {
  const headingId = useId();
  return (
    <Box component="section" aria-labelledby={headingId}>
      <SectionHeading id={headingId} title={title} />
      <Surface component="ul" sx={{ listStyle: 'none', m: 0, p: 0, overflow: 'hidden' }}>
        {children}
      </Surface>
    </Box>
  );
}
