import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import logo from '../assets/logo.jpeg';

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setMenuOpen(false); }, [location]);

  const handleLogout = () => { logout(); navigate('/'); };
  const isActive = (path) => location.pathname === path;

  // Hide navbar on landing page
  if (location.pathname === '/') return null;

  const getDashboardLink = () => {
    if (user?.role === 'admin') return '/admin';
    if (user?.role === 'organizer') return '/organizer';
    return '/dashboard';
  };

  const ROLE_COLORS = { admin: 'var(--danger)', organizer: '#3b82f6', student: 'var(--gold)' };
  const roleColor = ROLE_COLORS[user?.role] || 'var(--gold)';

  const navItems = [
    { to: '/home', label: 'Home' },
    { to: '/events', label: 'Events' },
    { to: '/calendar', label: 'Calendar' },
    { to: '/announcements', label: 'Announcements' },
    { to: '/gallery', label: 'Gallery' },
    { to: '/about', label: 'About' },
    { to: '/contact', label: 'Contact' },
  ];

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 999,
      background: scrolled ? 'rgba(10,15,46,0.97)' : 'var(--navy)',
      backdropFilter: scrolled ? 'blur(12px)' : 'none',
      boxShadow: scrolled ? '0 2px 20px rgba(0,0,0,0.3)' : 'none',
      transition: 'all 0.3s ease',
    }}>
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '68px' }}>
        {/* Logo */}
        <Link to={user ? getDashboardLink() : '/'} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <img src={logo} alt="CampusFest logo" style={{ width: 38, height: 38, borderRadius: '10px', objectFit: 'cover' }} />
          <div>
            <div style={{ fontFamily: 'Playfair Display, serif', fontWeight: 800, fontSize: '1.05rem', color: 'white', lineHeight: 1.1 }}>
              Campus<span style={{ color: 'var(--gold)' }}>Fest</span>
            </div>
            <div style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.4)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>RGUKT RKV</div>
          </div>
        </Link>

        {/* Desktop Links */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.15rem' }} className="nav-links">
          {navItems.map(({ to, label }) => (
            <Link key={to} to={to} style={{
              color: isActive(to) ? 'var(--gold)' : 'rgba(255,255,255,0.7)',
              fontWeight: isActive(to) ? 600 : 400,
              padding: '0.4rem 0.75rem', borderRadius: '6px', fontSize: '0.88rem',
              transition: 'color 0.2s',
              borderBottom: isActive(to) ? '2px solid var(--gold)' : '2px solid transparent',
            }}
              onMouseEnter={e => e.target.style.color = 'white'}
              onMouseLeave={e => e.target.style.color = isActive(to) ? 'var(--gold)' : 'rgba(255,255,255,0.7)'}
            >{label}</Link>
          ))}
        </div>

        {/* Auth Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {user ? (
            <>
              <Link to={getDashboardLink()} style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                <div style={{
                  width: 34, height: 34, borderRadius: '50%',
                  background: `linear-gradient(135deg, ${roleColor}, ${roleColor}99)`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 800, color: 'white', fontSize: '0.85rem', flexShrink: 0
                }}>{user.name?.[0]?.toUpperCase()}</div>
                <div style={{ lineHeight: 1.2 }}>
                  <div style={{ color: 'rgba(255,255,255,0.85)', fontSize: '0.82rem', maxWidth: '80px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.name?.split(' ')[0]}</div>
                  <div style={{ fontSize: '0.62rem', color: roleColor, textTransform: 'capitalize', fontWeight: 600 }}>{user.role}</div>
                </div>
              </Link>
              <button onClick={handleLogout} className="btn btn-outline btn-sm">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline btn-sm">Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Sign Up</Link>
            </>
          )}
          <button onClick={() => setMenuOpen(!menuOpen)}
            style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', fontSize: '1.4rem', display: 'none' }}
            className="hamburger">☰</button>
        </div>
      </div>

      {menuOpen && (
        <div style={{ background: 'var(--navy-mid)', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {navItems.map(({ to, label }) => (
            <Link key={to} to={to} style={{ color: 'rgba(255,255,255,0.8)', padding: '0.6rem 0.5rem', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
              {label}
            </Link>
          ))}
        </div>
      )}

      <style>{`@media (max-width: 900px) { .nav-links { display: none !important; } .hamburger { display: block !important; } }`}</style>
    </nav>
  );
};

export default Navbar;

