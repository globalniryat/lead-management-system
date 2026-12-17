import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import { Alert, Box, Button, CircularProgress, Grid, Skeleton, Stack } from '@mui/material';
import { createLead, getLead, updateLead } from '../api/leads';
import FormActions from '../components/FormActions';
import FormField from '../components/FormField';
import ErrorState from '../components/ErrorState';
import { useNotify } from '../components/NotifyProvider';
import PageHeader from '../components/PageHeader';
import StatusField from '../components/StatusField';
import Surface from '../components/Surface';
import useFetch from '../hooks/useFetch';
import useForm from '../hooks/useForm';
import useStatuses from '../hooks/useStatuses';
import { DEFAULT_COUNTRY_CODE, ROUTES, leadPath } from '../utils/constants';
import { normalizeCountryCode, normalizePhone, validateLead } from '../utils/validators';

function LeadFormBody({ lead, cancelTo }) {
  const navigate = useNavigate();
  const notify = useNotify();
  const { statuses, error: statusError } = useStatuses();
  const isEdit = Boolean(lead);

  const form = useForm({
    initialValues: {
      name: lead?.name ?? '',
      country_code: lead?.country_code ?? DEFAULT_COUNTRY_CODE,
      phone: lead?.phone ?? '',
      status_id: lead?.status_id ?? '',
    },
    validate: validateLead,
    onSubmit: async (values) => {
      const body = {
        name: values.name.trim(),
        country_code: normalizeCountryCode(values.country_code),
        phone: normalizePhone(values.phone),
        status_id: values.status_id,
      };
      const { data } = isEdit ? await updateLead(lead.id, body) : await createLead(body);
      notify.success(isEdit ? 'Lead updated' : 'Lead created');
      navigate(leadPath(data.id), { replace: true });
    },
  });

  return (
    <Surface sx={{ maxWidth: 640, p: { xs: 2.5, sm: 4 } }}>
      <form onSubmit={form.handleSubmit} noValidate>
        <Stack spacing={2.5}>
          {form.formError && <Alert severity="error">{form.formError}</Alert>}
          {statusError && <Alert severity="error">Could not load statuses. {statusError}</Alert>}
          <FormField form={form} name="name" label="Name" autoComplete="off" required autoFocus />
          <Grid container spacing={2}>
            <Grid size={{ xs: 5, sm: 4 }}>
              <FormField form={form} name="country_code" label="Code" required slotProps={{ htmlInput: { inputMode: 'tel', maxLength: 5 } }} />
            </Grid>
            <Grid size={{ xs: 7, sm: 8 }}>
              <FormField form={form} name="phone" label="Phone number" required slotProps={{ htmlInput: { inputMode: 'tel' } }} />
            </Grid>
          </Grid>
          <StatusField form={form} statuses={statuses} lead={lead} />
          <FormActions sticky>
            <Button component={RouterLink} to={cancelTo} variant="contained" color="neutral" size="large" disabled={form.submitting}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={form.submitting}
              startIcon={form.submitting ? <CircularProgress size={16} color="inherit" /> : null}
            >
              {isEdit ? 'Save changes' : 'Create lead'}
            </Button>
          </FormActions>
        </Stack>
      </form>
    </Surface>
  );
}

function EditLead({ id, cancelTo }) {
  const { data: lead, loading, error, reload } = useFetch(() => getLead(id), ['lead', id]);

  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (loading) return <Skeleton variant="rounded" height={360} sx={{ maxWidth: 640, borderRadius: '20px' }} role="status" aria-label="Loading" />;
  return <LeadFormBody lead={lead} cancelTo={cancelTo} />;
}

export default function LeadForm() {
  const { id } = useParams();
  const backTo = id ? leadPath(id) : ROUTES.leads;
  return (
    <Box>
      <PageHeader title={id ? 'Edit lead' : 'New lead'} subtitle="Name, phone number and current status." backTo={backTo} />
      {id ? <EditLead id={id} cancelTo={backTo} /> : <LeadFormBody cancelTo={backTo} />}
    </Box>
  );
}
