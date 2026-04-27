import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import logo from '../assets/logo.jpeg';

const SLIDES = [
  {
    bg: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1400&q=80',
    tag: 'Annual Flagship Event',
    title: 'TechFest 2025',
    sub: 'Hackathons • Workshops • Competitions',
  },
  {
    bg: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=1400&q=80',
    tag: 'Cultural Extravaganza',
    title: 'Cultural Night',
    sub: 'Dance • Music • Drama • Fashion Show',
  },
  {
    bg: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=1400&q=80',
    tag: 'Inter-College Tournament',
    title: 'Sports Meet 2025',
    sub: 'Cricket • Basketball • Athletics & more',
  },
  {
    bg: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=1400&q=80',
    tag: 'Knowledge Series',
    title: 'Seminar Week',
    sub: 'Industry Experts • Guest Lectures • Panels',
  },
];

const LandingPage = () => {
  const [slide, setSlide] = useState(0);
  const [animating, setAnimating] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      if (user.role === 'admin') navigate('/admin');
      else if (user.role === 'organizer') navigate('/organizer');
      else navigate('/home');
    }
  }, [user]);

  useEffect(() => {
    const t = setInterval(() => {
      setAnimating(true);
      setTimeout(() => {
        setSlide(s => (s + 1) % SLIDES.length);
        setAnimating(false);
      }, 400);
    }, 5000);
    return () => clearInterval(t);
  }, []);

  const goTo = (i) => { setSlide(i); };
  const current = SLIDES[slide];

  return (
    <div style={{ minHeight: '100vh', position: 'relative', overflow: 'hidden' }}>
      {/* ── Background image carousel ── */}
      <div style={{
        position: 'fixed', inset: 0, zIndex: 0,
        backgroundImage: `url(${current.bg})`,
        backgroundSize: 'cover', backgroundPosition: 'center',
        transition: 'opacity 0.6s ease',
        opacity: animating ? 0 : 1,
      }} />
      {/* Dark overlay */}
      <div style={{ position: 'fixed', inset: 0, zIndex: 1, background: 'linear-gradient(135deg, rgba(10,15,46,0.88) 0%, rgba(10,15,46,0.72) 50%, rgba(10,15,46,0.82) 100%)' }} />

      {/* ── Content ── */}
      <div style={{ position: 'relative', zIndex: 2, minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem', textAlign: 'center' }}>

        {/* Institution badge */}
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem', background: 'rgba(240,180,41,0.12)', border: '1px solid rgba(240,180,41,0.35)', borderRadius: '50px', padding: '0.45rem 1.2rem', marginBottom: '2rem', animation: 'fadeInUp 0.6s ease' }}>
          <span style={{ fontSize: '1.1rem' }}>🏛️</span>
          <span style={{ color: 'var(--gold)', fontWeight: 700, fontSize: '0.88rem', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            RGUKT RKV Presents
          </span>
        </div>

        {/* Logo + Title */}
        <div style={{ animation: 'fadeInUp 0.7s ease 0.1s both' }}>
          <img src={logo} alt="CampusFest logo" style={{ display: 'block', margin: '0 auto 0.5rem', width: '4rem', height: '4rem', borderRadius: '1rem', objectFit: 'cover' }} />
          <h1 style={{
            fontFamily: 'Playfair Display, serif', fontWeight: 900,
            fontSize: 'clamp(3rem, 8vw, 6rem)', lineHeight: 1,
            color: 'white', marginBottom: '0.3rem', letterSpacing: '-0.02em'
          }}>
            Campus<span style={{ color: 'var(--gold)' }}>Fest</span>
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.88rem', letterSpacing: '0.25em', textTransform: 'uppercase', marginBottom: '1.5rem' }}>
            College Event Management Portal
          </p>
        </div>

        {/* Current slide info */}
        <div style={{ animation: `fadeInUp 0.6s ease ${0.05 + slide * 0.01}s both`, marginBottom: '3rem', minHeight: '80px' }} key={slide}>
          <span style={{ display: 'inline-block', background: 'rgba(240,180,41,0.2)', color: 'var(--gold)', border: '1px solid rgba(240,180,41,0.3)', padding: '0.3rem 0.9rem', borderRadius: '50px', fontSize: '0.78rem', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '0.6rem' }}>
            {current.tag}
          </span>
          <div style={{ fontSize: 'clamp(1.2rem, 2.5vw, 1.6rem)', fontFamily: 'Playfair Display, serif', fontWeight: 700, color: 'white', marginBottom: '0.3rem' }}>{current.title}</div>
          <div style={{ color: 'rgba(255,255,255,0.55)', fontSize: '0.92rem' }}>{current.sub}</div>
        </div>

        {/* ── CTA BUTTONS ── */}
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center', animation: 'fadeInUp 0.8s ease 0.3s both', marginBottom: '1.5rem' }}>
          <Link to="/login" style={{
            display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
            background: 'linear-gradient(135deg, var(--gold), var(--gold-dark))',
            color: 'var(--navy)', padding: '0.85rem 2.2rem', borderRadius: '10px',
            fontWeight: 800, fontSize: '1rem', textDecoration: 'none',
            boxShadow: '0 6px 28px rgba(240,180,41,0.35)',
            transition: 'transform 0.2s, box-shadow 0.2s',
          }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 10px 36px rgba(240,180,41,0.45)'; }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 6px 28px rgba(240,180,41,0.35)'; }}
          >
            🔑 Login
          </Link>
          <Link to="/register" style={{
            display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
            background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)',
            color: 'white', padding: '0.85rem 2.2rem', borderRadius: '10px',
            fontWeight: 700, fontSize: '1rem', textDecoration: 'none',
            border: '1.5px solid rgba(255,255,255,0.25)',
            transition: 'all 0.2s',
          }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.18)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; e.currentTarget.style.transform = 'translateY(0)'; }}
          >
            ✍️ Sign Up
          </Link>
          <Link to="/home" style={{
            display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
            background: 'transparent', color: 'rgba(255,255,255,0.65)',
            padding: '0.85rem 2rem', borderRadius: '10px',
            fontWeight: 600, fontSize: '0.95rem', textDecoration: 'none',
            border: '1.5px solid rgba(255,255,255,0.15)',
            transition: 'all 0.2s',
          }}
            onMouseEnter={e => { e.currentTarget.style.color = 'white'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.35)'; }}
            onMouseLeave={e => { e.currentTarget.style.color = 'rgba(255,255,255,0.65)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)'; }}
          >
            🎉 Browse Events
          </Link>
        </div>

        {/* Role hint */}
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center', animation: 'fadeInUp 0.8s ease 0.45s both' }}>
          {[['🎓', 'Student', 'Register for events & track activity'],
            ['📋', 'Organizer', 'Create & manage your events'],
          ].map(([icon, role, desc]) => (
            <div key={role} style={{
              background: 'rgba(255,255,255,0.06)', backdropFilter: 'blur(8px)',
              border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px',
              padding: '0.7rem 1rem', textAlign: 'left', minWidth: '170px',
            }}>
              <div style={{ color: 'var(--gold)', fontWeight: 700, fontSize: '0.88rem', marginBottom: '0.2rem' }}>{icon} {role}</div>
              <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.75rem' }}>{desc}</div>
            </div>
          ))}
        </div>

        {/* Slide dots */}
        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '3rem', animation: 'fadeInUp 0.8s ease 0.5s both' }}>
          {SLIDES.map((_, i) => (
            <button key={i} onClick={() => goTo(i)} style={{
              width: i === slide ? 28 : 8, height: 8, borderRadius: '50px',
              background: i === slide ? 'var(--gold)' : 'rgba(255,255,255,0.25)',
              border: 'none', cursor: 'pointer', transition: 'all 0.3s',
            }} />
          ))}
        </div>
      </div>

      {/* Stats bar at bottom */}
      <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 3, background: 'rgba(10,15,46,0.85)', backdropFilter: 'blur(12px)', borderTop: '1px solid rgba(240,180,41,0.15)', padding: '0.8rem 0' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 1.5rem', display: 'flex', justifyContent: 'space-around', flexWrap: 'wrap', gap: '0.5rem' }}>
          {[['50+', 'Events'], ['2000+', 'Students'], ['15+', 'Categories'], ['100%', 'Free']].map(([val, label]) => (
            <div key={label} style={{ textAlign: 'center' }}>
              <div style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.2rem', fontWeight: 800, color: 'var(--gold)' }}>{val}</div>
              <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
