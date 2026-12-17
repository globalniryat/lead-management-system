import { Alert, Button, CircularProgress, Stack } from '@mui/material';
import { addLeadUpdate } from '../../api/leads';
import useForm from '../../hooks/useForm';
import { MESSAGE_MAX_LENGTH } from '../../utils/constants';
import { todayISO } from '../../utils/format';
import { validateUpdate } from '../../utils/validators';
import FormActions from '../FormActions';
import FormField from '../FormField';
import { useNotify } from '../NotifyProvider';
import StatusField from '../StatusField';

export default function UpdateForm({ lead, statuses, onSaved }) {
  const notify = useNotify();
  const blank = { status_id: lead.status_id, message: '', next_interaction_date: '' };

  const form = useForm({
    initialValues: blank,
    validate: validateUpdate,
    onSubmit: async (values) => {
      await addLeadUpdate(lead.id, {
        status_id: values.status_id,
        message: values.message.trim(),
        ...(values.next_interaction_date && { next_interaction_date: values.next_interaction_date }),
      });
      notify.success('Update added');
      form.reset({ ...blank, status_id: values.status_id });
      onSaved();
    },
  });

  return (
    <form onSubmit={form.handleSubmit} noValidate>
      <Stack spacing={2.5}>
        {form.formError && <Alert severity="error">{form.formError}</Alert>}
        <StatusField form={form} statuses={statuses} lead={lead} />
        <FormField
          form={form}
          name="message"
          label="Message"
          placeholder="What happened on the call or follow-up?"
          multiline
          minRows={3}
          required
          slotProps={{ htmlInput: { maxLength: MESSAGE_MAX_LENGTH } }}
        />
        <FormField
          form={form}
          name="next_interaction_date"
          label="Next interaction date"
          type="date"
          helperText="Optional. Pick today or a later date."
          slotProps={{ htmlInput: { min: todayISO() } }}
        />
        <FormActions>
          <Button
            type="submit"
            variant="contained"
            size="large"
            disabled={form.submitting}
            startIcon={form.submitting ? <CircularProgress size={16} color="inherit" /> : null}
          >
            Add update
          </Button>
        </FormActions>
      </Stack>
    </form>
  );
}
