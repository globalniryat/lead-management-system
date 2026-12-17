import { useState } from 'react';
import { Box, Button, FormControlLabel, IconButton, Switch, Tooltip } from '@mui/material';
import AddIcon from '@mui/icons-material/AddRounded';
import DeleteIcon from '@mui/icons-material/DeleteOutlineRounded';
import EditIcon from '@mui/icons-material/EditOutlined';
import LabelIcon from '@mui/icons-material/SellOutlined';
import { getErrorInfo } from '../api/errors';
import { createStatus, deleteStatus, listAllStatuses, updateStatus } from '../api/statuses';
import ConfirmDialog from '../components/ConfirmDialog';
import DataTable from '../components/DataTable';
import EmptyState from '../components/EmptyState';
import FormDialog from '../components/FormDialog';
import FormField from '../components/FormField';
import { useNotify } from '../components/NotifyProvider';
import PageHeader from '../components/PageHeader';
import StatusChip from '../components/StatusChip';
import useFetch from '../hooks/useFetch';
import useForm from '../hooks/useForm';
import { DESTRUCTIVE_TEXT } from '../theme/tokens';
import { validateStatus } from '../utils/validators';

function StatusDialog({ status, onClose, onSaved }) {
  const notify = useNotify();
  const isEdit = Boolean(status);
  const form = useForm({
    initialValues: { name: status?.name ?? '', sort_order: status?.sort_order ?? '', is_active: status?.is_active ?? true },
    validate: validateStatus,
    onSubmit: async ({ name, sort_order, is_active }) => {
      const body = { name: name.trim(), is_active, ...(String(sort_order).trim() !== '' && { sort_order: Number(sort_order) }) };
      if (isEdit) await updateStatus(status.id, body);
      else await createStatus(body);
      notify.success(isEdit ? 'Status updated' : 'Status created');
      onSaved();
    },
  });

  return (
    <FormDialog title={isEdit ? 'Edit status' : 'Add status'} submitLabel={isEdit ? 'Save changes' : 'Create status'} form={form} onClose={onClose}>
      <FormField form={form} name="name" label="Name" autoComplete="off" required autoFocus />
      <FormField form={form} name="sort_order" label="Display order" type="number" slotProps={{ htmlInput: { min: 0 } }} helperText="Lower numbers appear first" />
      <FormControlLabel
        control={<Switch checked={form.values.is_active} onChange={(event) => form.setValue('is_active', event.target.checked)} />}
        label="Active"
      />
    </FormDialog>
  );
}

export default function Statuses() {
  const notify = useNotify();
  const [dialog, setDialog] = useState(null);
  const [toggling, setToggling] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const { data, loading, error, reload } = useFetch(listAllStatuses, ['admin-statuses']);

  const handleSaved = () => {
    setDialog(null);
    reload();
  };

  const run = async (action, successMessage, clear) => {
    try {
      await action();
      notify.success(successMessage);
      reload();
    } catch (err) {
      notify.error(getErrorInfo(err).message);
    } finally {
      clear(null);
    }
  };

  const handleToggle = () =>
    run(
      () => updateStatus(toggling.id, { name: toggling.name, sort_order: toggling.sort_order, is_active: !toggling.is_active }),
      toggling.is_active ? 'Status deactivated' : 'Status activated',
      setToggling,
    );

  const handleDelete = () => run(() => deleteStatus(deleting.id), 'Status deleted', setDeleting);

  const activeSwitch = (status) => (
    <Switch checked={Boolean(status.is_active)} onChange={() => setToggling(status)} slotProps={{ input: { 'aria-label': `${status.name} is active` } }} />
  );

  const columns = [
    { key: 'name', header: 'Name', primary: true, render: (status) => <StatusChip name={status.name} /> },
    { key: 'sort_order', header: 'Order', mobileRender: (status) => `Order ${status.sort_order}`, render: (status) => <Box sx={{ fontVariantNumeric: 'tabular-nums' }}>{status.sort_order}</Box> },
    { key: 'active', header: 'Active', mobile: false, render: activeSwitch },
    {
      key: 'actions',
      header: 'Actions',
      actions: true,
      render: (status, { compact }) => (
        <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
          {compact && activeSwitch(status)}
          <Tooltip title="Edit">
            <IconButton onClick={() => setDialog({ status })} aria-label={`Edit ${status.name}`}>
              <EditIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete">
            <IconButton
              onClick={() => setDeleting(status)}
              aria-label={`Delete ${status.name}`}
              sx={{ '&:hover, &:focus-visible': { color: DESTRUCTIVE_TEXT, bgcolor: 'rgba(255, 59, 48, 0.1)' } }}
            >
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Statuses"
        subtitle="The stages a lead can move through."
        primaryAction={
          <Button onClick={() => setDialog({ status: null })} variant="contained" startIcon={<AddIcon />}>
            Add status
          </Button>
        }
      />
      <DataTable
        label="Statuses"
        columns={columns}
        rows={data ?? []}
        loading={loading}
        error={error}
        onRetry={reload}
        empty={<EmptyState icon={LabelIcon} title="No statuses yet" message="Add a status so leads can be categorised." />}
      />
      {dialog && <StatusDialog status={dialog.status} onClose={() => setDialog(null)} onSaved={handleSaved} />}
      <ConfirmDialog
        open={Boolean(toggling)}
        title={toggling?.is_active ? 'Deactivate this status?' : 'Activate this status?'}
        message={
          toggling
            ? toggling.is_active
              ? `"${toggling.name}" will no longer be offered on new leads and updates. Existing leads keep it.`
              : `"${toggling.name}" will be available again.`
            : ''
        }
        confirmLabel={toggling?.is_active ? 'Deactivate' : 'Activate'}
        onConfirm={handleToggle}
        onClose={() => setToggling(null)}
      />
      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete this status?"
        message={deleting ? `"${deleting.name}" will be permanently removed. Statuses used by leads cannot be deleted; deactivate them instead.` : ''}
        confirmLabel="Delete"
        destructive
        onConfirm={handleDelete}
        onClose={() => setDeleting(null)}
      />
    </>
  );
}
