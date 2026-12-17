import { useState } from 'react';
import { Link as RouterLink, Navigate } from 'react-router-dom';
import { Box, Button, Link, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/AddRounded';
import GroupsIcon from '@mui/icons-material/PeopleAltOutlined';
import { getErrorInfo } from '../api/errors';
import { deleteLead, listLeads } from '../api/leads';
import { isAdmin } from '../auth/permissions';
import RoleGate from '../auth/RoleGate';
import { useAuth } from '../auth/AuthContext';
import ConfirmDialog from '../components/ConfirmDialog';
import DataTable from '../components/DataTable';
import EmptyState from '../components/EmptyState';
import FilterBar from '../components/FilterBar';
import ExportMenu from '../components/leads/ExportMenu';
import LeadActions from '../components/leads/LeadActions';
import { useNotify } from '../components/NotifyProvider';
import PageHeader from '../components/PageHeader';
import StatusChip from '../components/StatusChip';
import useFetch from '../hooks/useFetch';
import useListParams from '../hooks/useListParams';
import useStatuses from '../hooks/useStatuses';
import { ROLES, ROUTES, leadPath } from '../utils/constants';
import { formatPhone, formatRelativeTime } from '../utils/format';

export default function Leads() {
  const { user } = useAuth();
  const notify = useNotify();
  const { statuses, loading: statusesLoading } = useStatuses();
  const { params, page, perPage, updateParams, resetParams } = useListParams();
  const [deleting, setDeleting] = useState(null);

  const search = params.get('search') ?? '';
  const statusId = params.get('status_id') ?? '';
  const filters = { ...(search && { search }), ...(statusId && { status_id: statusId }) };

  const { data, meta, loading, error, reload } = useFetch(
    () => listLeads({ ...filters, page, per_page: perPage }),
    [search, statusId, page, perPage],
  );

  const handleDelete = async () => {
    try {
      await deleteLead(deleting.id);
      notify.success('Lead deleted');
      setDeleting(null);
      if (data.length === 1 && page > 1) updateParams({ page: page - 1 });
      else reload();
    } catch (err) {
      notify.error(getErrorInfo(err).message);
      setDeleting(null);
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Name',
      primary: true,
      render: (lead) => (
        <>
          <Link component={RouterLink} to={leadPath(lead.id)} underline="hover" color="inherit" sx={{ fontWeight: 500, display: 'inline-block', py: { xs: '13px', md: '7px' }, my: { xs: '-13px', md: '-7px' } }}>
            {lead.name}
          </Link>
          {isAdmin(user) && (
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {lead.created_by_name}
            </Typography>
          )}
        </>
      ),
      mobileRender: (lead) => lead.name,
    },
    { key: 'phone', header: 'Phone', render: (lead) => <Box sx={{ fontVariantNumeric: 'tabular-nums' }}>{formatPhone(lead)}</Box>, mobileRender: (lead) => <Box component="span" sx={{ fontVariantNumeric: 'tabular-nums' }}>{formatPhone(lead)}</Box> },
    { key: 'status', header: 'Status', render: (lead) => <StatusChip name={lead.status_name} /> },
    {
      key: 'updated_at',
      header: 'Updated',
      mobile: false,
      render: (lead) => (
        <Box component="span" sx={{ color: 'text.secondary' }}>
          {formatRelativeTime(lead.updated_at ?? lead.created_at)}
        </Box>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      actions: true,
      revealOnHover: true,
      render: (lead, { compact }) => <LeadActions lead={lead} compact={compact} user={user} onDelete={setDeleting} />,
    },
  ];

  const hasFilters = Boolean(search || statusId);
  const empty = hasFilters ? (
    <EmptyState
      icon={GroupsIcon}
      title="No matching leads"
      message="Nothing fits the current search or status. Try different terms, or use Clear above to remove the filters."
    />
  ) : (
    <EmptyState
      icon={GroupsIcon}
      title="No leads yet"
      message="Add your first lead to start tracking conversations."
      action={
        <Button component={RouterLink} to={ROUTES.leadNew} variant="contained" startIcon={<AddIcon />}>
          Add lead
        </Button>
      }
    />
  );

  if (!loading && meta && meta.total > 0 && page > meta.total_pages) {
    const next = new URLSearchParams(params);
    if (meta.total_pages > 1) next.set('page', String(meta.total_pages));
    else next.delete('page');
    return <Navigate to={{ search: next.toString() }} replace />;
  }

  return (
    <>
      <PageHeader
        title="Leads"
        subtitle={
          <span aria-live="polite">{!loading && meta ? `${meta.total} ${meta.total === 1 ? 'lead' : 'leads'}` : '\u00a0'}</span>
        }
        actions={
          <RoleGate roles={[ROLES.ADMIN]}>
            <Button component={RouterLink} to={ROUTES.import} variant="contained" color="neutral">
              Import
            </Button>
            <ExportMenu filters={filters} />
          </RoleGate>
        }
        primaryAction={
          <Button component={RouterLink} to={ROUTES.leadNew} variant="contained" startIcon={<AddIcon />}>
            Add lead
          </Button>
        }
      />
      <FilterBar
        values={{ search, status_id: statusId }}
        statuses={statuses}
        statusesLoading={statusesLoading}
        onChange={updateParams}
        onReset={resetParams}
      />
      <DataTable
        label="Leads"
        columns={columns}
        rows={data ?? []}
        loading={loading}
        error={error}
        onRetry={reload}
        empty={empty}
        meta={meta}
        getRowHref={(lead) => leadPath(lead.id)}
        onPageChange={(next) => updateParams({ page: next > 1 ? String(next) : '' })}
        onPerPageChange={(next) => updateParams({ per_page: String(next) })}
      />
      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete this lead?"
        message={deleting ? `${deleting.name} and all of their follow-up history will be permanently removed.` : ''}
        confirmLabel="Delete"
        destructive
        onConfirm={handleDelete}
        onClose={() => setDeleting(null)}
      />
    </>
  );
}
