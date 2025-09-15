import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Footer } from './Footer';

vi.mock('~/i18n/navigation', () => ({
  Link: ({ children, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a {...props}>{children}</a>
  ),
}));

describe('Footer', () => {
  it('renders current year', () => {
    render(<Footer />);
    const currentYear = new Date().getFullYear();
    expect(screen.getByText(new RegExp(currentYear.toString()))).toBeInTheDocument();
  });

  it('renders RS School link', () => {
    render(<Footer />);
    const rsLink = screen.getByRole('link', { name: /RS School/i });
    expect(rsLink).toHaveAttribute('href', 'https://rs.school/courses/reactjs');
  });

  it('renders all GitHub links', () => {
    render(<Footer />);
    expect(screen.getByRole('link', { name: /Aleksandr on GitHub/i })).toHaveAttribute(
      'href',
      'https://github.com/SunSundr',
    );

    expect(screen.getByRole('link', { name: /Another Eugeniy on GitHub/i })).toHaveAttribute(
      'href',
      'https://github.com/SquallerQ',
    );
  });
});
