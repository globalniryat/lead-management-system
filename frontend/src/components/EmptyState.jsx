import { Box, Typography } from '@mui/material';
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';
import { INK_TERTIARY } from '../theme/tokens';

export default function EmptyState({ title, message, action, icon: Icon = InboxOutlinedIcon }) {
  return (
    <Box sx={{ py: 8, px: 3, textAlign: 'center', display: 'grid', justifyItems: 'center', gap: 1 }}>
      <Icon aria-hidden="true" sx={{ fontSize: 48, color: INK_TERTIARY, mb: 1 }} />
      <Typography variant="h4" component="h2">
        {title}
      </Typography>
      {message && <Typography sx={{ color: 'text.secondary', maxWidth: 380, textWrap: 'pretty' }}>{message}</Typography>}
      {action && <Box sx={{ mt: 2 }}>{action}</Box>}
    </Box>
  );
}
