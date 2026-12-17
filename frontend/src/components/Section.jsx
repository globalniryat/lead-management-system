import { useId } from 'react';
import { Box } from '@mui/material';
import SectionHeading from './SectionHeading';
import Surface from './Surface';

export default function Section({ title, action, children, padded = true }) {
  const headingId = useId();
  return (
    <Box component="section" aria-labelledby={title ? headingId : undefined}>
      {(title || action) && <SectionHeading id={headingId} title={title} action={action} />}
      <Surface sx={{ p: padded ? { xs: 2.5, sm: 3 } : 0, overflow: padded ? undefined : 'hidden' }}>{children}</Surface>
    </Box>
  );
}
