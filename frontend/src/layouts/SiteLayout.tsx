import { Outlet, Link, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Show, UserButton } from '@clerk/react';
import { FARM_LOCATION } from '../data/farmLocation';
import { CONTACT } from '../data/contact';
import { FOOTER_ADMISSION, FOOTER_SUPPORT_HOURS } from '../data/footer';
import { WhatsAppFab } from '../components/WhatsAppFab';
import { FooterRootsFlourish } from '../components/FooterRootsFlourish';
import { isClerkEnabled } from '../config/clerk';
import { useLegacyGuestSignedIn } from '../hooks/useGuestSignedIn';
import { mediaUrl } from '../lib/mediaUrl';
import { absoluteSiteUrl } from '../config/siteUrl';
import { SiteAnnouncementBar } from '../components/SiteAnnouncementBar';
import { SiteHeaderNav } from '../components/SiteHeaderNav';
import {
  SiteHeaderMobileMenuButton,
  SiteHeaderMobileMenuPanel,
} from '../components/SiteHeaderMobileMenu';
import { SITE_ANNOUNCEMENT } from '../data/siteAnnouncement';

const clerkAuth = isClerkEnabled();

const CANONICAL_LINK_ID = 'mashpi-canonical-link';

const HEADER_SOLID_AFTER = 80;

export function SiteLayout() {
  const legacySignedIn = useLegacyGuestSignedIn();
  const [headerSolid, setHeaderSolid] = useState(() => window.location.pathname !== '/');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const isHome = location.pathname === '/';
  const isRequestToBook = /\/book\/?$/.test(location.pathname);

  useEffect(() => {
    const href = absoluteSiteUrl(`${location.pathname}${location.search}`);
    let link = document.getElementById(CANONICAL_LINK_ID) as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement('link');
      link.id = CANONICAL_LINK_ID;
      link.rel = 'canonical';
      document.head.appendChild(link);
    }
    link.href = href;
  }, [location.pathname, location.search]);

  useEffect(() => {
    setHeaderSolid(location.pathname !== '/' || window.scrollY > HEADER_SOLID_AFTER);

    if (location.pathname !== '/') return;

    const onScroll = () => {
      setHeaderSolid(window.scrollY > HEADER_SOLID_AFTER);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex flex-col">
      <header
        className={`site-header transition-[background-color,box-shadow,border-color] duration-300 ease-out motion-reduce:transition-none ${
          headerSolid ? 'site-header--solid' : 'site-header--overlay'
        }${SITE_ANNOUNCEMENT.enabled ? ' site-header--with-announcement' : ''}`}
      >
        <SiteAnnouncementBar />
        <div className="site-header__bar">
          <div className="site-header__menu-toggle z-20 flex shrink-0 items-center self-stretch pl-4 sm:pl-6 lg:hidden">
            <SiteHeaderMobileMenuButton open={mobileMenuOpen} onOpenChange={setMobileMenuOpen} />
          </div>

          <div className="site-header__side site-header__side--start hidden md:flex">
            {clerkAuth && (
              <Show when="signed-in">
                <div className="flex items-center gap-3">
                  <Link to="/account" className="text-sm text-forest-800 hover:text-forest-950 underline-offset-2 hover:underline">
                    My stays
                  </Link>
                  <UserButton
                    appearance={{
                      elements: {
                        avatarBox: 'w-9 h-9 ring-1 ring-sand-200/80',
                      },
                    }}
                  />
                </div>
              </Show>
            )}
            {!clerkAuth && legacySignedIn && (
              <Link to="/account" className="text-sm text-forest-800 hover:text-forest-950 underline-offset-2 hover:underline">
                My stays
              </Link>
            )}
          </div>

          <SiteHeaderNav
            logo={
              <Link
                to="/"
                className="site-header__logo-link"
                aria-label="Mashpi Farms — home"
              >
                <img
                  src={mediaUrl('/mashpi-logo.png?v=3')}
                  alt="Mashpi Farms — Back to the roots"
                  className="site-logo--header-center bg-transparent"
                  decoding="async"
                />
              </Link>
            }
          />

          <div className="site-header__side site-header__side--end">
            <span className="w-11 shrink-0 lg:hidden" aria-hidden />
            <Link to="/reservations" className="site-header-book hidden lg:inline-flex">
              Book now
            </Link>
          </div>
        </div>

        <SiteHeaderMobileMenuPanel open={mobileMenuOpen} onOpenChange={setMobileMenuOpen} />
      </header>

      <main
        className={[
          'site-main',
          isHome ? 'site-main--hero-under-header' : '',
          isRequestToBook ? 'site-main--request-to-book' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <Outlet />
      </main>

      <WhatsAppFab />

      <footer className="site-footer">
        <div className="site-footer__inner section-pad !py-12 md:!py-16 max-w-7xl mx-auto">
          <div className="site-footer__grid">
            <div className="site-footer__col site-footer__col--lead">
              <p className="site-footer__col-heading">Policies</p>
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
              <p className="site-footer__col-heading">Get in touch</p>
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
              <p className="site-footer__col-heading">Visit</p>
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

          <div className="site-footer__meta">
            <p className="site-footer__copyright">
              © Mashpi Farms {new Date().getFullYear()}. All Rights Reserved.
            </p>
            <nav className="site-footer__meta-links" aria-label="Footer policies">
              <Link to="/cancellation-refund" className="site-footer__meta-link">
                Cancellation &amp; Refund Policy
              </Link>
              <span className="site-footer__meta-sep" aria-hidden>
                |
              </span>
              <Link to="/privacy-policy" className="site-footer__meta-link">
                Privacy Policy
              </Link>
            </nav>
          </div>
        </div>

        <div className="site-footer__roots" aria-hidden>
          <FooterRootsFlourish />
          <p className="site-footer__roots-text">
            <span className="site-footer__roots-word">Back</span>
            <span className="site-footer__roots-script">to the</span>
            <span className="site-footer__roots-word">
              roots<span className="site-footer__roots-dot">.</span>
            </span>
          </p>
          <FooterRootsFlourish />
        </div>
      </footer>
    </div>
  );
}