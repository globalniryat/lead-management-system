import { Box, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { statusColor } from '../theme/statusColors';
import { CANVAS, FILL, INK_SECONDARY, transition } from '../theme/tokens';
import { leadsByStatusPath } from '../utils/constants';
import { StatusDot } from './StatusChip';

const SIZE = 168;
const STROKE = 10;
const GAP = STROKE + 3;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const percentOf = (count, total) => (total > 0 ? Math.round((count / total) * 100) : 0);

export function DonutChart({ segments, total }) {
  const visible = segments
    .filter((segment) => segment.value > 0)
    .map((segment, index, all) => ({
      ...segment,
      length: (segment.value / total) * CIRCUMFERENCE,
      before: all.slice(0, index).reduce((sum, other) => sum + (other.value / total) * CIRCUMFERENCE, 0),
    }));
  const label = total > 0 ? `Leads by status: ${segments.map((segment) => `${segment.label} ${segment.value}`).join(', ')}` : 'No leads yet';

  return (
    <Box sx={{ position: 'relative', width: SIZE, height: SIZE, flexShrink: 0 }}>
      <svg role="img" aria-label={label} width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
        <g transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`} fill="none" strokeWidth={STROKE}>
          <circle cx={SIZE / 2} cy={SIZE / 2} r={RADIUS} stroke={FILL} />
          {visible.map((segment) => {
            const single = visible.length === 1;
            const dash = single ? CIRCUMFERENCE : Math.max(segment.length - GAP, 0.01);
            const start = segment.before + (single ? 0 : GAP / 2);
            return (
              <circle
                key={segment.id}
                cx={SIZE / 2}
                cy={SIZE / 2}
                r={RADIUS}
                stroke={segment.color}
                strokeLinecap={single ? 'butt' : 'round'}
                strokeDasharray={`${dash} ${CIRCUMFERENCE - dash}`}
                strokeDashoffset={-start}
              />
            );
          })}
        </g>
      </svg>
      <Box aria-hidden="true" sx={{ position: 'absolute', inset: 0, display: 'grid', placeContent: 'center', textAlign: 'center' }}>
        <Typography sx={{ fontSize: '2rem', lineHeight: '36px', fontWeight: 600, letterSpacing: '-0.03em', fontVariantNumeric: 'tabular-nums' }}>{total}</Typography>
        <Typography variant="caption" sx={{ color: INK_SECONDARY }}>
          {total === 1 ? 'lead' : 'leads'}
        </Typography>
      </Box>
    </Box>
  );
}

export default function StatusDistribution({ statusCounts, total }) {
  const segments = statusCounts.map((status) => ({
    id: status.status_id,
    label: status.status_name,
    value: status.count,
    color: statusColor(status.status_name),
  }));

  return (
    <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, alignItems: 'center', gap: { xs: 2.5, sm: 4 } }}>
      <DonutChart segments={segments} total={total} />
      <Box component="ul" aria-label="Leads by status" sx={{ listStyle: 'none', m: 0, p: 0, flex: 1, minWidth: 0, width: '100%', maxWidth: { sm: 480 } }}>
        {segments.map((segment) => (
          <li key={segment.id}>
            <Box
              component={RouterLink}
              to={leadsByStatusPath(segment.id)}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.25,
                minHeight: { xs: 44, md: 40 },
                mx: -1,
                px: 1,
                borderRadius: '10px',
                color: 'text.primary',
                textDecoration: 'none',
                transition: transition('background-color'),
                '&:hover': { bgcolor: CANVAS },
              }}
            >
              <StatusDot color={segment.color} />
              <Box component="span" sx={{ flex: 1, minWidth: 0 }}>
                {segment.label}
              </Box>
              <Box component="span" sx={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
                {segment.value}
              </Box>
              <Box component="span" sx={{ width: 40, textAlign: 'right', color: INK_SECONDARY, fontSize: '0.8125rem', fontVariantNumeric: 'tabular-nums' }}>
                {percentOf(segment.value, total)}%
              </Box>
            </Box>
          </li>
        ))}
      </Box>
    </Box>
  );
}
