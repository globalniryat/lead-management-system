import { TextField } from '@mui/material';
import ErrorIcon from '@mui/icons-material/ErrorRounded';
import { DESTRUCTIVE } from '../theme/tokens';

export default function FormField({ form, name, helperText, disabled, ...props }) {
  const error = form.errors[name];
  return (
    <TextField
      name={name}
      value={form.values[name] ?? ''}
      onChange={form.handleChange}
      error={Boolean(error)}
      helperText={
        error ? (
          <>
            <ErrorIcon aria-hidden="true" sx={{ fontSize: '1rem !important', color: DESTRUCTIVE, mt: '1px', flexShrink: 0 }} />
            <span>{error}</span>
          </>
        ) : (
          helperText
        )
      }
      disabled={disabled || form.submitting}
      {...props}
    />
  );
}
