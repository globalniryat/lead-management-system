import { useEffect } from 'react';
import { Box, GlobalStyles } from '@mui/material';
import { useAuth } from '../auth/AuthContext';
import { INK, RADIUS } from '../theme/tokens';
import { APP_NAME, COMPANY_NAME, CONTACT_EMAIL } from '../utils/config';
import { ROUTES } from '../utils/constants';
import Contact from './landing/Contact';
import { NAV_LINKS } from './landing/content';
import Footer from './landing/Footer';
import Header from './landing/Header';
import Hero from './landing/Hero';
import Properties from './landing/Properties';
import WhyUs from './landing/WhyUs';

const DESCRIPTION = `${COMPANY_NAME}: residential and commercial properties, carefully selected and managed.`;

// The contact link only makes sense when an email address is configured.
const links = NAV_LINKS.filter(({ href }) => href !== '#contact' || CONTACT_EMAIL);

function SkipLink() {
  return (
    <Box
      component="a"
      href="#main"
      sx={{
        position: 'fixed',
        top: 8,
        left: 8,
        zIndex: 2000,
        px: 2,
        py: 1,
        borderRadius: `${RADIUS.pill}px`,
        bgcolor: '#fff',
        color: INK,
        textDecoration: 'none',
        transform: 'translateY(-200%)',
        '&:focus': { transform: 'none' },
      }}
    >
      Skip to content
    </Box>
  );
}

export default function Landing() {
  const { user, loading } = useAuth();
  const access = { ...(user ? { label: 'Open CRM', to: ROUTES.dashboard } : { label: 'Team login', to: ROUTES.login }), pending: loading };

  useEffect(() => {
    const description = document.head.querySelector('meta[name="description"]');
    const previousDescription = description?.content;
    if (description) description.content = DESCRIPTION;
    document.title = `${COMPANY_NAME} | Residential and commercial properties`;
    return () => {
      if (description) description.content = previousDescription;
      document.title = APP_NAME;
    };
  }, []);

  return (
    <>
      <GlobalStyles styles={{ html: { scrollBehavior: 'smooth' } }} />
      <SkipLink />
      <Header access={access} links={links} />
      <Box component="main" id="main" tabIndex={-1} sx={{ outline: 'none' }}>
        <Hero access={access} />
        <Properties contactEmail={CONTACT_EMAIL} />
        <WhyUs />
        <Contact access={access} contactEmail={CONTACT_EMAIL} />
      </Box>
      <Footer access={access} />
    </>
  );
}
