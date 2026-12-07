import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';
import { clearGuestSession, getGuestUser, type GuestUser } from '../guestAuth';
import { FARM_LOCATION } from '../data/farmLocation';
import { CONTACT, whatsappHref } from '../data/contact';
import { WhatsAppFab } from '../components/WhatsAppFab';
import { WhatsAppIcon } from '../components/WhatsAppIcon';
import {
  HOME_COTTAGES_SECTION_ID,
  HOME_STORY_SECTION_ID,
  scrollToHomeSection,
} from '../utils/homeSections';
import { isClerkEnabled } from '../config/clerk';
import { ClerkAuthControls } from '../components/ClerkAuthControls';

const clerkAuth = isClerkEnabled();

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `ui-nav transition ${isActive ? 'text-gold-500' : 'text-forest-800/90 hover:text-forest-950'}`;

const homeNavLinkClass =
  'ui-nav transition text-forest-800/90 hover:text-forest-950';

const HEADER_SCROLL_HIDE_AFTER = 96;

export function SiteLayout() {
  const [open, setOpen] = useState(false);
  const [guest, setGuest] = useState<GuestUser | null>(() => getGuestUser());
  const [headerHidden, setHeaderHidden] = useState(false);
  const lastScrollY = useRef(0);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setGuest(getGuestUser());
  }, [location.pathname]);

  useEffect(() => {
    lastScrollY.current = window.scrollY;
    setHeaderHidden(false);
    setOpen(false);

    const onScroll = () => {
      const y = window.scrollY;
      const delta = y - lastScrollY.current;

      if (y <= HEADER_SCROLL_HIDE_AFTER) {
        setHeaderHidden(false);
      } else if (delta > 6) {
        setHeaderHidden(true);
        setOpen(false);
      } else if (delta < -6) {
        setHeaderHidden(false);
      }

      lastScrollY.current = y;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [location.pathname]);

  function logout() {
    clearGuestSession();
    setGuest(null);
    setOpen(false);
    navigate('/');
  }

  function goToHomeSection(sectionId: string) {
    setOpen(false);
    if (location.pathname === '/') {
      scrollToHomeSection(sectionId);
      return;
    }
    navigate('/', { state: { scrollTo: sectionId } });
  }

  const authLinks = clerkAuth ? (
    <ClerkAuthControls />
  ) : guest ? (
    <>
      <span className="text-sm text-forest-700 hidden lg:inline">
        Hi, <span className="text-forest-950">{guest.name.split(' ')[0]}</span>
      </span>
      <button
        type="button"
        onClick={logout}
        className="text-sm tracking-widest uppercase text-forest-800 hover:text-forest-950"
      >
        Log out
      </button>
    </>
  ) : (
    <>
      <Link
        to="/login"
        className="text-sm tracking-widest uppercase text-forest-800 hover:text-forest-950"
      >
        Log in
      </Link>
      <Link to="/sign-up" className="btn-outline !py-2 !px-5 text-xs">
        Sign up
      </Link>
    </>
  );

  return (
    <div className="min-h-screen flex flex-col">
      <header
        className={`fixed top-0 inset-x-0 z-50 bg-white border-b border-sand-200/90 shadow-sm transition-transform duration-300 ease-out motion-reduce:transition-none ${
          headerHidden ? '-translate-y-full pointer-events-none' : 'translate-y-0'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 flex items-center justify-between gap-3 min-h-[9.5rem] sm:min-h-[12rem] md:min-h-0 md:h-52 py-3 sm:py-4 md:py-0">
          <Link
            to="/"
            className="flex items-center shrink min-w-0 bg-transparent"
            aria-label="Mashpi Farms — home"
          >
            <img
              src="/mashpi-logo.png?v=3"
              alt="Mashpi Farms — Back to the roots"
              className="site-logo bg-transparent"
              decoding="async"
            />
          </Link>
          <nav className="hidden md:flex items-center gap-6 lg:gap-8">
            <button type="button" className={homeNavLinkClass} onClick={() => goToHomeSection(HOME_STORY_SECTION_ID)}>
              The Farm
            </button>
            <button
              type="button"
              className={homeNavLinkClass}
              onClick={() => goToHomeSection(HOME_COTTAGES_SECTION_ID)}
            >
              Cottages
            </button>
            {authLinks}
          </nav>
          <button
            type="button"
            className="md:hidden shrink-0 p-2 -mr-2 text-forest-900"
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
        </div>
        {open && (
          <div className="md:hidden bg-white px-6 py-6 flex flex-col gap-4 border-t border-sand-200">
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
            {clerkAuth ? (
              <ClerkAuthControls
                onNavigate={() => setOpen(false)}
                signUpClassName="btn-outline text-center"
              />
            ) : guest ? (
              <>
                <p className="text-sm text-forest-700">Signed in as {guest.name}</p>
                <button type="button" onClick={logout} className={navLinkClass({ isActive: false })}>
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setOpen(false)} className={navLinkClass({ isActive: false })}>
                  Log in
                </Link>
                <Link to="/sign-up" onClick={() => setOpen(false)} className="btn-outline text-center">
                  Sign up
                </Link>
              </>
            )}
          </div>
        )}
      </header>

      <main className="site-main">
        <Outlet />
      </main>

      <WhatsAppFab />

      <footer className="site-footer section-pad !py-14 md:!py-20">
        <div className="max-w-7xl mx-auto grid gap-12 md:gap-16 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="footer-brand">Mashpi Farms</p>
            <p className="footer-copy mt-6">
              Nature-first luxury on Bangalore&apos;s green corridor. Three cottages. One living estate.
            </p>
          </div>
          <div className="md:col-span-3">
            <p className="footer-section-label">Quick links</p>
            <div className="flex flex-col gap-4">
              <Link to="/farm" className="footer-link">
                Farm &amp; experiences
              </Link>
              <Link to="/cottages" className="footer-link">
                Cottages
              </Link>
            </div>
          </div>
          <div className="md:col-span-4">
            <p className="footer-section-label">Contact</p>
            <div className="flex flex-col gap-4">
              <a href={`mailto:${CONTACT.email}`} className="footer-link break-all">
                {CONTACT.email}
              </a>
              <a href={`tel:${CONTACT.phoneE164}`} className="footer-link">
                {CONTACT.phoneDisplay}
              </a>
              <a
                href={whatsappHref()}
                target="_blank"
                rel="noopener noreferrer"
                className="footer-link inline-flex items-center gap-2"
              >
                <WhatsAppIcon className="w-4 h-4 opacity-80" />
                Message on WhatsApp
              </a>
            </div>
            <address className="footer-copy mt-6 not-italic">
              {FARM_LOCATION.name}
              <br />
              {FARM_LOCATION.plusCode}, {FARM_LOCATION.line1}
              <br />
              {FARM_LOCATION.line2}
            </address>
            <a
              href={FARM_LOCATION.directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="footer-link inline-block mt-4 text-sm md:text-base uppercase tracking-[0.22em]"
            >
              Get directions
            </a>
          </div>
        </div>
        <p className="footer-meta max-w-7xl mx-auto mt-14 pt-8">
          © {new Date().getFullYear()} Mashpi Farms. Crafted for regenerative hospitality.
        </p>
      </footer>
    </div>
  );
}