import { MenuItem } from '@mui/material';
import { withCurrentStatus } from '../utils/statuses';
import FormField from './FormField';

// `lead` keeps its current status selectable even after that status has been deactivated.
export default function StatusField({ form, statuses, lead }) {
  const options = lead ? withCurrentStatus(statuses, lead.status_id, lead.status_name) : statuses;
  return (
    <FormField form={form} name="status_id" label="Status" select required>
      {options.map((status) => (
        <MenuItem key={status.id} value={status.id}>
          {status.name}
        </MenuItem>
      ))}
    </FormField>
  );
}
