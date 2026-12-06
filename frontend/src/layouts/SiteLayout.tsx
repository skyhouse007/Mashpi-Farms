import { Outlet, Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { clearGuestSession, getGuestUser, type GuestUser } from '../guestAuth';
import { FARM_LOCATION } from '../data/farmLocation';
import { CONTACT, whatsappHref } from '../data/contact';
import { WhatsAppFab } from '../components/WhatsAppFab';
import { WhatsAppIcon } from '../components/WhatsAppIcon';

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `text-sm tracking-widest uppercase transition ${
    isActive ? 'text-gold-500' : 'text-forest-800/90 hover:text-forest-950'
  }`;

export function SiteLayout() {
  const [open, setOpen] = useState(false);
  const [guest, setGuest] = useState<GuestUser | null>(() => getGuestUser());
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setGuest(getGuestUser());
  }, [location.pathname]);

  function logout() {
    clearGuestSession();
    setGuest(null);
    setOpen(false);
    navigate('/');
  }

  const authLinks = guest ? (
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
      <header className="fixed top-0 inset-x-0 z-50 bg-white border-b border-sand-200/90 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 flex items-center justify-between gap-3 min-h-[9.5rem] sm:min-h-[12rem] md:min-h-0 md:h-52 py-3 sm:py-4 md:py-0">
          <Link to="/" className="flex items-center shrink min-w-0 bg-transparent" aria-label="Mashpi Farms — home">
            <img
              src="/mashpi-logo.png?v=3"
              alt="Mashpi Farms — Back to the roots"
              className="site-logo bg-transparent"
              decoding="async"
            />
          </Link>
          <nav className="hidden md:flex items-center gap-6 lg:gap-8">
            <NavLink to="/farm" className={navLinkClass}>
              The Farm
            </NavLink>
            <NavLink to="/cottages" className={navLinkClass}>
              Cottages
            </NavLink>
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
            <NavLink to="/farm" onClick={() => setOpen(false)} className={navLinkClass}>
              The Farm
            </NavLink>
            <NavLink to="/cottages" onClick={() => setOpen(false)} className={navLinkClass}>
              Cottages
            </NavLink>
            {guest ? (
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

      <footer className="bg-white text-forest-900 section-pad !py-12 md:!py-16 border-t border-sand-200">
        <div className="max-w-7xl mx-auto grid gap-10 sm:gap-12 md:grid-cols-3">
          <div>
            <Link to="/" className="inline-block mb-5" aria-label="Mashpi Farms — home">
              <img
                src="/mashpi-logo.png?v=3"
                alt="Mashpi Farms — Back to the roots"
                className="h-32 md:h-40 w-auto max-w-[min(360px,70vw)] object-contain object-left"
                decoding="async"
              />
            </Link>
            <p className="text-sm leading-relaxed max-w-xs text-forest-600">
              Nature-first luxury on Bangalore&apos;s green corridor. Three cottages. One living estate.
            </p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-widest text-forest-600 mb-4">Explore</p>
            <div className="flex flex-col gap-2 text-sm text-forest-700">
              <Link to="/farm" className="hover:text-forest-950 underline-offset-4 hover:underline">
                Farm &amp; experiences
              </Link>
              <Link to="/cottages" className="hover:text-forest-950 underline-offset-4 hover:underline">
                Cottages
              </Link>
            </div>
          </div>
          <div>
            <p className="text-xs uppercase tracking-widest text-forest-600 mb-4">Contact</p>
            <p className="text-sm text-forest-700">
              <a href={`mailto:${CONTACT.email}`} className="hover:text-forest-950 break-all">
                {CONTACT.email}
              </a>
            </p>
            <p className="text-sm mt-1 text-forest-700">
              <a href={`tel:${CONTACT.phoneE164}`} className="hover:text-forest-950">
                {CONTACT.phoneDisplay}
              </a>
            </p>
            <a
              href={whatsappHref()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 mt-3 text-sm text-forest-700 hover:text-[#128C7E] transition"
            >
              <WhatsAppIcon className="w-5 h-5" />
              Message on WhatsApp
            </a>
            <address className="text-sm mt-4 text-forest-600 not-italic leading-relaxed">
              {FARM_LOCATION.name}
              <br />
              {FARM_LOCATION.plusCode}, {FARM_LOCATION.line1}
              <br />
              {FARM_LOCATION.line2}
            </address>
            <a
              href={FARM_LOCATION.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block mt-3 text-xs uppercase tracking-widest text-forest-800 hover:underline"
            >
              Open in Google Maps
            </a>
          </div>
        </div>
        <p className="max-w-7xl mx-auto mt-12 pt-8 border-t border-sand-200 text-xs text-forest-500">
          © {new Date().getFullYear()} Mashpi Farms. Crafted for regenerative hospitality.
        </p>
      </footer>
    </div>
  );
}