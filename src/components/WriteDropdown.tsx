import React, { useEffect, useRef } from 'react';
import { CONTACT_INFO } from '../data/siteData';

interface WriteDropdownProps {
  id: string;
  openId: string | null;
  onToggle: (id: string) => void;
  onClose: () => void;
  buttonClassName?: string;
  align?: 'left' | 'right';
  onCopyPhone?: () => void;
}

export const WriteDropdown: React.FC<WriteDropdownProps> = ({
  id,
  openId,
  onToggle,
  onClose,
  buttonClassName = 'btn btn-pill btn-olive',
  align = 'right',
  onCopyPhone,
}) => {
  const isOpen = openId === id;
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const menu = menuRef.current;
    if (!menu) return;
    if (!isOpen) {
      menu.style.transform = '';
      return;
    }

    const rect = menu.getBoundingClientRect();
    const margin = 16;
    const viewportWidth = window.innerWidth;
    let shiftX = 0;

    if (rect.left < margin) {
      shiftX = margin - rect.left;
    } else if (rect.right > viewportWidth - margin) {
      shiftX = viewportWidth - margin - rect.right;
    }

    menu.style.transform = shiftX !== 0 ? `translateX(${shiftX}px)` : '';
  }, [isOpen]);

  return (
    <div className="write-dropdown" data-write-dropdown>
      <button
        type="button"
        className={`${buttonClassName} write-trigger`}
        aria-expanded={isOpen}
        aria-haspopup="true"
        onClick={(e) => {
          e.stopPropagation();
          onToggle(id);
        }}
      >
        НАПИСАТИ
      </button>

      {isOpen && (
        <div
          ref={menuRef}
          className={`write-menu ${align === 'left' ? 'write-menu--left' : ''}`}
          role="menu"
          aria-label="Оберіть спосіб зв'язку"
        >
          <p className="write-menu-title">Оберіть зручний месенджер</p>
          <div className="write-menu-list">
            <a
              href={CONTACT_INFO.telegram}
              target="_blank"
              rel="noopener noreferrer"
              className="write-option"
              role="menuitem"
              onClick={onClose}
            >
              <span className="write-option-left">Telegram</span>
              <span className="write-option-arrow">↗</span>
            </a>
            <a
              href={CONTACT_INFO.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="write-option"
              role="menuitem"
              onClick={onClose}
            >
              <span className="write-option-left">WhatsApp</span>
              <span className="write-option-arrow">↗</span>
            </a>
            <a
              href={CONTACT_INFO.viber}
              target="_blank"
              rel="noopener noreferrer"
              className="write-option"
              role="menuitem"
              onClick={onClose}
            >
              <span className="write-option-left">Viber</span>
              <span className="write-option-arrow">↗</span>
            </a>
            <a
              href={CONTACT_INFO.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="write-option"
              role="menuitem"
              onClick={onClose}
            >
              <span className="write-option-left">Instagram</span>
              <span className="write-option-arrow">↗</span>
            </a>
          </div>
          <div className="write-divider" />
          <div className="write-phone-row">
            <a href={CONTACT_INFO.phoneHref} className="write-tel-link" onClick={onClose}>
              {CONTACT_INFO.phoneDisplay}
            </a>
            {onCopyPhone && (
              <button
                type="button"
                className="write-copy-btn"
                onClick={() => {
                  onCopyPhone();
                  onClose();
                }}
              >
                Скопіювати
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
