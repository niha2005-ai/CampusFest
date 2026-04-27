import React from 'react';
import { Link } from 'react-router-dom';
import logo from '../assets/logo.jpeg';

const Footer = () => (
  <footer style={{ background: 'var(--navy)', color: 'rgba(255,255,255,0.7)', paddingTop: '3rem' }}>
    <div className="container">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '2.5rem', paddingBottom: '2.5rem', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1rem' }}>
            <img src={logo} alt="CampusFest logo" style={{ width: 38, height: 38, borderRadius: '10px', objectFit: 'cover' }} />
            <span style={{ fontFamily: 'Playfair Display, serif', fontWeight: 800, fontSize: '1.1rem', color: 'white' }}>Campus<span style={{ color: 'var(--gold)' }}>Fest</span></span>
          </div>
          <p style={{ fontSize: '0.88rem', lineHeight: 1.7 }}>Your one-stop platform for discovering, registering, and managing college events seamlessly.</p>
          <div style={{ display: 'flex', gap: '0.6rem', marginTop: '1rem' }}>
            {['📘', '🐦', '📸', '▶️'].map((icon, i) => (
              <div key={i} style={{ width: 36, height: 36, borderRadius: '8px', background: 'rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: '0.2s', fontSize: '0.9rem' }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(240,180,41,0.2)'}
                onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
              >{icon}</div>
            ))}
          </div>
        </div>

        <div>
          <h4 style={{ color: 'var(--gold)', fontFamily: 'DM Sans, sans-serif', fontWeight: 700, fontSize: '0.85rem', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '1rem' }}>Quick Links</h4>
          {[['/', 'Home'], ['/events', 'Events'], ['/calendar', 'Calendar'], ['/announcements', 'Announcements'], ['/gallery', 'Gallery']].map(([to, label]) => (
            <Link key={to} to={to} style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', transition: '0.2s' }}
              onMouseEnter={e => e.target.style.color = 'var(--gold)'}
              onMouseLeave={e => e.target.style.color = 'rgba(255,255,255,0.7)'}
            >{label}</Link>
          ))}
        </div>

        <div>
          <h4 style={{ color: 'var(--gold)', fontFamily: 'DM Sans, sans-serif', fontWeight: 700, fontSize: '0.85rem', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '1rem' }}>Student</h4>
          {[['/register', 'Create Account'], ['/login', 'Student Login'], ['/dashboard', 'My Dashboard'], ['/events', 'Browse Events']].map(([to, label]) => (
            <Link key={to} to={to} style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', transition: '0.2s' }}
              onMouseEnter={e => e.target.style.color = 'var(--gold)'}
              onMouseLeave={e => e.target.style.color = 'rgba(255,255,255,0.7)'}
            >{label}</Link>
          ))}
        </div>

        <div>
          <h4 style={{ color: 'var(--gold)', fontFamily: 'DM Sans, sans-serif', fontWeight: 700, fontSize: '0.85rem', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '1rem' }}>Contact</h4>
          {[
            ['📍', 'RGUKT RKValley,Idupulapaya,Vempally,Kadapa'],
            ['📧', 'events@rguktrkv.ac.in'],
            ['📞', '+91 98765 43210'],
            ['⏰', 'Mon-Fri: 9:00 AM – 5:00 PM'],
          ].map(([icon, text]) => (
            <div key={text} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.6rem', fontSize: '0.88rem', alignItems: 'flex-start' }}>
              <span>{icon}</span><span>{text}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={{ padding: '1.2rem 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
        <p style={{ fontSize: '0.82rem' }}>© {new Date().getFullYear()} CampusFest. All rights reserved.</p>
        <p style={{ fontSize: '0.82rem' }}>Built with ❤️ for students</p>
      </div>
    </div>
  </footer>
);

export default Footer;
