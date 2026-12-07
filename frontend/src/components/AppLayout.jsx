import {
  Boxes,
  ChartNoAxesColumnIncreasing,
  CalendarDays,
  ClipboardCheck,
  Gauge,
  LogOut,
  Menu,
  ShieldCheck,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const primaryLinks = [
  { to: '/', label: 'Overview', icon: Gauge, end: true },
  { to: '/equipment', label: 'Equipment', icon: Boxes },
  { to: '/reservations', label: 'Reservations', icon: CalendarDays },
  { to: '/checkouts', label: 'Checkouts', icon: ClipboardCheck },
];

const adminLinks = [
  { to: '/maintenance', label: 'Maintenance', icon: Wrench },
  { to: '/reports', label: 'Reports', icon: ChartNoAxesColumnIncreasing },
  { to: '/users', label: 'Users & roles', icon: Users },
];

function initials(name = '') {
  return name.split(' ').filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
}

export default function AppLayout() {
  const [open, setOpen] = useState(false);
  const { user, isAdmin, logout } = useAuth();
  const links = isAdmin ? [...primaryLinks, ...adminLinks] : primaryLinks;

  return (
    <div className="app-shell">
      <button className="mobile-menu" type="button" onClick={() => setOpen(true)} aria-label="Open navigation">
        <Menu size={22} />
      </button>
      {open && <button className="nav-scrim" type="button" aria-label="Close navigation" onClick={() => setOpen(false)} />}
      <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
        <div className="brand-row">
          <div className="brand-mark"><ShieldCheck size={22} /></div>
          <div>
            <div className="brand-name">EquipTrack</div>
            <div className="brand-subtitle">Asset operations</div>
          </div>
          <button className="sidebar-close" type="button" onClick={() => setOpen(false)} aria-label="Close navigation">
            <X size={20} />
          </button>
        </div>

        <nav className="nav-list" aria-label="Main navigation">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} onClick={() => setOpen(false)}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Icon size={19} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-profile">
          <div className="avatar">{initials(user.fullName)}</div>
          <div className="profile-copy">
            <strong>{user.fullName}</strong>
            <span>{isAdmin ? 'Administrator' : 'Standard user'}</span>
          </div>
          <button className="icon-button on-dark" type="button" onClick={logout} aria-label="Sign out">
            <LogOut size={18} />
          </button>
        </div>
      </aside>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
