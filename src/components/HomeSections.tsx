import React, { useRef, useState } from 'react';
import {
  ARTICLES,
  Article,
  CERTIFICATES,
  CONTACT_INFO,
  CertificateItem,
  FACTS,
  FAQ_ITEMS,
  PRICING,
  PROCESS_STEPS,
  RESPONSIBILITIES,
  SERVICES,
  getArticleCover,
  getCertificateImage,
} from '../data/siteData';
import { WriteDropdown } from './WriteDropdown';

interface HomeSectionsProps {
  onNavigateRoute: (route: string) => void;
  onOpenLightbox: (cert: CertificateItem, triggerEl: HTMLButtonElement | null) => void;
  onCopyPhone: () => void;
  openDropdownId: string | null;
  onToggleDropdown: (id: string) => void;
  onCloseDropdowns: () => void;
}

export const ArticleCard: React.FC<{
  article: Article;
  onNavigateRoute: (route: string) => void;
}> = ({ article, onNavigateRoute }) => {
  const coverSrc = getArticleCover(article);
  const route = `/blog/${article.slug}`;
  const href = `#${route}`;

  return (
    <article className="article-card">
      <a
        href={href}
        className="article-cover"
        aria-label={article.title}
        onClick={(e) => {
          e.preventDefault();
          onNavigateRoute(route);
        }}
      >
        <img src={coverSrc} alt={article.title} loading="lazy" />
      </a>
      <div className="article-body">
        <div className="article-meta">
          <span className="article-category">{article.category}</span>
          <span>{article.readTime}</span>
        </div>
        <h3 className="article-title">
          <a
            href={href}
            className="article-title-link"
            onClick={(e) => {
              e.preventDefault();
              onNavigateRoute(route);
            }}
          >
            {article.title}
          </a>
        </h3>
        <p className="article-excerpt">{article.excerpt}</p>
        <a
          href={href}
          className="article-read-link"
          onClick={(e) => {
            e.preventDefault();
            onNavigateRoute(route);
          }}
        >
          Читати статтю →
        </a>
      </div>
    </article>
  );
};

export const HomeSections: React.FC<HomeSectionsProps> = ({
  onNavigateRoute,
  onOpenLightbox,
  onCopyPhone,
  openDropdownId,
  onToggleDropdown,
  onCloseDropdowns,
}) => {
  const [certIndex, setCertIndex] = useState(0);
  const [openFaq, setOpenFaq] = useState<Record<number, boolean>>({});
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const featuredArticles = ARTICLES.filter((item) => item.featured).slice(0, 3);

  const stepCarousel = (delta: number) => {
    setCertIndex((prev) => (prev + delta + CERTIFICATES.length) % CERTIFICATES.length);
  };

  const toggleFaq = (idx: number) => {
    setOpenFaq((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <>
      {/* 2. Про мене та мій підхід (збережено оригінал без змін) */}
      <section className="section section--soft section--after-curve" id="about">
        <div className="container">
          <div className="section-header">
            <p className="section-kicker">Досвід і цінності</p>
            <h2 className="section-title">Про мене та мій підхід</h2>
          </div>

          <div className="about-layout">
            <div className="about-text">
              <p>Я люблю свою роботу і ставлюся до неї відповідально.</p>
              <p>
                У психології я понад 20 років, психотерапевткою стала 11+ років тому, а до приватної
                практики мала 10 років досвіду роботи на керівних посадах у держслужбі.
              </p>
              <p>
                Мешкаю в Одесі (раніше перебувала в Нідерландах), маю стабільну приватну практику та
                постійно підвищую кваліфікацію.
              </p>
              <p>
                Гештальт-терапія будується на контакті між клієнтом і терапевтом — саме тому вона
                дає не поверхневі, а ґрунтовні зміни.
              </p>
              <p>
                Поруч зі мною можна не боятися засудження чи критики, а розраховувати на прийняття,
                повагу, легкість і глибину.
              </p>
              <p>
                У роботі поєдную гештальт-терапію, схема-терапію, EMDR, Brainspotting та Somatic
                Experiencing.
              </p>
            </div>

            <div className="facts-grid">
              {FACTS.map((fact) => (
                <div
                  key={fact.value}
                  className={`fact-card ${fact.wide ? 'fact-card--wide' : ''}`}
                >
                  <p className="fact-value">{fact.value}</p>
                  <p className="fact-label">{fact.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Карусель дипломів та сертифікатів */}
          <div
            className="certs-block"
            id="certificates-carousel"
            tabIndex={0}
            aria-label="Карусель дипломів та сертифікатів"
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft') {
                e.preventDefault();
                stepCarousel(-1);
              } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                stepCarousel(1);
              }
            }}
          >
            <div className="certs-head">
              <div>
                <h3 className="certs-title">Дипломи та сертифікати</h3>
                <p className="certs-subtitle">
                  Натисніть на документ, щоб відкрити у повному розмірі
                </p>
              </div>
            </div>

            <div className="carousel-stage">
              <button
                type="button"
                className="carousel-btn carousel-btn--prev"
                id="cert-prev"
                aria-label="Попередній слайд"
                onClick={() => stepCarousel(-1)}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M15 18L9 12L15 6"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>

              <div
                className="carousel-viewport"
                id="cert-viewport"
                onTouchStart={(e) => {
                  const t = e.touches[0];
                  if (!t) return;
                  touchStartRef.current = { x: t.clientX, y: t.clientY };
                }}
                onTouchEnd={(e) => {
                  const start = touchStartRef.current;
                  const t = e.changedTouches[0];
                  touchStartRef.current = null;
                  if (!start || !t) return;
                  const dx = t.clientX - start.x;
                  const dy = t.clientY - start.y;
                  if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
                    stepCarousel(dx < 0 ? 1 : -1);
                  }
                }}
              >
                <div
                  className="carousel-track"
                  id="cert-track"
                  style={{ transform: `translateX(-${certIndex * 100}%)` }}
                >
                  {CERTIFICATES.map((cert) => (
                    <div className="cert-slide" key={cert.id}>
                      <button
                        type="button"
                        className="cert-trigger"
                        aria-label={`Збільшити: ${cert.caption}`}
                        onClick={(e) => onOpenLightbox(cert, e.currentTarget)}
                      >
                        <div className="cert-frame">
                          <img src={getCertificateImage(cert)} alt={cert.alt} loading="lazy" />
                          <span className="cert-zoom-hint">Відкрити ↗</span>
                        </div>
                        <div className="cert-caption">{cert.caption}</div>
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                className="carousel-btn carousel-btn--next"
                id="cert-next"
                aria-label="Наступний слайд"
                onClick={() => stepCarousel(1)}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M9 18L15 12L9 6"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>

            <div className="certs-footer">
              <span className="certs-counter" id="cert-counter" aria-live="polite">
                {`${certIndex + 1} / ${CERTIFICATES.length}`}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Умови роботи */}
      <section className="section" id="pricing">
        <div className="container">
          <div className="section-header">
            <p className="section-kicker">Організація</p>
            <h2 className="section-title">Умови роботи</h2>
          </div>

          <div className="pricing-grid">
            {PRICING.map((item) => (
              <div className="pricing-card" key={item.label}>
                <p className="pricing-label">{item.label}</p>
                <p className="pricing-value">{item.value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. З чим я працюю */}
      <section className="section section--soft" id="services">
        <div className="container">
          <div className="section-header">
            <p className="section-kicker">Запити</p>
            <h2 className="section-title">З чим я працюю</h2>
            <p className="section-intro">
              Не обов’язково мати чітко сформульований запит, щоб звернутися. Достатньо відчуття,
              що жити далі як раніше вже не виходить, а як по-іншому — поки незрозуміло.
            </p>
          </div>

          <div className="services-grid">
            {SERVICES.map((item) => (
              <article className="service-card" key={item.num}>
                <span className="service-num">{item.num}</span>
                <h3 className="service-title">{item.title}</h3>
                <p className="service-desc">{item.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Як проходить робота */}
      <section className="section" id="process">
        <div className="container">
          <div className="section-header">
            <p className="section-kicker">Процес</p>
            <h2 className="section-title">Як проходить терапія зі мною</h2>
          </div>

          <div className="process-grid">
            {PROCESS_STEPS.map((item) => (
              <article className="process-card" key={item.step}>
                <span className="process-step">{item.step}</span>
                <h3 className="process-title">{item.title}</h3>
                <p className="process-desc">{item.desc}</p>
              </article>
            ))}
          </div>

          <div className="responsibility-box">
            <h3 className="responsibility-title">Моя відповідальність</h3>
            <ul className="responsibility-list">
              {RESPONSIBILITIES.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 6. Статті про психологію */}
      <section className="section section--soft" id="articles">
        <div className="container">
          <div className="section-header">
            <p className="section-kicker">Блог</p>
            <h2 className="section-title">Статті про психологію</h2>
            <p className="section-intro">
              Матеріали про контакт, травми, тривогу та стосунки — щоб можна було спокійно
              придивитися до мого підходу.
            </p>
          </div>

          <div className="articles-grid">
            {featuredArticles.map((article) => (
              <ArticleCard
                key={article.id}
                article={article}
                onNavigateRoute={onNavigateRoute}
              />
            ))}
          </div>

          <div className="articles-footer">
            <a
              href="#/blog"
              className="btn btn-outline-light"
              onClick={(e) => {
                e.preventDefault();
                onNavigateRoute('/blog');
              }}
            >
              Усі статті →
            </a>
          </div>
        </div>
      </section>

      {/* 7. Часті питання (FAQ) */}
      <section className="section" id="faq">
        <div className="container">
          <div className="section-header">
            <p className="section-kicker">Відповіді</p>
            <h2 className="section-title">Часті питання</h2>
          </div>

          <div className="faq-list">
            {FAQ_ITEMS.map((item, idx) => {
              const expanded = Boolean(openFaq[idx]);
              return (
                <div className="faq-item" key={item.q}>
                  <button
                    type="button"
                    className="faq-question"
                    aria-expanded={expanded}
                    aria-controls={`faq-panel-${idx}`}
                    id={`faq-btn-${idx}`}
                    onClick={() => toggleFaq(idx)}
                  >
                    <span>{item.q}</span>
                    <span className="faq-icon" aria-hidden="true">
                      +
                    </span>
                  </button>
                  {expanded && (
                    <div
                      className="faq-answer"
                      id={`faq-panel-${idx}`}
                      role="region"
                      aria-labelledby={`faq-btn-${idx}`}
                    >
                      <p>{item.a}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. Фінальний блок запису */}
      <section className="contacts-section" id="contacts">
        <div className="container">
          <div className="contacts-box">
            <div>
              <h2 className="contacts-title">Щиро рада знайомству та запрошую до співпраці</h2>
              <p className="contacts-lead">
                Якщо Ви хочете забронювати онлайн-сесію або уточнити деталі — оберіть зручний
                месенджер чи зателефонуйте.
              </p>

              <div className="contacts-phone-wrap">
                <a href={CONTACT_INFO.phoneHref} className="contacts-phone-link">
                  {CONTACT_INFO.phoneDisplay}
                </a>
                <button
                  type="button"
                  className="btn btn-outline-dark btn-pill"
                  onClick={onCopyPhone}
                >
                  Скопіювати номер
                </button>
              </div>
            </div>

            <div className="contacts-panel">
              <div className="contacts-panel-head">
                <p className="contacts-panel-title">Зв’язатися онлайн</p>
                <WriteDropdown
                  id="contacts-write"
                  openId={openDropdownId}
                  onToggle={onToggleDropdown}
                  onClose={onCloseDropdowns}
                  buttonClassName="btn btn-pill btn-olive"
                  align="right"
                  onCopyPhone={onCopyPhone}
                />
              </div>

              <div className="contacts-links-grid">
                <a
                  href={CONTACT_INFO.telegram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="contact-chip"
                >
                  <span>Telegram</span>
                  <span>↗</span>
                </a>
                <a
                  href={CONTACT_INFO.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="contact-chip"
                >
                  <span>WhatsApp</span>
                  <span>↗</span>
                </a>
                <a
                  href={CONTACT_INFO.viber}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="contact-chip"
                >
                  <span>Viber</span>
                  <span>↗</span>
                </a>
                <a
                  href={CONTACT_INFO.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="contact-chip"
                >
                  <span>Instagram</span>
                  <span>↗</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
