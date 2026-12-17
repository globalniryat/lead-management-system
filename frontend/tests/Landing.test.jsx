import { describe, expect, it } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Landing from '../src/pages/Landing';
import { PROPERTIES } from '../src/pages/landing/content';
import Contact from '../src/pages/landing/Contact';
import { PropertyCard } from '../src/pages/landing/Properties';
import { COMPANY_NAME } from '../src/utils/config';
import { admin, renderWithProviders } from './renderWithProviders';

const anonymous = { label: 'Team login', to: '/login', pending: false };

describe('Landing page', () => {
  it('renders one h1, the landmarks and a card per property', () => {
    renderWithProviders(<Landing />);
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();

    const nav = within(screen.getByRole('navigation', { name: 'Sections' }));
    expect(nav.getByRole('link', { name: 'Properties' })).toHaveAttribute('href', '#properties');
    expect(nav.getByRole('link', { name: 'Why us' })).toHaveAttribute('href', '#why');

    expect(screen.getAllByRole('article')).toHaveLength(PROPERTIES.items.length);
    PROPERTIES.items.forEach(({ title }) => {
      expect(screen.getByRole('heading', { level: 3, name: title })).toBeInTheDocument();
    });
  });

  it('makes the sections reachable from a menu on small screens', async () => {
    renderWithProviders(<Landing />);
    const button = screen.getByRole('button', { name: 'Open sections menu' });
    expect(button).toHaveAttribute('aria-expanded', 'false');

    await userEvent.click(button);
    const menu = within(screen.getByRole('menu'));
    expect(menu.getByRole('menuitem', { name: 'Properties' })).toHaveAttribute('href', '#properties');
    expect(menu.getByRole('menuitem', { name: 'Why us' })).toHaveAttribute('href', '#why');
  });

  it('has no invented statistics', () => {
    renderWithProviders(<Landing />);
    expect(screen.queryByText(/years of experience|happy owners|properties delivered/i)).not.toBeInTheDocument();
  });

  it('without a contact email, offers only the team login and no enquiry links', () => {
    renderWithProviders(<Landing />);
    expect(screen.queryByRole('link', { name: /^Enquire about/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Contact' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /@/ })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Team access' })).toBeInTheDocument();
  });

  it('gives every image alt text and dimensions', () => {
    renderWithProviders(<Landing />);
    screen.getAllByRole('img').forEach((img) => {
      expect(img).toHaveAttribute('alt');
      expect(img).toHaveAttribute('width');
      expect(img).toHaveAttribute('height');
    });
  });

  it('links anonymous visitors to the team login', () => {
    renderWithProviders(<Landing />);
    const links = screen.getAllByRole('link', { name: 'Team login' });
    expect(links.length).toBeGreaterThan(0);
    links.forEach((link) => expect(link).toHaveAttribute('href', '/login'));
    expect(screen.queryByRole('link', { name: 'Open CRM' })).not.toBeInTheDocument();
  });

  it('links signed-in staff to the CRM dashboard', () => {
    renderWithProviders(<Landing />, { user: admin });
    const links = screen.getAllByRole('link', { name: 'Open CRM' });
    expect(links.length).toBeGreaterThan(0);
    links.forEach((link) => expect(link).toHaveAttribute('href', '/dashboard'));
    expect(screen.queryByRole('link', { name: 'Team login' })).not.toBeInTheDocument();
  });

  it('sets the document title and a skip link', () => {
    renderWithProviders(<Landing />);
    expect(document.title).toContain(COMPANY_NAME);
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveAttribute('href', '#main');
  });
});

describe('landing contact options', () => {
  it('turns a property card into a mailto enquiry when an email is configured', () => {
    renderWithProviders(<PropertyCard item={PROPERTIES.items[0]} contactEmail="hello@example.com" />);
    const link = screen.getByRole('link', { name: `Enquire about ${PROPERTIES.items[0].title}` });
    expect(link.getAttribute('href')).toMatch(/^mailto:hello@example\.com\?subject=Enquiry%20about%20/);
  });

  it('shows the email address in the contact band only when configured', () => {
    const { unmount } = renderWithProviders(<Contact access={anonymous} contactEmail="hello@example.com" />);
    expect(screen.getByRole('link', { name: 'hello@example.com' })).toHaveAttribute('href', 'mailto:hello@example.com');
    expect(screen.getByRole('heading', { name: 'Find your next space.' })).toBeInTheDocument();
    unmount();

    renderWithProviders(<Contact access={anonymous} contactEmail="" />);
    expect(screen.queryByRole('link', { name: /@/ })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Team login' })).toBeInTheDocument();
  });
});
