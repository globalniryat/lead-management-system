import { useState } from 'react';
import { Link as RouterLink, Navigate, useLocation } from 'react-router-dom';
import { Alert, Box, Button, CircularProgress, IconButton, InputAdornment, Stack, Typography } from '@mui/material';
import HomeIcon from '@mui/icons-material/HomeOutlined';
import VisibilityIcon from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOffOutlined';
import { useAuth } from '../auth/AuthContext';
import AppMark from '../components/AppMark';
import FormField from '../components/FormField';
import Surface from '../components/Surface';
import useForm from '../hooks/useForm';
import { glass } from '../theme/glass';
import { INK, RADIUS } from '../theme/tokens';
import { APP_NAME } from '../utils/config';
import { ROUTES } from '../utils/constants';
import { validateLogin } from '../utils/validators';

const orb = { position: 'absolute', borderRadius: '50%', filter: 'blur(80px)', pointerEvents: 'none' };

export default function Login() {
  const { user, login } = useAuth();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const form = useForm({
    initialValues: { email: '', password: '' },
    validate: validateLogin,
    onSubmit: ({ email, password }) => login(email, password),
  });

  if (user) {
    const from = location.state?.from;
    return <Navigate to={from ? `${from.pathname}${from.search}` : ROUTES.dashboard} replace />;
  }

  return (
    <Box sx={{ position: 'relative', overflow: 'hidden', minHeight: '100dvh', display: 'grid', placeItems: 'center', p: 2 }}>
      <Box aria-hidden="true" sx={{ ...orb, width: 420, height: 420, top: '8%', left: { xs: '-20%', sm: '22%' }, bgcolor: 'rgba(0, 113, 227, 0.22)' }} />
      <Box aria-hidden="true" sx={{ ...orb, width: 380, height: 380, bottom: '6%', right: { xs: '-20%', sm: '22%' }, bgcolor: 'rgba(175, 82, 222, 0.18)' }} />
      <IconButton
        component={RouterLink}
        to={ROUTES.home}
        aria-label="Back to home"
        sx={{
          ...glass('sheet'),
          position: 'absolute',
          zIndex: 1,
          top: 'max(16px, env(safe-area-inset-top))',
          left: 'max(16px, env(safe-area-inset-left))',
          width: 44,
          height: 44,
          color: INK,
          '&:hover': { backgroundColor: 'background.paper' },
        }}
      >
        <HomeIcon />
      </IconButton>
      <Surface variant="sheet" radius={RADIUS.card} sx={{ position: 'relative', width: '100%', maxWidth: 420, p: { xs: 3, sm: 5 } }}>
        <Stack spacing={1} sx={{ alignItems: 'center', textAlign: 'center', mb: 4 }}>
          <AppMark size={44} />
          <Typography variant="caption" sx={{ color: 'text.secondary', pt: 0.5 }}>
            {APP_NAME}
          </Typography>
          <Typography variant="h1" component="h1" sx={{ fontSize: '2rem' }}>
            Sign in
          </Typography>
          <Typography sx={{ color: 'text.secondary', fontSize: '1.0625rem', letterSpacing: '-0.02em' }}>Use your account to continue</Typography>
        </Stack>

        <form onSubmit={form.handleSubmit} noValidate>
          <Stack spacing={2.5}>
            {form.formError && <Alert severity="error">{form.formError}</Alert>}
            <FormField form={form} name="email" label="Email" type="email" autoComplete="username" autoFocus />
            <FormField
              form={form}
              name="password"
              label="Password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowPassword((shown) => !shown)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
                        {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />
            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={form.submitting}
              startIcon={form.submitting ? <CircularProgress size={18} color="inherit" /> : null}
              sx={{ mt: 1 }}
            >
              Sign in
            </Button>
          </Stack>
        </form>
      </Surface>
    </Box>
  );
}
