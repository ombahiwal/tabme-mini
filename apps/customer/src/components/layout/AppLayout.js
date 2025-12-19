import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';

const NAV_LINKS = [
  { label: 'Welcome', to: '/', matcher: (path) => path === '/' || path === '/welcome' },
  { label: 'Home', to: '/home', matcher: (path) => path.startsWith('/home') },
  { label: 'Menu', to: '/menu', matcher: (path) => path.startsWith('/menu') },
  { label: 'Cart', to: '/cart', matcher: (path) => path.startsWith('/cart') },
  { label: 'Orders', to: '/order', matcher: (path) => path.startsWith('/order') },
  { label: 'Map', to: '/map', matcher: (path) => path.startsWith('/map') },
];

const AppLayout = ({ children }) => {
  const location = useLocation();
  const restaurant = useSelector((state) => state.restaurant || {});

  const venueName = restaurant.rname || 'Tabme Demo Bistro';
  const venueLocation = restaurant.location || restaurant.address || 'Curated anywhere your guests are';
  const alias = restaurant.alias || 'demo-bistro';
  const isOpen = restaurant.open !== false;

  return (
    <div className="app-shell">
      <section className="app-shell__top-surface">
        <div>
          <p className="app-shell__eyebrow">Contactless hospitality, re-imagined</p>
          <h1 className="app-shell__title">{venueName}</h1>
          <p className="app-shell__meta">{venueLocation}</p>
        </div>
        <div className="app-shell__status">
          <span className={`status-pill ${isOpen ? 'status-pill--open' : 'status-pill--closed'}`}>
            {isOpen ? 'Open for orders' : 'Temporarily closed'}
          </span>
          <span className="app-shell__alias">Alias · {alias}</span>
        </div>
      </section>

      <nav className="app-shell__nav" aria-label="Primary">
        {NAV_LINKS.map((link) => {
          const active = link.matcher(location.pathname);
          return (
            <Link key={link.to} to={link.to} className={`app-shell__nav-link ${active ? 'is-active' : ''}`}>
              {link.label}
            </Link>
          );
        })}
      </nav>

      <main className="app-shell__main">
        <div className="app-shell__card">{children}</div>
      </main>

      <footer className="app-shell__footer">
        <p>tabme · Modern ordering for on-premise, pickup &amp; delivery</p>
        <p className="app-shell__footer-meta">Built with the refreshed 2025 UI playbook.</p>
      </footer>
    </div>
  );
};

export default AppLayout;
