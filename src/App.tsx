import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ArticleCard, HomeSections } from './components/HomeSections';
import { Lightbox } from './components/Lightbox';
import { WriteDropdown } from './components/WriteDropdown';
import {
  ARTICLES,
  CONTACT_INFO,
  CertificateItem,
  getArticleCover,
  getCertificateImage,
} from './data/siteData';

const HOME_SCROLL_KEY = 'natalia_home_scroll_y';

function parseRouteFromHash(): { path: string; anchor: string | null } {
  const hash = window.location.hash || '#/';
  if (!hash.startsWith('#/')) {
    const anchor = hash.replace(/^#/, '');
    return { path: '/', anchor: anchor || null };
  }
  const cleanPath = hash.slice(1);
  return { path: cleanPath || '/', anchor: null };
}

function saveHomeScroll(y: number) {
  try {
    window.sessionStorage.setItem(HOME_SCROLL_KEY, String(Math.max(0, Math.round(y))));
  } catch {
    // ignore storage errors
  }
}

function readHomeScroll(): number | null {
  try {
    const raw = window.sessionStorage.getItem(HOME_SCROLL_KEY);
    if (raw === null) return null;
    const num = Number(raw);
    return Number.isFinite(num) && num >= 0 ? num : null;
  } catch {
    return null;
  }
}

export default function App() {
  const [routeState, setRouteState] = useState<{ path: string; anchor: string | null }>(() =>
    parseRouteFromHash()
  );
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [lightboxCert, setLightboxCert] = useState<CertificateItem | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const lastLightboxTriggerRef = useRef<HTMLButtonElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const currentPathRef = useRef<string>(routeState.path);
  const pendingNavTypeRef = useRef<'route-click' | 'anchor-click' | null>(null);
  const isRestoringScrollRef = useRef<boolean>(false);

  const closeDropdowns = useCallback(() => setOpenDropdownId(null), []);
  const toggleDropdown = useCallback((id: string) => {
    setOpenDropdownId((prev) => (prev === id ? null : id));
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 2600);
  }, []);

  const copyPhoneNumber = useCallback(async () => {
    const num = CONTACT_INFO.phoneDisplay;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(num);
      } else {
        const temp = document.createElement('textarea');
        temp.value = num;
        temp.setAttribute('readonly', '');
        temp.style.position = 'absolute';
        temp.style.left = '-9999px';
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
      }
      showToast(`Номер скопійовано: ${num}`);
    } catch {
      showToast(`Номер: ${num}`);
    }
  }, [showToast]);

  const scrollToSection = useCallback((sectionId: string) => {
    const performScroll = () => {
      const target = document.getElementById(sectionId);
      if (!target) return;
      const header = document.getElementById('site-header');
      const offset = header ? header.offsetHeight + 12 : 80;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    };

    if (currentPathRef.current !== '/') {
      pendingNavTypeRef.current = 'anchor-click';
      window.location.hash = '#/';
      window.setTimeout(performScroll, 60);
    } else {
      performScroll();
    }
  }, []);

  const navigateRoute = useCallback((targetRoute: string) => {
    if (currentPathRef.current === '/' && targetRoute !== '/') {
      saveHomeScroll(window.scrollY);
    }
    pendingNavTypeRef.current = 'route-click';
    setOpenDropdownId(null);
    setMobileOpen(false);
    const targetHash = `#${targetRoute}`;
    if (window.location.hash === targetHash) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    } else {
      window.location.hash = targetHash;
    }
  }, []);

  // Track hash changes and scroll restoration
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }

    const handleScroll = () => {
      if (currentPathRef.current === '/' && !isRestoringScrollRef.current) {
        saveHomeScroll(window.scrollY);
      }
    };

    const handleHashChange = () => {
      const next = parseRouteFromHash();
      const prevPath = currentPathRef.current;
      const navType = pendingNavTypeRef.current;
      const isHome = next.path === '/' || next.path === '';
      const savedScrollY =
        isHome && prevPath !== '/' && navType === null ? readHomeScroll() : null;

      pendingNavTypeRef.current = null;
      isRestoringScrollRef.current = savedScrollY !== null && savedScrollY > 0;
      currentPathRef.current = isHome ? '/' : next.path;

      setOpenDropdownId(null);
      setMobileOpen(false);
      setRouteState({ path: isHome ? '/' : next.path, anchor: next.anchor });

      if (next.anchor) {
        isRestoringScrollRef.current = false;
        window.requestAnimationFrame(() => scrollToSection(next.anchor!));
        return;
      }

      if (savedScrollY !== null && savedScrollY > 0 && navType === null) {
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => {
            window.scrollTo({ top: savedScrollY, behavior: 'auto' });
            isRestoringScrollRef.current = false;
          });
        });
        return;
      }

      if (navType !== 'anchor-click') {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('hashchange', handleHashChange);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, [scrollToSection]);

  // Document title sync
  useEffect(() => {
    const path = routeState.path;
    if (path === '/') {
      document.title = 'Наталя Кучеренко — психотерапевтка та супервізорка';
    } else if (path === '/blog') {
      document.title = 'Статті про психологію — Наталя Кучеренко';
    } else if (path.startsWith('/blog/')) {
      const slug = decodeURIComponent(path.replace(/^\/blog\//, ''));
      const found = ARTICLES.find((a) => a.slug === slug);
      document.title = found
        ? `${found.title} — Наталя Кучеренко`
        : 'Стаття — Наталя Кучеренко';
    } else if (path === '/privacy') {
      document.title = 'Політика конфіденційності — Наталя Кучеренко';
    }

    // Keep canonical and og:url synced to the current origin and path
    const canonicalUrl = `${window.location.origin}${window.location.pathname}`;
    let canonicalLink = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonicalUrl);

    let ogUrlMeta = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
    if (!ogUrlMeta) {
      ogUrlMeta = document.createElement('meta');
      ogUrlMeta.setAttribute('property', 'og:url');
      document.head.appendChild(ogUrlMeta);
    }
    ogUrlMeta.setAttribute('content', canonicalUrl);
  }, [routeState.path]);

  // Close menus on outside click / Escape
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && !target.closest('[data-write-dropdown]')) {
        setOpenDropdownId(null);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenDropdownId(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener('click', handleClick);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('click', handleClick);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const openLightbox = useCallback(
    (cert: CertificateItem, triggerEl: HTMLButtonElement | null) => {
      lastLightboxTriggerRef.current = triggerEl;
      setLightboxCert(cert);
    },
    []
  );

  const closeLightbox = useCallback(() => {
    setLightboxCert(null);
    lastLightboxTriggerRef.current?.focus();
    lastLightboxTriggerRef.current = null;
  }, []);

  const renderMain = () => {
    const path = routeState.path;

    if (path === '/blog') {
      return (
        <>
          <section className="page-hero">
            <div className="container">
              <a
                href="#/"
                className="back-link"
                style={{ color: '#c6b8a3' }}
                onClick={(e) => {
                  e.preventDefault();
                  navigateRoute('/');
                }}
              >
                ← На головну
              </a>
              <h1 className="page-hero-title">Статті про психологію</h1>
              <p className="page-hero-subtitle">
                Матеріали про контакт, травми, тривогу, системні динаміки та стосунки.
              </p>
            </div>
          </section>

          <section className="section">
            <div className="container">
              <div className="articles-grid">
                {ARTICLES.map((article) => (
                  <ArticleCard
                    key={article.id}
                    article={article}
                    onNavigateRoute={navigateRoute}
                  />
                ))}
              </div>
            </div>
          </section>
        </>
      );
    }

    if (path.startsWith('/blog/')) {
      const slug = decodeURIComponent(path.replace(/^\/blog\//, ''));
      const article = ARTICLES.find((item) => item.slug === slug);

      if (!article) {
        return (
          <section className="article-single">
            <div className="article-single-container">
              <a
                href="#/blog"
                className="back-link"
                onClick={(e) => {
                  e.preventDefault();
                  navigateRoute('/blog');
                }}
              >
                ← До всіх статей
              </a>
              <h1 className="article-single-title">Статтю не знайдено</h1>
              <p className="article-prose">
                Можливо, її адресу було змінено. Поверніться до списку всіх публікацій.
              </p>
            </div>
          </section>
        );
      }

      const coverSrc = getArticleCover(article);
      return (
        <article className="article-single">
          <div className="article-single-container">
            <a
              href="#/blog"
              className="back-link"
              onClick={(e) => {
                e.preventDefault();
                navigateRoute('/blog');
              }}
            >
              ← До всіх статей
            </a>

            <div className="article-single-meta">
              <span className="article-category">{article.category}</span>
              <span>·</span>
              <span>{article.readTime}</span>
            </div>

            <h1 className="article-single-title">{article.title}</h1>

            <div className="article-single-cover">
              <img src={coverSrc} alt={article.title} />
            </div>

            <div className="article-prose">
              {article.content.map((block, i) => {
                if (block.type === 'h2') return <h2 key={i}>{block.text}</h2>;
                if (block.type === 'ul') {
                  return (
                    <ul key={i}>
                      {block.items.map((li) => (
                        <li key={li}>{li}</li>
                      ))}
                    </ul>
                  );
                }
                return <p key={i}>{block.text}</p>;
              })}
            </div>

            <div className="article-cta-box">
              <p>Маєте запитання чи бажаєте записатися на першу онлайн-сесію?</p>
              <WriteDropdown
                id="article-write"
                openId={openDropdownId}
                onToggle={toggleDropdown}
                onClose={closeDropdowns}
                buttonClassName="btn btn-terracotta"
                align="right"
                onCopyPhone={copyPhoneNumber}
              />
            </div>
          </div>
        </article>
      );
    }

    if (path === '/privacy') {
      return (
        <>
          <section className="page-hero">
            <div className="container">
              <a
                href="#/"
                className="back-link"
                style={{ color: '#c6b8a3' }}
                onClick={(e) => {
                  e.preventDefault();
                  navigateRoute('/');
                }}
              >
                ← Повернутися на головну
              </a>
              <h1 className="page-hero-title">Політика конфіденційності</h1>
              <p className="page-hero-subtitle">
                Інформація про взаємодію з вебсайтом Наталі Кучеренко.
              </p>
            </div>
          </section>

          <section className="privacy-section">
            <div className="privacy-box">
              <h2>1. Відсутність збору даних на сайті</h2>
              <p>
                Цей сайт є інформаційною візитівкою та блогом психотерапевтичної практики Наталі
                Кучеренко. На сайті відсутні форми реєстрації, особисті кабінети, онлайн-оплати,
                бази даних або форми збору персональних даних.
              </p>

              <h2>2. Спілкування у месенджерах</h2>
              <p>
                Натискаючи на кнопки зв’язку (Telegram, WhatsApp, Viber, Instagram або телефонний
                виклик), Ви переходите до обраного зовнішнього застосунку. Подальша переписка
                регулюється політиками конфіденційності відповідних сервісів, а зміст нашої роботи
                під час консультацій зберігається у суворій професійній конфіденційності.
              </p>

              <h2>3. Файли cookie та технічні журнали</h2>
              <p>
                Статичний хостинг може зберігати стандартні знеособлені технічні дані (наприклад,
                час запиту) для забезпечення стабільної та безпечної роботи ресурсу.
              </p>

              <div style={{ marginTop: 32 }}>
                <a
                  href="#/"
                  className="btn btn-outline-light"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateRoute('/');
                  }}
                >
                  ← Повернутися на головну
                </a>
              </div>
            </div>
          </section>
        </>
      );
    }

    return (
      <>
        <Hero
          onScrollToSection={scrollToSection}
          openDropdownId={openDropdownId}
          onToggleDropdown={toggleDropdown}
          onCloseDropdowns={closeDropdowns}
          onCopyPhone={copyPhoneNumber}
        />
        <HomeSections
          onNavigateRoute={navigateRoute}
          onOpenLightbox={openLightbox}
          onCopyPhone={copyPhoneNumber}
          openDropdownId={openDropdownId}
          onToggleDropdown={toggleDropdown}
          onCloseDropdowns={closeDropdowns}
        />
      </>
    );
  };

  return (
    <>
      <a className="skip-link" href="#app">
        Перейти до основного вмісту
      </a>

      <Header
        currentPath={routeState.path}
        mobileOpen={mobileOpen}
        onToggleMobile={() => setMobileOpen((prev) => !prev)}
        onCloseMobile={() => setMobileOpen(false)}
        onNavigateRoute={navigateRoute}
        onScrollToSection={scrollToSection}
        openDropdownId={openDropdownId}
        onToggleDropdown={toggleDropdown}
        onCloseDropdowns={closeDropdowns}
        onCopyPhone={copyPhoneNumber}
      />

      <main id="app" tabIndex={-1}>
        {renderMain()}
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <p className="footer-copy">© 2026 Наталя Кучеренко · Психотерапевтична практика</p>
          <a
            href="#/privacy"
            className="footer-link"
            onClick={(e) => {
              e.preventDefault();
              navigateRoute('/privacy');
            }}
          >
            Політика конфіденційності
          </a>
        </div>
      </footer>

      <Lightbox
        cert={lightboxCert}
        imageSrc={lightboxCert ? getCertificateImage(lightboxCert) : ''}
        onClose={closeLightbox}
      />

      {toastMessage && (
        <div className="toast" id="copy-toast" role="status" aria-live="polite">
          {toastMessage}
        </div>
      )}
    </>
  );
}
