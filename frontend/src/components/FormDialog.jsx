import { Alert, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, Stack } from '@mui/material';

export default function FormDialog({ title, submitLabel = 'Save', form, onClose, children }) {
  return (
    <Dialog open onClose={form.submitting ? undefined : onClose} maxWidth="xs" fullWidth aria-labelledby="form-dialog-title">
      <form onSubmit={form.handleSubmit} noValidate>
        <DialogTitle id="form-dialog-title">{title}</DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} sx={{ pt: 1 }}>
            {form.formError && <Alert severity="error">{form.formError}</Alert>}
            {children}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={form.submitting} variant="contained" color="neutral" size="large">
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            size="large"
            disabled={form.submitting}
            startIcon={form.submitting ? <CircularProgress size={16} color="inherit" /> : null}
          >
            {submitLabel}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
