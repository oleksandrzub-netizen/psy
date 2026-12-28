import React from 'react';
import { CONTACT_INFO } from '../data/siteData';
import { WriteDropdown } from './WriteDropdown';

interface HeaderProps {
  currentPath: string;
  mobileOpen: boolean;
  onToggleMobile: () => void;
  onCloseMobile: () => void;
  onNavigateRoute: (route: string) => void;
  onScrollToSection: (sectionId: string) => void;
  openDropdownId: string | null;
  onToggleDropdown: (id: string) => void;
  onCloseDropdowns: () => void;
  onCopyPhone: () => void;
}

const NAV_ITEMS: Array<{ label: string; section?: string; route?: string }> = [
  { label: 'Про мене', section: 'about' },
  { label: 'Умови', section: 'pricing' },
  { label: 'З чим працюю', section: 'services' },
  { label: 'Як проходить робота', section: 'process' },
  { label: 'Статті', route: '/blog' },
  { label: 'Часті питання', section: 'faq' },
  { label: 'Контакти', section: 'contacts' },
];

export const Header: React.FC<HeaderProps> = ({
  currentPath,
  mobileOpen,
  onToggleMobile,
  onCloseMobile,
  onNavigateRoute,
  onScrollToSection,
  openDropdownId,
  onToggleDropdown,
  onCloseDropdowns,
  onCopyPhone,
}) => {
  const handleItemClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    item: { section?: string; route?: string }
  ) => {
    e.preventDefault();
    onCloseMobile();
    if (item.route) {
      onNavigateRoute(item.route);
    } else if (item.section) {
      onScrollToSection(item.section);
    }
  };

  return (
    <header className="site-header" id="site-header">
      <div className="container header-inner">
        <a
          href="#/"
          className="brand"
          onClick={(e) => {
            e.preventDefault();
            onCloseMobile();
            onNavigateRoute('/');
          }}
        >
          <span className="brand-name">Наталя Кучеренко</span>
          <span className="brand-role">психотерапевтка та супервізорка</span>
        </a>

        <nav className="main-nav" aria-label="Головна навігація">
          {NAV_ITEMS.map((item) => {
            const isActive = item.route ? currentPath.startsWith(item.route) : false;
            return (
              <a
                key={item.label}
                href={item.route ? `#${item.route}` : `#${item.section}`}
                className={`nav-link ${isActive ? 'is-active' : ''}`}
                onClick={(e) => handleItemClick(e, item)}
              >
                {item.label}
              </a>
            );
          })}
          <a
            href={CONTACT_INFO.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="header-ig-link"
            aria-label="Instagram"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="1.8" />
              <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" />
              <circle cx="17.5" cy="6.5" r="1.1" fill="currentColor" />
            </svg>
          </a>
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="burger-btn"
            id="mobile-menu-toggle"
            aria-label="Відкрити меню навігації"
            aria-expanded={mobileOpen}
            aria-controls="mobile-drawer"
            onClick={onToggleMobile}
          >
            <span />
            <span />
          </button>

          <WriteDropdown
            id="header-write"
            openId={openDropdownId}
            onToggle={onToggleDropdown}
            onClose={onCloseDropdowns}
            buttonClassName="header-write-btn"
            align="right"
            onCopyPhone={onCopyPhone}
          />
        </div>
      </div>

      {mobileOpen && (
        <div className="mobile-drawer" id="mobile-drawer">
          <nav className="mobile-nav" aria-label="Мобільна навігація">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.label}
                href={item.route ? `#${item.route}` : `#${item.section}`}
                className="mobile-nav-link"
                onClick={(e) => handleItemClick(e, item)}
              >
                {item.label}
              </a>
            ))}
            <a
              href={CONTACT_INFO.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="mobile-nav-ig"
              onClick={onCloseMobile}
            >
              Instagram ↗
            </a>
          </nav>
        </div>
      )}
    </header>
  );
};
