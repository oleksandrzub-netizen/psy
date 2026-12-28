import React, { useEffect, useRef } from 'react';
import { CertificateItem } from '../data/siteData';

interface LightboxProps {
  cert: CertificateItem | null;
  imageSrc: string;
  onClose: () => void;
}

export const Lightbox: React.FC<LightboxProps> = ({ cert, imageSrc, onClose }) => {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!cert) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [cert, onClose]);

  if (!cert) return null;

  return (
    <div
      className="lightbox"
      id="cert-lightbox"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lightbox-caption"
    >
      <div className="lightbox-backdrop" onClick={onClose} />
      <div className="lightbox-dialog">
        <button
          ref={closeBtnRef}
          type="button"
          className="lightbox-close"
          id="lightbox-close-btn"
          aria-label="Закрити перегляд"
          onClick={onClose}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>
        <div className="lightbox-media">
          <img src={imageSrc} alt={cert.alt} />
        </div>
        <p className="lightbox-caption" id="lightbox-caption">
          {cert.caption}
        </p>
      </div>
    </div>
  );
};
