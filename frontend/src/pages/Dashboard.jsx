import { Link as RouterLink } from 'react-router-dom';
import { Box, Button, Skeleton, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/AddRounded';
import EventIcon from '@mui/icons-material/EventAvailableOutlined';
import HistoryIcon from '@mui/icons-material/HistoryOutlined';
import { getDashboard } from '../api/dashboard';
import { useAuth } from '../auth/AuthContext';
import { isAdmin } from '../auth/permissions';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import InsetList, { InsetListItem } from '../components/InsetList';
import PageHeader from '../components/PageHeader';
import Section from '../components/Section';
import StatusChip from '../components/StatusChip';
import StatusDistribution from '../components/StatusDistribution';
import useFetch from '../hooks/useFetch';
import { DESTRUCTIVE_TEXT, INK_SECONDARY, RADIUS, TABLET_MIN_WIDTH, WARNING_TEXT } from '../theme/tokens';
import { ROUTES, leadPath } from '../utils/constants';
import { describeFollowUp, firstName, formatPhone, formatRelativeTime, greeting } from '../utils/format';

const twoColumns = { display: 'grid', gap: 3, gridTemplateColumns: 'minmax(0, 1fr)', [`@media (min-width: ${TABLET_MIN_WIDTH}px)`]: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' } };

const FOLLOW_UP_COLORS = { overdue: DESTRUCTIVE_TEXT, soon: WARNING_TEXT, later: INK_SECONDARY };

function DashboardSkeleton() {
  return (
    <Box role="status" aria-label="Loading" sx={{ display: 'grid', gap: 3 }}>
      <Skeleton variant="rounded" height={232} sx={{ borderRadius: `${RADIUS.surface}px` }} />
      <Box sx={twoColumns}>
        <Skeleton variant="rounded" height={280} sx={{ borderRadius: `${RADIUS.surface}px` }} />
        <Skeleton variant="rounded" height={280} sx={{ borderRadius: `${RADIUS.surface}px` }} />
      </Box>
    </Box>
  );
}

function FollowUps({ items }) {
  if (items.length === 0) {
    return (
      <Section title="Upcoming follow-ups" padded={false}>
        <EmptyState icon={EventIcon} title="No upcoming follow-ups" message="Add a next interaction date to a lead update to see it here." />
      </Section>
    );
  }
  return (
    <InsetList title="Upcoming follow-ups">
      {items.map((item) => {
        const { label, tone } = describeFollowUp(item.next_interaction_date);
        return (
          <InsetListItem key={`${item.lead_id}-${item.next_interaction_date}`} to={leadPath(item.lead_id)}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
              <Box sx={{ minWidth: 0 }}>
                <Typography noWrap sx={{ fontWeight: 500 }}>
                  {item.lead_name}
                </Typography>
                <Box sx={{ fontSize: '0.8125rem', lineHeight: '18px' }}>
                  <StatusChip name={item.status_name} />
                </Box>
              </Box>
              <Typography sx={{ flexShrink: 0, fontSize: '0.8125rem', fontWeight: tone === 'later' ? 400 : 600, color: FOLLOW_UP_COLORS[tone] }}>{label}</Typography>
            </Box>
          </InsetListItem>
        );
      })}
    </InsetList>
  );
}

function RecentLeads({ items }) {
  if (items.length === 0) {
    return (
      <Section title="Recently updated" padded={false}>
        <EmptyState
          icon={HistoryIcon}
          title="No leads yet"
          message="Create your first lead to get started."
          action={
            <Button component={RouterLink} to={ROUTES.leadNew} variant="contained" startIcon={<AddIcon />}>
              Add lead
            </Button>
          }
        />
      </Section>
    );
  }
  return (
    <InsetList title="Recently updated">
      {items.map((lead) => (
        <InsetListItem key={lead.id} to={leadPath(lead.id)}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
            <Box sx={{ minWidth: 0 }}>
              <Typography noWrap sx={{ fontWeight: 500 }}>
                {lead.name}
              </Typography>
              <Typography noWrap variant="body2" sx={{ color: 'text.secondary', fontVariantNumeric: 'tabular-nums' }}>
                {formatPhone(lead)}
              </Typography>
            </Box>
            <Typography variant="body2" sx={{ color: 'text.secondary', flexShrink: 0 }} title={lead.updated_at}>
              {formatRelativeTime(lead.updated_at)}
            </Typography>
          </Box>
        </InsetListItem>
      ))}
    </InsetList>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useFetch(getDashboard, ['dashboard']);
  const name = firstName(user?.name);

  let content;
  if (error) content = <ErrorState message={error} onRetry={reload} />;
  else if (loading) content = <DashboardSkeleton />;
  else {
    content = (
      <Box sx={{ display: 'grid', gap: 4 }}>
        <Section
          title="Leads by status"
          action={
            <Button component={RouterLink} to={ROUTES.leads} variant="text" size="small" sx={{ mr: -1.5 }}>
              View all leads
            </Button>
          }
        >
          <StatusDistribution statusCounts={data.status_counts} total={data.total_leads} />
        </Section>
        <Box sx={{ ...twoColumns, alignItems: 'start' }}>
          <FollowUps items={data.upcoming_followups} />
          <RecentLeads items={data.recent_leads} />
        </Box>
      </Box>
    );
  }

  return (
    <Box>
      <PageHeader
        title={name ? `${greeting()}, ${name}` : 'Dashboard'}
        subtitle={isAdmin(user) ? 'All leads' : 'Your leads'}
        primaryAction={
          <Button component={RouterLink} to={ROUTES.leadNew} variant="contained" startIcon={<AddIcon />}>
            Add lead
          </Button>
        }
      />
      {content}
    </Box>
  );
}
