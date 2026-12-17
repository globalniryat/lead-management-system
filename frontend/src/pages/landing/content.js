import atrium from '../../assets/landing/atrium.webp';
import cityTowers from '../../assets/landing/city-towers.webp';
import courtyard from '../../assets/landing/courtyard.webp';
import glassTower from '../../assets/landing/glass-tower.webp';
import heroFacade from '../../assets/landing/hero-facade.webp';

// Template content for the public landing page. Every string, property and photograph here is a placeholder:
// replace them with the company's real copy before going live. Nothing below is real company data.

export const NAV_LINKS = [
  { label: 'Properties', href: '#properties' },
  { label: 'Why us', href: '#why' },
  { label: 'Contact', href: '#contact' },
];

export const HERO = {
  title: 'Spaces worth coming home to.',
  subtitle: 'Residential and commercial properties, carefully selected and managed from first viewing to long after you move in.',
  image: { src: heroFacade, width: 2000, height: 1414, alt: 'Timber-and-glass mixed-use building surrounded by greenery' },
};

export const PROPERTIES = {
  title: 'Featured properties',
  subtitle: 'A small selection from our current portfolio.',
  items: [
    {
      title: 'The Atrium Residences',
      location: 'Riverside district',
      type: 'Residential',
      image: { src: atrium, width: 1100, height: 1449, alt: 'Bright atrium with timber cladding, stone steps and planting' },
      tall: true,
    },
    {
      title: 'Skyline Offices',
      location: 'Central business district',
      type: 'Commercial',
      image: { src: cityTowers, width: 1400, height: 933, alt: 'City towers rising above rooftops at dusk' },
    },
    {
      title: 'Glass Tower',
      location: 'Financial quarter',
      type: 'Commercial',
      image: { src: glassTower, width: 1400, height: 936, alt: 'Glass towers seen from below against a cloudy sky' },
    },
    {
      title: 'Courtyard Lofts',
      location: 'Garden quarter',
      type: 'Mixed-use',
      image: { src: courtyard, width: 1400, height: 933, alt: 'Courtyard between ochre and brick buildings with lawn and path' },
      wide: true,
    },
  ],
};

export const WHY = {
  title: 'Why choose us',
  subtitle: 'Property is a big decision. We keep every step clear and personal.',
  points: [
    { icon: 'portfolio', title: 'Curated portfolio', text: 'Every property is inspected and chosen for quality, location and long-term value.' },
    { icon: 'process', title: 'Transparent process', text: 'Clear terms and honest advice from the first conversation to the final signature.' },
    { icon: 'care', title: 'After-sales care', text: 'A dedicated team stays with you after handover for anything you need.' },
  ],
};

// withEmail is shown when VITE_CONTACT_EMAIL is set; staffOnly otherwise, so the page never points at a contact route that does not exist.
export const CONTACT = {
  withEmail: {
    title: 'Find your next space.',
    text: 'Tell us what you are looking for and our team will guide you from shortlist to keys.',
  },
  staffOnly: {
    title: 'Team access',
    text: 'Staff can sign in to manage leads and follow-ups.',
  },
};
