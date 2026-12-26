import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { clearToken } from '../auth';

const link = ({ isActive }: { isActive: boolean }) =>
  `block px-4 py-3 text-sm rounded-lg ${
    isActive ? 'admin-nav-link--active' : 'text-forest-800 hover:bg-sand-100'
  }`;

function AdminNav({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <>
      <NavLink to="/admin/dashboard" end className={link} onClick={onNavigate}>
        Dashboard
      </NavLink>
      <NavLink to="/admin/bookings" className={link} onClick={onNavigate}>
        Bookings
      </NavLink>
      <NavLink to="/admin/home" className={link} onClick={onNavigate}>
        Home page
      </NavLink>
      <NavLink to="/admin/cottages" className={link} onClick={onNavigate}>
        Cottages
      </NavLink>
    </>
  );
}

export function AdminLayout() {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  function logout() {
    clearToken();
    navigate('/admin');
    setMenuOpen(false);
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-sand-100">
      <header className="md:hidden bg-white border-b border-sand-200 px-4 py-3 flex items-center justify-between gap-3">
        <Link to="/" className="font-display text-lg text-forest-900 truncate">
          Mashpi Admin
        </Link>
        <button
          type="button"
          className="p-2 text-forest-900"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Admin menu"
          aria-expanded={menuOpen}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {menuOpen ? (
              <path strokeLinecap="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeWidth={1.5} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </header>

      {menuOpen && (
        <div className="md:hidden bg-white border-b border-sand-200 px-4 py-4 flex flex-col gap-1">
          <AdminNav onNavigate={() => setMenuOpen(false)} />
          <button type="button" onClick={logout} className="text-sm text-forest-600 hover:text-forest-900 mt-2 text-left px-4 py-2">
            Sign out
          </button>
        </div>
      )}

      <aside className="hidden md:flex w-64 shrink-0 bg-white border-r border-sand-200 p-6 flex-col">
        <Link to="/" className="font-display text-xl text-forest-900 mb-8">
          Mashpi Admin
        </Link>
        <nav className="flex flex-col gap-1 flex-1">
          <AdminNav />
        </nav>
        <button type="button" onClick={logout} className="text-sm text-forest-600 hover:text-forest-900 mt-4 text-left">
          Sign out
        </button>
      </aside>

      <div className="flex-1 p-4 sm:p-8 md:p-12 overflow-x-auto min-w-0">
        <Outlet />
      </div>
    </div>
  );
}