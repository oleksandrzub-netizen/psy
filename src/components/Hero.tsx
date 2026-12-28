import React, { useState } from 'react';
import { HERO_PORTRAIT_SRC } from '../data/siteData';
import { WriteDropdown } from './WriteDropdown';

interface HeroProps {
  onScrollToSection: (sectionId: string) => void;
  openDropdownId: string | null;
  onToggleDropdown: (id: string) => void;
  onCloseDropdowns: () => void;
  onCopyPhone: () => void;
}

export const Hero: React.FC<HeroProps> = ({
  onScrollToSection,
  openDropdownId,
  onToggleDropdown,
  onCloseDropdowns,
  onCopyPhone,
}) => {
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);

  return (
    <section className="hero-section">
      <div className="hero-grid">
        <div className="hero-portrait-col">
          <div className={`hero-portrait-arch ${imgLoaded && !imgError ? 'is-loaded' : ''}`}>
            {!imgError && (
              <img
                src={HERO_PORTRAIT_SRC}
                alt="Наталя Кучеренко — психотерапевтка та супервізорка"
                className="hero-portrait-arch-img"
                referrerPolicy="no-referrer"
                onLoad={() => setImgLoaded(true)}
                onError={() => setImgError(true)}
              />
            )}
            {imgError && (
              <div className="hero-portrait-fallback" aria-hidden="true">
                <span>Наталя Кучеренко</span>
                <span>психотерапевтка та супервізорка</span>
              </div>
            )}
          </div>
        </div>

        <div className="hero-content-col">
          <p className="hero-eyebrow">Індивідуальна терапія · Супервізія · Онлайн</p>

          <div className="hero-meta-grid">
            <div>
              <p className="hero-meta-label">Підходи</p>
              <p className="hero-meta-value">
                Гештальт-терапія, схема-терапія, EMDR, Brainspotting, Somatic Experiencing
              </p>
            </div>
            <div>
              <p className="hero-meta-label">Формат зустрічей</p>
              <p className="hero-meta-value">
                50 хвилин онлайн · українська або російська мова за домовленістю
              </p>
            </div>
          </div>

          <h1 className="hero-h1">«Простір для глибоких змін»</h1>

          <p className="hero-mobile-subtitle">
            Гештальт, схема-терапія, EMDR, Somatic Experiencing
          </p>

          <div className="hero-actions">
            <WriteDropdown
              id="hero-write"
              openId={openDropdownId}
              onToggle={onToggleDropdown}
              onClose={onCloseDropdowns}
              buttonClassName="hero-btn-primary"
              align="left"
              onCopyPhone={onCopyPhone}
            />
            <a
              href="#certificates-carousel"
              className="hero-btn-secondary"
              onClick={(e) => {
                e.preventDefault();
                onScrollToSection('certificates-carousel');
              }}
            >
              Дипломи та сертифікати
            </a>
          </div>
        </div>
      </div>

      {/* Плавний криволінійний перехід до блоку «Про мене та мій підхід» */}
      <div className="hero-curve-divider" aria-hidden="true">
        <svg viewBox="0 0 1440 80" preserveAspectRatio="none">
          <path d="M0,0 Q720,86 1440,0 L1440,80 L0,80 Z" fill="var(--curve-fill, #eee8de)" />
        </svg>
      </div>
    </section>
  );
};
