import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Show, UserButton } from '@clerk/react';
import { FARM_LOCATION } from '../data/farmLocation';
import { CONTACT } from '../data/contact';
import { FOOTER_ADMISSION, FOOTER_SUPPORT_HOURS } from '../data/footer';
import { WhatsAppFab } from '../components/WhatsAppFab';
import {
  HOME_COTTAGES_SECTION_ID,
  HOME_STORY_SECTION_ID,
  scrollToHomeSection,
} from '../utils/homeSections';
import { isClerkEnabled } from '../config/clerk';
const clerkAuth = isClerkEnabled();

const homeNavLinkClass =
  'ui-nav transition text-forest-800/90 hover:text-forest-950';

const HEADER_SOLID_AFTER = 80;

export function SiteLayout() {
  const [open, setOpen] = useState(false);
  const [headerSolid, setHeaderSolid] = useState(() => window.location.pathname !== '/');
  const navigate = useNavigate();
  const location = useLocation();
  const isHome = location.pathname === '/';

  useEffect(() => {
    setOpen(false);
    setHeaderSolid(location.pathname !== '/' || window.scrollY > HEADER_SOLID_AFTER);

    if (location.pathname !== '/') return;

    const onScroll = () => {
      setHeaderSolid(window.scrollY > HEADER_SOLID_AFTER);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [location.pathname]);

  function goToHomeSection(sectionId: string) {
    setOpen(false);
    if (location.pathname === '/') {
      scrollToHomeSection(sectionId);
      return;
    }
    navigate('/', { state: { scrollTo: sectionId } });
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header
        className={`site-header transition-[background-color,box-shadow,border-color] duration-300 ease-out motion-reduce:transition-none ${
          headerSolid ? 'site-header--solid' : 'site-header--overlay'
        }`}
      >
        <div className="site-header__bar">
          <div className="site-header__side site-header__side--start">
            <button
              type="button"
              className="md:hidden shrink-0 p-2 -ml-2 text-forest-900"
              onClick={() => setOpen(!open)}
              aria-label="Menu"
              aria-expanded={open}
            >
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {open ? (
                  <path strokeLinecap="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeWidth={1.5} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
            {clerkAuth && (
              <Show when="signed-in">
                <UserButton
                  appearance={{
                    elements: {
                      avatarBox: 'w-9 h-9 ring-1 ring-sand-200/80',
                    },
                  }}
                />
              </Show>
            )}
          </div>

          <Link
            to="/"
            className="site-header__logo-link"
            aria-label="Mashpi Farms — home"
          >
            <img
              src="/mashpi-logo.png?v=3"
              alt="Mashpi Farms — Back to the roots"
              className="site-logo--header-center bg-transparent"
              decoding="async"
            />
          </Link>

          <div className="site-header__side site-header__side--end">
            <Link to="/reservations" className="site-header-book" onClick={() => setOpen(false)}>
              <span className="hidden min-[380px]:inline">Book now</span>
              <span className="min-[380px]:hidden text-xs">Book</span>
            </Link>
          </div>
        </div>
        {open && (
          <div className="md:hidden bg-white/98 backdrop-blur-sm px-6 py-6 flex flex-col gap-4 border-t border-sand-200/90">
            <button
              type="button"
              onClick={() => goToHomeSection(HOME_STORY_SECTION_ID)}
              className={homeNavLinkClass}
            >
              The Farm
            </button>
            <button
              type="button"
              onClick={() => goToHomeSection(HOME_COTTAGES_SECTION_ID)}
              className={homeNavLinkClass}
            >
              Cottages
            </button>
          </div>
        )}
      </header>

      <main className={isHome ? 'site-main site-main--hero-under-header' : 'site-main'}>
        <Outlet />
      </main>

      <WhatsAppFab />

      <footer className="site-footer">
        <div className="site-footer__inner section-pad !py-12 md:!py-16 max-w-7xl mx-auto">
          <div className="site-footer__grid">
            <div className="site-footer__col">
              <Link to="/" className="footer-logo-link inline-block" aria-label="Mashpi Farms — home">
                <img
                  src="/mashpi-logo.png?v=3"
                  alt="Mashpi Farms — Back to the roots"
                  className="footer-logo"
                  decoding="async"
                />
              </Link>
              <nav className="site-footer__policies" aria-label="Policies">
                <Link to="/cancellation-refund" className="site-footer__policy-link">
                  Cancellation &amp; Refund Policy
                </Link>
                <Link to="/privacy-policy" className="site-footer__policy-link">
                  Privacy Policy
                </Link>
              </nav>
              <div className="site-footer__admission">
                <h2 className="site-footer__admission-title">{FOOTER_ADMISSION.title}</h2>
                <p className="site-footer__admission-body">{FOOTER_ADMISSION.body}</p>
              </div>
            </div>

            <div className="site-footer__col site-footer__col--info">
              <p className="site-footer__info-line">For more information:</p>
              <p className="site-footer__info-line">
                Email:{' '}
                <a href={`mailto:${CONTACT.email}`} className="site-footer__info-link">
                  {CONTACT.email}
                </a>
              </p>
              <p className="site-footer__info-line">
                Call:{' '}
                <a href={`tel:${CONTACT.phoneE164}`} className="site-footer__info-link site-footer__info-link--underline">
                  {CONTACT.phoneDisplay}
                </a>
              </p>
              <p className="site-footer__info-line">Customer Support timings: {FOOTER_SUPPORT_HOURS}</p>
              <a href={`tel:${CONTACT.phoneE164}`} className="site-footer__pill-btn">
                Call us
              </a>
            </div>

            <div className="site-footer__col site-footer__col--address">
              <address className="site-footer__address not-italic">
                {FARM_LOCATION.name.toUpperCase()}
                <br />
                {FARM_LOCATION.plusCode}, {FARM_LOCATION.line1}
                <br />
                {FARM_LOCATION.line2}
              </address>
              <a
                href={FARM_LOCATION.directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="site-footer__pill-btn"
              >
                Get directions
              </a>
            </div>
          </div>
        </div>
        <p className="site-footer__copyright">
          © Mashpi Farms {new Date().getFullYear()}. All Rights Reserved.
        </p>
      </footer>
    </div>
  );
}