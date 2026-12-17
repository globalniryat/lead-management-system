import { Button } from '@mui/material';
import SearchOffIcon from '@mui/icons-material/SearchOff';
import { Link as RouterLink } from 'react-router-dom';
import EmptyState from '../components/EmptyState';
import { ROUTES } from '../utils/constants';

export default function NotFound() {
  return (
    <EmptyState
      icon={SearchOffIcon}
      title="Page not found"
      message="The page you are looking for does not exist or has moved."
      action={
        <Button component={RouterLink} to={ROUTES.dashboard} variant="contained">
          Back to dashboard
        </Button>
      }
    />
  );
}
