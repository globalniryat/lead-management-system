import { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { AppBar, Box, Button, IconButton, Link, Menu, MenuItem, Toolbar } from '@mui/material';
import MenuIcon from '@mui/icons-material/MenuRounded';
import { glass } from '../../theme/glass';
import { INK, TOP_BAR_HEIGHT, transition } from '../../theme/tokens';
import { COMPANY_NAME } from '../../utils/config';
import { ROUTES } from '../../utils/constants';
import Wordmark from './Wordmark';
import { hiddenWhilePending, wrap } from './styles';

function SectionMenu({ links }) {
  const [anchor, setAnchor] = useState(null);
  const close = () => setAnchor(null);
  return (
    <>
      <IconButton
        onClick={(event) => setAnchor(event.currentTarget)}
        aria-label="Open sections menu"
        aria-haspopup="menu"
        aria-expanded={Boolean(anchor)}
        sx={{ display: { md: 'none' }, ml: 'auto', color: INK }}
      >
        <MenuIcon />
      </IconButton>
      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={close} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} transformOrigin={{ vertical: 'top', horizontal: 'right' }}>
        {links.map(({ label, href }) => (
          <MenuItem key={href} component="a" href={href} onClick={close}>
            {label}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}

export default function Header({ access, links }) {
  return (
    <AppBar position="sticky" component="header" elevation={0} color="inherit" sx={{ ...glass('bar'), color: 'text.primary' }}>
      <Toolbar disableGutters sx={{ ...wrap, width: '100%', minHeight: `${TOP_BAR_HEIGHT}px !important`, gap: { xs: 1, md: 3 }, justifyContent: 'space-between' }}>
        <Link component={RouterLink} to={ROUTES.home} underline="none" aria-label={`${COMPANY_NAME} home`} sx={{ color: 'inherit', minWidth: 0 }}>
          <Wordmark />
        </Link>
        <Box component="nav" aria-label="Sections" sx={{ display: { xs: 'none', md: 'flex' }, gap: 4, ml: 'auto' }}>
          {links.map(({ label, href }) => (
            <Link key={href} href={href} underline="none" sx={{ color: INK, fontSize: '0.8125rem', opacity: 0.8, borderRadius: 1, transition: transition('opacity'), '&:hover': { opacity: 1 } }}>
              {label}
            </Link>
          ))}
        </Box>
        <SectionMenu links={links} />
        <Button component={RouterLink} to={access.to} variant="contained" size="small" sx={{ flexShrink: 0, ...hiddenWhilePending(access) }}>
          {access.label}
        </Button>
      </Toolbar>
    </AppBar>
  );
}
