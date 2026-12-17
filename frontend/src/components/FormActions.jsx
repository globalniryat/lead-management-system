import { Box } from '@mui/material';
import { glass } from '../theme/glass';

export default function FormActions({ children, sticky = false }) {
  return (
    <Box
      sx={(theme) => ({
        display: 'flex',
        justifyContent: 'flex-end',
        gap: 1,
        pt: 1,
        '& > *': { flex: { xs: 1, sm: 'none' } },
        ...(sticky && {
          [theme.breakpoints.down('sm')]: {
            ...glass('bar'),
            position: 'sticky',
            bottom: 0,
            zIndex: 4,
            mx: -2.5,
            mb: -2.5,
            px: 2.5,
            py: 1.5,
            pb: 'max(12px, env(safe-area-inset-bottom))',
            borderRadius: '0 0 20px 20px',
            boxShadow: '0 -1px 0 rgba(0, 0, 0, 0.06)',
          },
        }),
      })}
    >
      {children}
    </Box>
  );
}
