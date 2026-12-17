import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { Box, Snackbar } from '@mui/material';
import CheckIcon from '@mui/icons-material/CheckCircleRounded';
import ErrorIcon from '@mui/icons-material/ErrorRounded';
import { glass } from '../theme/glass';
import { DESTRUCTIVE, DURATION, EASE, RADIUS, SUCCESS } from '../theme/tokens';

const NotifyContext = createContext(null);
const AUTO_HIDE_MS = 4500;

export function NotifyProvider({ children }) {
  const [message, setMessage] = useState(null);

  const show = useCallback((severity) => (text) => setMessage({ severity, text, key: Date.now() }), []);
  const api = useMemo(() => ({ success: show('success'), error: show('error') }), [show]);

  const handleClose = (_event, reason) => {
    if (reason !== 'clickaway') setMessage(null);
  };

  const isError = message?.severity === 'error';
  const Icon = isError ? ErrorIcon : CheckIcon;

  return (
    <NotifyContext.Provider value={api}>
      {children}
      <Snackbar
        key={message?.key}
        open={Boolean(message)}
        autoHideDuration={AUTO_HIDE_MS}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        sx={{ bottom: { xs: 'max(16px, env(safe-area-inset-bottom))', md: 32 }, maxWidth: 'calc(100% - 32px)' }}
      >
        {message ? (
          <Box
            role={isError ? 'alert' : 'status'}
            onClick={() => setMessage(null)}
            sx={{
              ...glass('sheet'),
              display: 'flex',
              alignItems: 'center',
              gap: 1.25,
              py: 1.25,
              pl: 1.75,
              pr: 2.25,
              borderRadius: `${RADIUS.pill}px`,
              cursor: 'pointer',
              fontSize: '0.9375rem',
              fontWeight: 500,
              animation: `lmsRise ${DURATION} ${EASE}`,
            }}
          >
            <Icon aria-hidden="true" sx={{ color: isError ? DESTRUCTIVE : SUCCESS, flexShrink: 0 }} />
            <span>{message.text}</span>
          </Box>
        ) : undefined}
      </Snackbar>
    </NotifyContext.Provider>
  );
}

export const useNotify = () => useContext(NotifyContext);
