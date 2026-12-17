import { Box, Typography } from '@mui/material';
import EventIcon from '@mui/icons-material/EventOutlined';
import ChatIcon from '@mui/icons-material/ChatBubbleOutlined';
import { statusColor } from '../../theme/statusColors';
import { HAIRLINE, INK_SECONDARY } from '../../theme/tokens';
import { formatDateTime, formatShortDate } from '../../utils/format';
import EmptyState from '../EmptyState';

export default function UpdateTimeline({ updates }) {
  if (updates.length === 0) {
    return <EmptyState icon={ChatIcon} title="No updates yet" message="Log a call or follow-up to start the history." />;
  }

  return (
    <Box component="ol" aria-label="Update history" sx={{ listStyle: 'none', m: 0, p: 0 }}>
      {updates.map((update, index) => {
        const last = index === updates.length - 1;
        return (
          <Box
            component="li"
            key={update.id}
            sx={{
              position: 'relative',
              pl: 3.5,
              pb: last ? 0 : 3,
              '&::before': { content: '""', position: 'absolute', left: 4.5, top: 20, bottom: 0, width: '1px', bgcolor: HAIRLINE, display: last ? 'none' : 'block' },
            }}
          >
            <Box aria-hidden="true" sx={{ position: 'absolute', left: 0, top: 6, width: 10, height: 10, borderRadius: '50%', bgcolor: statusColor(update.status_name) }} />
            <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', columnGap: 1.5, rowGap: 0.5 }}>
              <Typography sx={{ fontWeight: 600 }}>{update.status_name}</Typography>
              {update.next_interaction_date && (
                <Box
                  component="span"
                  sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, height: 22, px: 1, borderRadius: '980px', bgcolor: 'rgba(0, 0, 0, 0.05)', color: INK_SECONDARY, fontSize: '0.75rem', fontWeight: 500 }}
                >
                  <EventIcon aria-hidden="true" sx={{ fontSize: '0.875rem !important' }} />
                  {`Next: ${formatShortDate(update.next_interaction_date)}`}
                </Box>
              )}
            </Box>
            <Typography sx={{ mt: 0.5, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{update.message}</Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
              {update.created_by_name} · {formatDateTime(update.created_at)}
            </Typography>
          </Box>
        );
      })}
    </Box>
  );
}
