import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AppBar, Box, Drawer, IconButton, ListItemButton, ListItemIcon, ListItemText, Toolbar, Typography } from '@mui/material';
import DashboardIcon from '@mui/icons-material/SpaceDashboardOutlined';
import GroupsIcon from '@mui/icons-material/PeopleAltOutlined';
import UploadIcon from '@mui/icons-material/UploadFileOutlined';
import ManageAccountsIcon from '@mui/icons-material/ManageAccountsOutlined';
import LabelIcon from '@mui/icons-material/SellOutlined';
import MenuIcon from '@mui/icons-material/MenuRounded';
import { useAuth } from '../auth/AuthContext';
import { glass } from '../theme/glass';
import { ACCENT_TEXT, INK_SECONDARY, SIDEBAR_WIDTH, TOP_BAR_HEIGHT, transition } from '../theme/tokens';
import { APP_SHORT_NAME } from '../utils/config';
import { ROLES, ROUTES } from '../utils/constants';
import AppMark from './AppMark';
import { PageChromeProvider, usePageChrome } from './pageChrome';
import { SidebarAccount, TopBarAccount } from './UserMenu';

const NAV_GROUPS = [
  {
    key: 'main',
    items: [
      { label: 'Dashboard', to: ROUTES.dashboard, icon: DashboardIcon, exact: true },
      { label: 'Leads', to: ROUTES.leads, icon: GroupsIcon },
    ],
  },
  {
    key: 'admin',
    label: 'Admin',
    roles: [ROLES.ADMIN],
    items: [
      { label: 'Import', to: ROUTES.import, icon: UploadIcon },
      { label: 'Users', to: ROUTES.users, icon: ManageAccountsIcon },
      { label: 'Statuses', to: ROUTES.statuses, icon: LabelIcon },
    ],
  },
];

function Brand() {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, px: 1, height: TOP_BAR_HEIGHT, minWidth: 0 }}>
      <AppMark size={28} />
      <Typography noWrap sx={{ fontSize: '1.0625rem', fontWeight: 600, letterSpacing: '-0.02em' }}>
        {APP_SHORT_NAME}
      </Typography>
    </Box>
  );
}

function NavList({ role, onNavigate }) {
  const { pathname } = useLocation();
  return (
    <Box component="nav" aria-label="Main" sx={{ display: 'grid', gap: 2.5 }}>
      {NAV_GROUPS.filter((group) => !group.roles || group.roles.includes(role)).map((group) => (
        <Box key={group.key}>
          {group.label && (
            <Typography id={`nav-${group.key}`} variant="caption" sx={{ display: 'block', px: 1.5, pb: 0.5, color: INK_SECONDARY, fontWeight: 500 }}>
              {group.label}
            </Typography>
          )}
          <Box component="ul" aria-labelledby={group.label ? `nav-${group.key}` : undefined} sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', gap: '2px' }}>
            {group.items.map(({ label, to, icon: Icon, exact }) => {
              const selected = exact ? pathname === to : pathname.startsWith(to);
              return (
                <li key={to}>
                  <ListItemButton
                    component={NavLink}
                    to={to}
                    end={exact}
                    selected={selected}
                    onClick={onNavigate}
                    sx={(theme) => ({
                      borderRadius: '10px',
                      minHeight: 36,
                      px: 1.5,
                      py: 0.5,
                      gap: 1.25,
                      color: 'text.primary',
                      transition: transition('background-color', 'color'),
                      '&:hover': { bgcolor: 'rgba(0, 0, 0, 0.05)' },
                      '&.Mui-selected, &.Mui-selected:hover': { bgcolor: 'rgba(0, 113, 227, 0.12)', color: ACCENT_TEXT },
                      [theme.breakpoints.down('md')]: { minHeight: 44 },
                    })}
                  >
                    <ListItemIcon sx={{ minWidth: 0, color: selected ? 'inherit' : INK_SECONDARY }}>
                      <Icon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText primary={label} slotProps={{ primary: { sx: { fontWeight: selected ? 600 : 500, lineHeight: '20px' } } }} sx={{ m: 0 }} />
                  </ListItemButton>
                </li>
              );
            })}
          </Box>
        </Box>
      ))}
    </Box>
  );
}

function SidebarContent({ user, onLogout, onNavigate }) {
  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', p: 1.5, pt: 1 }}>
      <Brand />
      <Box sx={{ mt: 2, flex: 1, overflowY: 'auto', mx: -1, px: 1, py: 0.5 }}>
        <NavList role={user.role} onNavigate={onNavigate} />
      </Box>
      <Box sx={{ borderTop: '1px solid', borderColor: 'divider', pt: 1, mt: 1 }}>
        <SidebarAccount user={user} onLogout={onLogout} />
      </Box>
    </Box>
  );
}

function CompactTitle() {
  const { title, scrolledOut } = usePageChrome();
  return (
    <Typography
      aria-hidden="true"
      data-title={title}
      noWrap
      sx={{
        flex: 1,
        minWidth: 0,
        textAlign: { xs: 'center', md: 'left' },
        fontSize: '1.0625rem',
        fontWeight: 600,
        letterSpacing: '-0.02em',
        opacity: scrolledOut && title ? 1 : 0,
        transition: transition('opacity'),
        '&::after': { content: 'attr(data-title)' },
      }}
    />
  );
}

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate(ROUTES.login, { replace: true });
  };

  return (
    <PageChromeProvider>
      <Box sx={{ minHeight: '100dvh' }}>
        <AppBar
          position="fixed"
          elevation={0}
          color="inherit"
          sx={{ ...glass('bar'), color: 'text.primary', ml: { md: `${SIDEBAR_WIDTH}px` }, width: { md: `calc(100% - ${SIDEBAR_WIDTH}px)` } }}
        >
          <Toolbar
            disableGutters
            sx={{ minHeight: `${TOP_BAR_HEIGHT}px !important`, gap: 1, pl: { xs: 'max(8px, env(safe-area-inset-left))', md: 3, lg: 5 }, pr: { xs: 'max(8px, env(safe-area-inset-right))', md: 3, lg: 5 } }}
          >
            <IconButton onClick={() => setMobileOpen(true)} aria-label="Open navigation" sx={{ display: { md: 'none' } }}>
              <MenuIcon />
            </IconButton>
            <CompactTitle />
            <TopBarAccount user={user} onLogout={handleLogout} />
          </Toolbar>
        </AppBar>

        <Box component="aside" sx={{ width: { md: SIDEBAR_WIDTH }, flexShrink: { md: 0 } }}>
          <Drawer
            variant="temporary"
            open={mobileOpen}
            onClose={() => setMobileOpen(false)}
            sx={{ display: { xs: 'block', md: 'none' }, '& .MuiDrawer-paper': { ...glass('sheet'), width: SIDEBAR_WIDTH + 28, maxWidth: '86vw', borderRadius: '0 24px 24px 0', border: 0 } }}
          >
            <SidebarContent user={user} onLogout={handleLogout} onNavigate={() => setMobileOpen(false)} />
          </Drawer>
          <Drawer
            variant="permanent"
            open
            sx={{ display: { xs: 'none', md: 'block' }, '& .MuiDrawer-paper': { ...glass('sidebar'), width: SIDEBAR_WIDTH, border: 0 } }}
          >
            <SidebarContent user={user} onLogout={handleLogout} />
          </Drawer>
        </Box>

        <Box
          component="main"
          sx={{
            ml: { md: `${SIDEBAR_WIDTH}px` },
            minWidth: 0,
            px: { xs: 2, sm: 3, lg: 5 },
            pt: `${TOP_BAR_HEIGHT + 24}px`,
            pb: 'max(48px, env(safe-area-inset-bottom))',
          }}
        >
          <Box sx={{ maxWidth: 1120, mx: 'auto' }}>
            <Outlet />
          </Box>
        </Box>
      </Box>
    </PageChromeProvider>
  );
}
