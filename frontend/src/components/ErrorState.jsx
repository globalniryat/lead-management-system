import { Button } from '@mui/material';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutlineOutlined';
import EmptyState from './EmptyState';

export default function ErrorState({ message, onRetry, action }) {
  return (
    <EmptyState
      icon={ErrorOutlineIcon}
      title="Something went wrong"
      message={message}
      action={
        action ??
        (onRetry && (
          <Button variant="contained" color="neutral" onClick={onRetry}>
            Try again
          </Button>
        ))
      }
    />
  );
}
