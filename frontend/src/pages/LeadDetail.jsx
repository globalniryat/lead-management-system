import { useState } from 'react';
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import { Box, Button, Skeleton, Stack, Typography } from '@mui/material';
import LockIcon from '@mui/icons-material/LockOutlined';
import { getErrorInfo } from '../api/errors';
import { deleteLead, getLead, listLeadUpdates } from '../api/leads';
import { useAuth } from '../auth/AuthContext';
import { canModifyLead } from '../auth/permissions';
import ConfirmDialog from '../components/ConfirmDialog';
import ErrorState from '../components/ErrorState';
import UpdateForm from '../components/leads/UpdateForm';
import UpdateTimeline from '../components/leads/UpdateTimeline';
import { useNotify } from '../components/NotifyProvider';
import InsetList, { InsetListItem } from '../components/InsetList';
import PageHeader from '../components/PageHeader';
import Section from '../components/Section';
import StatusChip from '../components/StatusChip';
import useFetch from '../hooks/useFetch';
import useStatuses from '../hooks/useStatuses';
import { ROUTES, leadEditPath } from '../utils/constants';
import { formatDateTime, formatPhone } from '../utils/format';

function Detail({ label, children }) {
  return (
    <InsetListItem>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
        <Typography sx={{ color: 'text.secondary', flexShrink: 0 }}>{label}</Typography>
        <Typography component="div" sx={{ textAlign: 'right', wordBreak: 'break-word', fontVariantNumeric: 'tabular-nums' }}>
          {children}
        </Typography>
      </Box>
    </InsetListItem>
  );
}

export default function LeadDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const notify = useNotify();
  const { statuses } = useStatuses();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const leadRequest = useFetch(() => getLead(id), ['lead', id]);
  const updatesRequest = useFetch(() => listLeadUpdates(id), ['lead-updates', id]);
  const lead = String(leadRequest.data?.id) === id ? leadRequest.data : null;

  const refresh = () => {
    leadRequest.reload();
    updatesRequest.reload();
  };

  const handleDelete = async () => {
    try {
      await deleteLead(lead.id);
      notify.success('Lead deleted');
      navigate(ROUTES.leads, { replace: true });
    } catch (error) {
      notify.error(getErrorInfo(error).message);
      setConfirmDelete(false);
    }
  };

  if (leadRequest.error) {
    return (
      <ErrorState
        message={leadRequest.error}
        onRetry={leadRequest.reload}
        action={
          <Stack direction="row" spacing={1.5}>
            <Button onClick={leadRequest.reload} variant="contained" color="neutral">
              Try again
            </Button>
            <Button component={RouterLink} to={ROUTES.leads} variant="contained">
              Back to leads
            </Button>
          </Stack>
        }
      />
    );
  }

  if (!lead) {
    return (
      <Box role="status" aria-label="Loading">
        <Skeleton variant="text" width={280} height={56} sx={{ mb: 3 }} />
        <Skeleton variant="rounded" height={320} sx={{ borderRadius: '20px' }} />
      </Box>
    );
  }

  const editable = canModifyLead(user, lead);

  return (
    <Box>
      <PageHeader
        title={lead.name}
        subtitle={
          <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', columnGap: 1.5, fontVariantNumeric: 'tabular-nums' }}>
            <span>{formatPhone(lead)}</span>
            <StatusChip name={lead.status_name} variant="badge" />
          </Box>
        }
        backTo={ROUTES.leads}
        actions={
          editable && (
            <>
              <Button component={RouterLink} to={leadEditPath(lead.id)} variant="contained" color="neutral">
                Edit
              </Button>
              <Button onClick={() => setConfirmDelete(true)} variant="text" color="error">
                Delete
              </Button>
            </>
          )
        }
      />

      <Box
        sx={{
          display: 'grid',
          gap: 3,
          alignItems: 'start',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 5fr) minmax(0, 7fr)' },
          gridTemplateRows: { md: 'auto 1fr' },
        }}
      >
        <InsetList title="Details">
          <Detail label="Status">
            <StatusChip name={lead.status_name} />
          </Detail>
          <Detail label="Phone">{formatPhone(lead)}</Detail>
          <Detail label="Created by">{lead.created_by_name}</Detail>
          <Detail label="Created">{formatDateTime(lead.created_at)}</Detail>
          <Detail label="Last updated">{formatDateTime(lead.updated_at)}</Detail>
        </InsetList>
        <Box sx={{ gridColumn: { md: 2 }, gridRow: { md: '1 / span 2' } }}>
          <Section
            title="History"
            action={
              <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, color: 'text.secondary' }}>
                <LockIcon sx={{ fontSize: '0.875rem !important' }} aria-hidden="true" />
                <Typography variant="caption">Read-only</Typography>
              </Box>
            }
          >
            {updatesRequest.error ? (
              <ErrorState message={updatesRequest.error} onRetry={updatesRequest.reload} />
            ) : !updatesRequest.data ? (
              <Skeleton variant="rounded" height={160} role="status" aria-label="Loading" />
            ) : (
              <UpdateTimeline updates={updatesRequest.data} />
            )}
          </Section>
        </Box>
        {editable && (
          <Box>
            <Section title="Add update">
              <UpdateForm lead={lead} statuses={statuses} onSaved={refresh} />
            </Section>
          </Box>
        )}
      </Box>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete this lead?"
        message={`${lead.name} and all of their follow-up history will be permanently removed.`}
        confirmLabel="Delete"
        destructive
        onConfirm={handleDelete}
        onClose={() => setConfirmDelete(false)}
      />
    </Box>
  );
}
