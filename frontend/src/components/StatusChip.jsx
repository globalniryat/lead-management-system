import { Box } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { statusColor } from '../theme/statusColors';

export function StatusDot({ color, size = 8 }) {
  return <Box component="span" aria-hidden="true" sx={{ width: size, height: size, borderRadius: '50%', bgcolor: color, flexShrink: 0 }} />;
}

export default function StatusChip({ name, variant = 'dot' }) {
  const color = statusColor(name);
  const badge = variant === 'badge';
  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        minWidth: 0,
        color: 'text.primary',
        ...(badge && { height: 24, px: 1.25, borderRadius: '980px', bgcolor: alpha(color, 0.14), fontSize: '0.8125rem', fontWeight: 500 }),
      }}
    >
      <StatusDot color={color} />
      <Box component="span" sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {name}
      </Box>
    </Box>
  );
}
