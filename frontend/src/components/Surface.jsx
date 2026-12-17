import { Paper } from '@mui/material';
import { glass } from '../theme/glass';
import { RADIUS } from '../theme/tokens';

export default function Surface({ variant = 'surface', radius = RADIUS.surface, sx, ...props }) {
  return <Paper elevation={0} sx={[{ borderRadius: `${radius}px` }, glass(variant), ...(Array.isArray(sx) ? sx : [sx])]} {...props} />;
}
