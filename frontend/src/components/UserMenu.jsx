import { useState } from 'react';
import { Avatar, Box, ButtonBase, Divider, IconButton, ListItemIcon, Menu, MenuItem, Typography } from '@mui/material';
import LogoutIcon from '@mui/icons-material/LogoutRounded';
import UnfoldMoreIcon from '@mui/icons-material/UnfoldMoreRounded';
import { transition } from '../theme/tokens';
import { initials } from '../utils/format';

function AccountMenu({ anchor, onClose, user, onLogout, placement }) {
  const above = placement === 'above';
  return (
    <Menu
      anchorEl={anchor}
      open={Boolean(anchor)}
      onClose={onClose}
      anchorOrigin={{ vertical: above ? 'top' : 'bottom', horizontal: above ? 'left' : 'right' }}
      transformOrigin={{ vertical: above ? 'bottom' : 'top', horizontal: above ? 'left' : 'right' }}
    >
      <Box sx={{ px: 1.5, py: 1, minWidth: 220 }}>
        <Typography sx={{ fontWeight: 600 }}>{user.name}</Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary', wordBreak: 'break-all' }}>
          {user.email}
        </Typography>
      </Box>
      <Divider sx={{ my: 0.5 }} />
      <MenuItem onClick={onLogout}>
        <ListItemIcon>
          <LogoutIcon fontSize="small" />
        </ListItemIcon>
        Sign out
      </MenuItem>
    </Menu>
  );
}

// Phones and tablets only: from md up the sidebar already carries the account card.
export function TopBarAccount({ user, onLogout }) {
  const [anchor, setAnchor] = useState(null);
  return (
    <>
      <IconButton onClick={(event) => setAnchor(event.currentTarget)} aria-label="Account menu" aria-haspopup="menu" edge="end" sx={{ p: 0.5, display: { md: 'none' } }}>
        <Avatar sx={{ width: 32, height: 32 }}>{initials(user.name)}</Avatar>
      </IconButton>
      <AccountMenu anchor={anchor} onClose={() => setAnchor(null)} user={user} onLogout={onLogout} />
    </>
  );
}

export function SidebarAccount({ user, onLogout }) {
  const [anchor, setAnchor] = useState(null);
  return (
    <>
      <ButtonBase
        onClick={(event) => setAnchor(event.currentTarget)}
        aria-label={`${user.name}, account menu`}
        aria-haspopup="menu"
        sx={{
          width: '100%',
          justifyContent: 'flex-start',
          gap: 1.25,
          p: 1,
          borderRadius: '12px',
          textAlign: 'left',
          transition: transition('background-color'),
          '&:hover': { bgcolor: 'rgba(0, 0, 0, 0.05)' },
        }}
      >
        <Avatar sx={{ width: 36, height: 36 }}>{initials(user.name)}</Avatar>
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography noWrap sx={{ fontSize: '0.875rem', fontWeight: 600, lineHeight: '18px' }}>
            {user.name}
          </Typography>
          <Typography noWrap variant="caption" sx={{ color: 'text.secondary', textTransform: 'capitalize', display: 'block' }}>
            {user.role}
          </Typography>
        </Box>
        <UnfoldMoreIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
      </ButtonBase>
      <AccountMenu anchor={anchor} onClose={() => setAnchor(null)} user={user} onLogout={onLogout} placement="above" />
    </>
  );
}
