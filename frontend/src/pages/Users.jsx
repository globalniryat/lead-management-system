import { useState } from 'react';
import { Avatar, Box, Button, IconButton, MenuItem, Switch, Tooltip, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/AddRounded';
import EditIcon from '@mui/icons-material/EditOutlined';
import GroupIcon from '@mui/icons-material/ManageAccountsOutlined';
import { getErrorInfo } from '../api/errors';
import { createUser, listUsers, setUserActive, updateUser } from '../api/users';
import { useAuth } from '../auth/AuthContext';
import ConfirmDialog from '../components/ConfirmDialog';
import DataTable from '../components/DataTable';
import EmptyState from '../components/EmptyState';
import FormDialog from '../components/FormDialog';
import FormField from '../components/FormField';
import { useNotify } from '../components/NotifyProvider';
import PageHeader from '../components/PageHeader';
import useFetch from '../hooks/useFetch';
import useForm from '../hooks/useForm';
import useListParams from '../hooks/useListParams';
import { PASSWORD_MIN_LENGTH, ROLES } from '../utils/constants';
import { initials } from '../utils/format';
import { validateUser } from '../utils/validators';

function UserDialog({ user, onClose, onSaved }) {
  const notify = useNotify();
  const isEdit = Boolean(user);
  const form = useForm({
    initialValues: { name: user?.name ?? '', email: user?.email ?? '', role: user?.role ?? ROLES.USER, password: '' },
    validate: (values) => validateUser(values, { isEdit }),
    onSubmit: async ({ name, email, role, password }) => {
      const body = { name: name.trim(), email: email.trim(), role, ...(password && { password }) };
      if (isEdit) await updateUser(user.id, body);
      else await createUser(body);
      notify.success(isEdit ? 'User updated' : 'User created');
      onSaved();
    },
  });

  return (
    <FormDialog title={isEdit ? 'Edit user' : 'Add user'} submitLabel={isEdit ? 'Save changes' : 'Create user'} form={form} onClose={onClose}>
      <FormField form={form} name="name" label="Name" autoComplete="off" required autoFocus />
      <FormField form={form} name="email" label="Email" type="email" autoComplete="off" required />
      <FormField
        form={form}
        name="password"
        label={isEdit ? 'New password' : 'Password'}
        type="password"
        autoComplete="new-password"
        required={!isEdit}
        helperText={isEdit ? 'Leave blank to keep the current password' : `At least ${PASSWORD_MIN_LENGTH} characters`}
      />
      <FormField form={form} name="role" label="Role" select required>
        <MenuItem value={ROLES.USER}>User</MenuItem>
        <MenuItem value={ROLES.ADMIN}>Admin</MenuItem>
      </FormField>
    </FormDialog>
  );
}

export default function Users() {
  const { user: currentUser } = useAuth();
  const notify = useNotify();
  const { page, perPage, updateParams } = useListParams();
  const [dialog, setDialog] = useState(null);
  const [toggling, setToggling] = useState(null);

  const { data, meta, loading, error, reload } = useFetch(() => listUsers({ page, per_page: perPage }), [page, perPage]);

  const handleSaved = () => {
    setDialog(null);
    reload();
  };

  const handleToggle = async () => {
    try {
      await setUserActive(toggling.id, !toggling.is_active);
      notify.success(toggling.is_active ? 'User deactivated' : 'User activated');
      reload();
    } catch (err) {
      notify.error(getErrorInfo(err).message);
    } finally {
      setToggling(null);
    }
  };

  const activeSwitch = (user) => {
    const isSelf = String(user.id) === String(currentUser.id);
    return (
      <Tooltip title={isSelf ? 'You cannot deactivate your own account' : ''}>
        <span>
          <Switch
            checked={Boolean(user.is_active)}
            onChange={() => setToggling(user)}
            disabled={isSelf}
            slotProps={{ input: { 'aria-label': `${user.name} is active` } }}
          />
        </span>
      </Tooltip>
    );
  };

  const columns = [
    {
      key: 'name',
      header: 'Name',
      primary: true,
      mobileRender: (user) => (
        <>
          {user.name}
          <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 400 }} noWrap>
            {user.email}
          </Typography>
        </>
      ),
      render: (user) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
          <Avatar sx={{ width: 36, height: 36 }}>{initials(user.name)}</Avatar>
          <Box sx={{ minWidth: 0 }}>
            <Typography component="div" sx={{ fontWeight: 500 }} noWrap>
              {user.name}
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }} noWrap>
              {user.email}
            </Typography>
          </Box>
        </Box>
      ),
    },
    { key: 'role', header: 'Role', render: (user) => <Box component="span" sx={{ color: 'text.secondary', textTransform: 'capitalize' }}>{user.role}</Box> },
    { key: 'lead_count', header: 'Leads', mobileRender: (user) => `${user.lead_count} ${user.lead_count === 1 ? 'lead' : 'leads'}`, render: (user) => <Box sx={{ fontVariantNumeric: 'tabular-nums' }}>{user.lead_count}</Box> },
    { key: 'active', header: 'Active', mobile: false, render: activeSwitch },
    {
      key: 'actions',
      header: 'Actions',
      actions: true,
      render: (user, { compact }) => (
        <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
          {compact && activeSwitch(user)}
          <Tooltip title="Edit">
            <IconButton onClick={() => setDialog({ user })} aria-label={`Edit ${user.name}`}>
              <EditIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Users"
        subtitle="Manage who can sign in and what they can do."
        primaryAction={
          <Button onClick={() => setDialog({ user: null })} variant="contained" startIcon={<AddIcon />}>
            Add user
          </Button>
        }
      />
      <DataTable
        label="Users"
        columns={columns}
        rows={data ?? []}
        loading={loading}
        error={error}
        onRetry={reload}
        empty={<EmptyState icon={GroupIcon} title="No users yet" message="Add a teammate to get started." />}
        meta={meta}
        onPageChange={(next) => updateParams({ page: next > 1 ? String(next) : '' })}
        onPerPageChange={(next) => updateParams({ per_page: String(next) })}
      />
      {dialog && <UserDialog user={dialog.user} onClose={() => setDialog(null)} onSaved={handleSaved} />}
      <ConfirmDialog
        open={Boolean(toggling)}
        title={toggling?.is_active ? 'Deactivate this user?' : 'Activate this user?'}
        message={
          toggling
            ? toggling.is_active
              ? `${toggling.name} will be signed out and will no longer be able to log in.`
              : `${toggling.name} will be able to sign in again.`
            : ''
        }
        confirmLabel={toggling?.is_active ? 'Deactivate' : 'Activate'}
        destructive={toggling?.is_active}
        onConfirm={handleToggle}
        onClose={() => setToggling(null)}
      />
    </>
  );
}
