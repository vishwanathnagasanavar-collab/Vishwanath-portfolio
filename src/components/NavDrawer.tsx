import { useEffect } from 'react';
import { PORTFOLIO_PROFILE } from '../data/portfolio';

interface NavDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  profile?: {
    monogram: string;
    location: string;
    email: string;
  };
}

const NAV_ITEMS = [
  { href: '#hero', label: 'Home' },
  { href: '#about', label: 'About Me' },
  { href: '#skills', label: 'Technical Skills' },
  { href: '#projects', label: 'Selected Projects' },
  { href: '#education', label: 'Education' },
  { href: '#contact', label: 'Contact' },
];

export function NavDrawer({ isOpen, onClose, profile = PORTFOLIO_PROFILE }: NavDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex"
      role="dialog"
      aria-modal="true"
      aria-label="Portfolio navigation"
    >
      <div
        onClick={onClose}
        className="absolute inset-0 bg-surface-container-low/80"
      />
      <nav className="relative ml-auto w-full max-w-sm min-h-screen bg-surface-container p-gutter-xl flex flex-col justify-between shadow-2xl">
        <div className="flex items-center justify-between">
          <span className="font-display text-title-lg text-on-surface">
            {profile.monogram}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-container-low text-on-surface transition-colors duration-state-change hover:bg-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <ul className="flex flex-col gap-gutter-lg my-gutter-2xl">
          {NAV_ITEMS.map((item) => (
            <li key={item.href}>
              <a
                href={item.href}
                onClick={onClose}
                className="font-headline text-headline-md text-on-surface hover:text-lavender transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex flex-col gap-gutter-sm pt-gutter-lg border-t border-outline-variant">
          <span className="font-label text-label-sm text-on-surface-variant">
            {profile.location}
          </span>
          <a
            href={`mailto:${profile.email}`}
            className="font-body text-body-md text-lavender hover:text-on-surface transition-colors duration-state-change"
          >
            {profile.email}
          </a>
        </div>
      </nav>
    </div>
  );
}
