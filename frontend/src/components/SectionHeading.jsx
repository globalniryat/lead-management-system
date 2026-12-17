import { Box, Typography } from '@mui/material';

export default function SectionHeading({ id, title, action }) {
  return (
    <Box sx={{ px: 0.5, mb: 1.25, display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 2 }}>
      <Typography id={id} variant="h4" component="h2">
        {title}
      </Typography>
      {action}
    </Box>
  );
}
