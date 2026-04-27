import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import EventCard from '../components/EventCard';

const HERO_SLIDES = [
  { title: 'TechFest 2025', subtitle: 'The Biggest Tech Event of the Year', date: 'April 25–27', bg: 'linear-gradient(135deg, #0a0f2e 0%, #1a2550 60%, #0f1d4a 100%)' },
  { title: 'Cultural Night', subtitle: 'Celebrate Art, Music & Dance', date: 'May 10', bg: 'linear-gradient(135deg, #1a0a2e 0%, #2e1a50 60%, #0f0a2e 100%)' },
  { title: 'Sports Meet 2025', subtitle: 'Championship Across 15 Sports', date: 'May 20–22', bg: 'linear-gradient(135deg, #0a1a1e 0%, #0f2e2a 60%, #0a1a1e 100%)' },
];

const CATEGORIES = [
  { name: 'Technical', icon: '💻', color: '#3b82f6', desc: 'Hackathons, coding contests & tech talks' },
  { name: 'Cultural', icon: '🎭', color: '#ec4899', desc: 'Dance, music, drama & art events' },
  { name: 'Sports', icon: '⚽', color: '#10b981', desc: 'Championships, tournaments & fitness' },
  { name: 'Workshop', icon: '🔧', color: '#8b5cf6', desc: 'Hands-on skill building sessions' },
  { name: 'Seminar', icon: '🎤', color: '#f59e0b', desc: 'Guest lectures & expert sessions' },
  { name: 'Other', icon: '🎯', color: '#64748b', desc: 'Quiz, debates & more' },
];

const HomePage = () => {
  const [slide, setSlide] = useState(0);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => setSlide(s => (s + 1) % HERO_SLIDES.length), 4500);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    Promise.all([
      axios.get('/api/events/upcoming').catch(() => ({ data: [] })),
      axios.get('/api/announcements').catch(() => ({ data: [] })),
    ]).then(([evRes, anRes]) => {
      setUpcomingEvents(evRes.data);
      setAnnouncements(anRes.data.slice(0, 4));
      setLoading(false);
    });
  }, []);

  const current = HERO_SLIDES[slide];

  return (
    <div>
      {/* ── HERO ── */}
      <section style={{ background: current.bg, minHeight: '88vh', display: 'flex', alignItems: 'center', position: 'relative', overflow: 'hidden', transition: 'background 0.8s ease' }}>
        {/* Decorative circles */}
        <div style={{ position: 'absolute', top: '-10%', right: '-5%', width: '500px', height: '500px', borderRadius: '50%', background: 'rgba(240,180,41,0.04)', border: '1px solid rgba(240,180,41,0.1)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: '-15%', left: '-8%', width: '400px', height: '400px', borderRadius: '50%', background: 'rgba(240,180,41,0.03)', border: '1px solid rgba(240,180,41,0.07)', pointerEvents: 'none' }} />

        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ maxWidth: '700px', animation: 'fadeInUp 0.7s ease' }} key={slide}>
            <span style={{ display: 'inline-block', background: 'rgba(240,180,41,0.15)', color: 'var(--gold)', border: '1px solid rgba(240,180,41,0.3)', padding: '0.35rem 1rem', borderRadius: '50px', fontSize: '0.82rem', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '1.5rem' }}>
              📅 {current.date}
            </span>
            <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 'clamp(2.4rem, 5vw, 4rem)', fontWeight: 800, color: 'white', lineHeight: 1.1, marginBottom: '1rem' }}>
              {current.title}
            </h1>
            <p style={{ fontSize: '1.15rem', color: 'rgba(255,255,255,0.7)', marginBottom: '2.2rem', maxWidth: '480px', lineHeight: 1.7 }}>
              {current.subtitle}
            </p>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <Link to="/events" className="btn btn-primary btn-lg">
                Explore Events →
              </Link>
              <Link to="/register" className="btn btn-outline btn-lg">
                Register Free
              </Link>
            </div>
          </div>
        </div>

        {/* Slide dots */}
        <div style={{ position: 'absolute', bottom: '2rem', left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: '0.5rem' }}>
          {HERO_SLIDES.map((_, i) => (
            <button key={i} onClick={() => setSlide(i)} style={{ width: i === slide ? 28 : 8, height: 8, borderRadius: '50px', background: i === slide ? 'var(--gold)' : 'rgba(255,255,255,0.3)', border: 'none', cursor: 'pointer', transition: 'all 0.3s' }} />
          ))}
        </div>

        {/* Stats bar */}
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'rgba(255,255,255,0.06)', backdropFilter: 'blur(10px)', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
          <div className="container" style={{ display: 'flex', justifyContent: 'space-around', padding: '1rem 1.5rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            {[['50+', 'Events This Semester'], ['2000+', 'Students Registered'], ['15+', 'Categories'], ['100%', 'Free to Join']].map(([val, label]) => (
              <div key={label} style={{ textAlign: 'center' }}>
                <div style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.5rem', fontWeight: 800, color: 'var(--gold)' }}>{val}</div>
                <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.5)' }}>{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CATEGORIES ── */}
      <section style={{ padding: '5rem 0', background: 'white' }}>
        <div className="container">
          <div className="section-title">
            <h2>Browse by Category</h2>
            <p>Find events that match your interests</p>
            <div className="divider" />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: '1.2rem' }}>
            {CATEGORIES.map(cat => (
              <Link key={cat.name} to={`/events?category=${cat.name}`}
                style={{ textDecoration: 'none' }}>
                <div className="card" style={{ padding: '1.5rem', textAlign: 'center', cursor: 'pointer' }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = cat.color; e.currentTarget.style.boxShadow = `0 8px 24px ${cat.color}22`; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'transparent'; e.currentTarget.style.boxShadow = 'var(--shadow-sm)'; }}
                >
                  <div style={{ fontSize: '2.2rem', marginBottom: '0.6rem' }}>{cat.icon}</div>
                  <div style={{ fontWeight: 700, color: 'var(--navy)', marginBottom: '0.3rem', fontSize: '0.95rem' }}>{cat.name}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--gray-600)', lineHeight: 1.4 }}>{cat.desc}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── UPCOMING EVENTS ── */}
      <section style={{ padding: '5rem 0', background: 'var(--off-white)' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: '2rem', color: 'var(--navy)' }}>Upcoming Events</h2>
              <p style={{ color: 'var(--gray-600)' }}>Don't miss out on these exciting events</p>
            </div>
            <Link to="/events" className="btn btn-navy">View All Events →</Link>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '3rem' }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
          ) : upcomingEvents.length === 0 ? (
            <div className="empty-state">
              <div className="icon">📅</div>
              <h3>No upcoming events yet</h3>
              <p>Check back soon for new events!</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '1.5rem' }}>
              {upcomingEvents.map(event => <EventCard key={event._id} event={event} />)}
            </div>
          )}
        </div>
      </section>

      {/* ── ANNOUNCEMENTS ── */}
      {announcements.length > 0 && (
        <section style={{ padding: '5rem 0', background: 'white' }}>
          <div className="container">
            <div className="section-title">
              <h2>Latest Announcements</h2>
              <p>Stay up to date with important notices</p>
              <div className="divider" />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1.2rem', maxWidth: '900px', margin: '0 auto' }}>
              {announcements.map(ann => {
                const typeColors = { info: 'var(--info)', warning: 'var(--warning)', success: 'var(--success)', urgent: 'var(--danger)' };
                const typeIcons = { info: 'ℹ️', warning: '⚠️', success: '✅', urgent: '🚨' };
                return (
                  <div key={ann._id} className="card" style={{ padding: '1.2rem', borderLeft: `4px solid ${typeColors[ann.type] || 'var(--gold)'}` }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem' }}>
                      <span>{typeIcons[ann.type] || '📢'}</span>
                      <div>
                        <div style={{ fontWeight: 600, color: 'var(--navy)', marginBottom: '0.3rem', fontSize: '0.95rem' }}>{ann.title}</div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--gray-600)', lineHeight: 1.5 }}>{ann.content}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--gray-400)', marginTop: '0.5rem' }}>
                          {new Date(ann.createdAt).toLocaleDateString('en-IN')}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div style={{ textAlign: 'center', marginTop: '2rem' }}>
              <Link to="/announcements" className="btn btn-navy">View All Announcements</Link>
            </div>
          </div>
        </section>
      )}

      {/* ── CTA ── */}
      <section style={{ padding: '5rem 0', background: 'linear-gradient(135deg, var(--navy), var(--navy-light))', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle at 80% 50%, rgba(240,180,41,0.08) 0%, transparent 60%)', pointerEvents: 'none' }} />
        <div className="container" style={{ textAlign: 'center', position: 'relative' }}>
          <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: '2.2rem', color: 'white', marginBottom: '1rem' }}>
            Ready to Join the Action?
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: '1.05rem', marginBottom: '2rem', maxWidth: '480px', margin: '0 auto 2rem' }}>
            Create your free account and start registering for events in minutes.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/register" className="btn btn-primary btn-lg">Create Free Account</Link>
            <Link to="/events" className="btn btn-outline btn-lg">Browse Events</Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
