import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { clearToken } from '../auth';

const link = ({ isActive }: { isActive: boolean }) =>
  `block px-4 py-3 text-sm rounded-lg ${
    isActive ? 'bg-forest-800 text-sand-50' : 'text-forest-800 hover:bg-sand-100'
  }`;

export function AdminLayout() {
  const navigate = useNavigate();

  function logout() {
    clearToken();
    navigate('/admin');
  }

  return (
    <div className="min-h-screen flex bg-sand-100">
      <aside className="w-64 bg-white border-r border-sand-200 p-6 flex flex-col">
        <Link to="/" className="font-display text-xl text-forest-900 mb-8">
          Mashpi Admin
        </Link>
        <nav className="flex flex-col gap-1 flex-1">
          <NavLink to="/admin/dashboard" end className={link}>
            Dashboard
          </NavLink>
          <NavLink to="/admin/bookings" className={link}>
            Bookings
          </NavLink>
          <NavLink to="/admin/cottages" className={link}>
            Cottages
          </NavLink>
        </nav>
        <button type="button" onClick={logout} className="text-sm text-forest-600 hover:text-forest-900 mt-4 text-left">
          Sign out
        </button>
      </aside>
      <div className="flex-1 p-8 md:p-12 overflow-auto">
        <Outlet />
      </div>
    </div>
  );
}