import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, isToday } from 'date-fns';
import { useAuth } from '../context/AuthContext';

/* ─────────────── ABOUT PAGE ─────────────── */
export const AboutPage = () => (
  <div>
    <div className="page-header">
      <div className="container">
        <h1>About CampusFest</h1>
        <p>Your gateway to all campus events and experiences</p>
      </div>
    </div>
    <div className="container" style={{ padding: '4rem 1.5rem' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2.5rem', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: '2rem', color: 'var(--navy)', marginBottom: '1.2rem' }}>
            Simplifying Campus Events
          </h2>
          <p style={{ color: 'var(--gray-600)', lineHeight: 1.8, marginBottom: '1rem' }}>
            CampusFest is an all-in-one platform that simplifies event registration, participation, and management within the campus. Whether you're a student looking for exciting activities or an organizer managing events, we've got you covered.
          </p>
          <p style={{ color: 'var(--gray-600)', lineHeight: 1.8 }}>
            From technical fests and workshops to cultural nights and sports championships — discover, register, and participate in events that shape your college journey.
          </p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          {[['🎯', 'Easy Registration', 'Register for events with a single click'],
            ['📱', 'Mobile Friendly', 'Works seamlessly on all devices'],
            ['🏆', 'Certificates', 'Download participation certificates'],
            ['📊', 'Track Progress', 'View your event history and achievements']
          ].map(([icon, title, desc]) => (
            <div key={title} className="card" style={{ padding: '1.2rem', textAlign: 'center' }}>
              <div style={{ fontSize: '1.8rem', marginBottom: '0.5rem' }}>{icon}</div>
              <div style={{ fontWeight: 700, color: 'var(--navy)', marginBottom: '0.3rem', fontSize: '0.95rem' }}>{title}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--gray-600)' }}>{desc}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ marginTop: '4rem' }}>
        <div className="section-title">
          <h2>Our Team</h2>
          <p>Passionate students building the future of campus events</p>
          <div className="divider" />
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem', flexWrap: 'wrap', marginTop: '2rem' }}>
          {[['👩‍🎨', 'D.Divya Sai',  'CSE 3rd Year'],
            ['👩‍🎨', 'G.Niharika',  'CSE 3rd Year'],
          ].map(([icon, name, role, dept]) => (
            <div key={name} className="card" style={{ padding: '1.5rem', textAlign: 'center', minWidth: '180px' }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>{icon}</div>
              <div style={{ fontWeight: 700, color: 'var(--navy)' }}>{name}</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--gold-dark)', fontWeight: 600 }}>{role}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--gray-400)' }}>{dept}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

/* ─────────────── ANNOUNCEMENTS PAGE ─────────────── */
export const AnnouncementsPage = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const [form, setForm] = useState({ title: '', content: '', type: 'info' });
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    axios.get('/api/announcements').then(({ data }) => { setAnnouncements(data); setLoading(false); });
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axios.post('/api/announcements', form);
      setAnnouncements([data, ...announcements]);
      setForm({ title: '', content: '', type: 'info' });
      setShowForm(false);
      toast.success('Announcement posted!');
    } catch { toast.error('Failed'); }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/api/announcements/${id}`);
      setAnnouncements(a => a.filter(x => x._id !== id));
      toast.success('Deleted');
    } catch { toast.error('Failed'); }
  };

  const TYPE_ICONS = { info: 'ℹ️', warning: '⚠️', success: '✅', urgent: '🚨' };
  const TYPE_COLORS = { info: 'var(--info)', warning: 'var(--warning)', success: 'var(--success)', urgent: 'var(--danger)' };

  return (
    <div>
      <div className="page-header">
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1>📢 Announcements</h1>
            <p>Stay updated with the latest notices and news</p>
          </div>
          {(user?.role === 'admin' || user?.role === 'organizer') && (
            <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
              {showForm ? 'Cancel' : '➕ New Announcement'}
            </button>
          )}
        </div>
      </div>

      <div className="container" style={{ padding: '2rem 1.5rem' }}>
        {showForm && (user?.role === 'admin' || user?.role === 'organizer') && (
          <div className="card" style={{ padding: '1.5rem', marginBottom: '2rem', borderTop: '4px solid var(--gold)' }}>
            <h3 style={{ color: 'var(--navy)', marginBottom: '1rem' }}>Post Announcement</h3>
            <form onSubmit={handleCreate}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group" style={{ gridColumn: '1/-1' }}>
                  <label>Title</label>
                  <input className="form-control" required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
                </div>
                <div className="form-group" style={{ gridColumn: '1/-1' }}>
                  <label>Content</label>
                  <textarea className="form-control" required rows={3} value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Type</label>
                  <select className="form-control" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                    {['info','warning','success','urgent'].map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
              </div>
              <button type="submit" className="btn btn-primary">Post Announcement</button>
            </form>
          </div>
        )}

        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem' }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
        ) : announcements.length === 0 ? (
          <div className="empty-state"><div className="icon">📢</div><h3>No announcements yet</h3></div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: '760px', margin: '0 auto' }}>
            {announcements.map(ann => (
              <div key={ann._id} className="card" style={{ padding: '1.3rem', borderLeft: `5px solid ${TYPE_COLORS[ann.type]}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ display: 'flex', gap: '0.6rem', flex: 1 }}>
                    <span style={{ fontSize: '1.2rem' }}>{TYPE_ICONS[ann.type]}</span>
                    <div>
                      <div style={{ fontWeight: 700, color: 'var(--navy)', marginBottom: '0.4rem' }}>{ann.title}</div>
                      <p style={{ color: 'var(--gray-600)', lineHeight: 1.6, fontSize: '0.92rem' }}>{ann.content}</p>
                      <div style={{ fontSize: '0.78rem', color: 'var(--gray-400)', marginTop: '0.5rem' }}>
                        📅 {format(new Date(ann.createdAt), 'MMMM dd, yyyy • h:mm a')}
                      </div>
                    </div>
                  </div>
                  {(user?.role === 'admin' || user?.role === 'organizer') && ann.createdBy === user?._id && (
                    <button onClick={() => handleDelete(ann._id)} className="btn btn-danger btn-sm" style={{ flexShrink: 0 }}>✕</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/* ─────────────── GALLERY PAGE ─────────────── */
export const GalleryPage = () => {
  const GALLERY = [
    { url: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&q=80', title: 'TechFest 2024', cat: 'Technical' },
    { url: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=600&q=80', title: 'Cultural Night', cat: 'Cultural' },
    { url: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=600&q=80', title: 'Sports Championship', cat: 'Sports' },
    { url: 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=600&q=80', title: 'AI Workshop', cat: 'Workshop' },
    { url: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=600&q=80', title: 'Guest Lecture', cat: 'Seminar' },
    { url: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=600&q=80', title: 'Hackathon 2024', cat: 'Technical' },
    { url: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=600&q=80', title: 'Annual Day', cat: 'Cultural' },
    { url: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=600&q=80', title: 'Leadership Summit', cat: 'Seminar' },
  ];
  const [filter, setFilter] = useState('All');
  const categories = ['All', ...new Set(GALLERY.map(g => g.cat))];
  const filtered = filter === 'All' ? GALLERY : GALLERY.filter(g => g.cat === filter);

  return (
    <div>
      <div className="page-header">
        <div className="container"><h1>📸 Gallery</h1><p>Highlights from our memorable events</p></div>
      </div>
      <div className="container" style={{ padding: '2.5rem 1.5rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '2rem', justifyContent: 'center' }}>
          {categories.map(c => (
            <button key={c} onClick={() => setFilter(c)} className="btn btn-sm"
              style={{ background: filter === c ? 'var(--navy)' : 'white', color: filter === c ? 'var(--gold)' : 'var(--gray-600)', border: `2px solid ${filter === c ? 'var(--navy)' : 'var(--gray-200)'}` }}>
              {c}
            </button>
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1rem' }}>
          {filtered.map((item, i) => (
            <div key={i} className="card" style={{ overflow: 'hidden', position: 'relative', cursor: 'pointer' }}>
              <img src={item.url} alt={item.title} style={{ width: '100%', height: '220px', objectFit: 'cover', display: 'block', transition: 'transform 0.3s' }}
                onMouseEnter={e => e.target.style.transform = 'scale(1.05)'}
                onMouseLeave={e => e.target.style.transform = 'scale(1)'}
              />
              <div style={{ padding: '0.8rem' }}>
                <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--navy)' }}>{item.title}</div>
                <span className="badge badge-gold" style={{ marginTop: '0.3rem', fontSize: '0.72rem' }}>{item.cat}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ─────────────── CONTACT PAGE ─────────────── */
export const ContactPage = () => {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSent(true);
    toast.success('Message sent! We\'ll get back to you soon 😊');
    setForm({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <div>
      <div className="page-header">
        <div className="container"><h1>📞 Contact Us</h1><p>We'd love to hear from you</p></div>
      </div>
      <div className="container" style={{ padding: '3.5rem 1.5rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '3rem', maxWidth: '900px', margin: '0 auto' }}>
          <div>
            <h2 style={{ fontFamily: 'Playfair Display, serif', color: 'var(--navy)', marginBottom: '1.5rem' }}>Get In Touch</h2>
            {[['📍', 'Address', 'RGUKT RKValley,Idupulapaya,Vempally,Kadapa'],
              ['📧', 'Email', 'events@rguktrkv.ac.in'],
              ['📞', 'Phone', '+91 98765 43210'],
              ['⏰', 'Hours', 'Monday – Friday: 9:00 AM to 5:00 PM'],
            ].map(([icon, label, val]) => (
              <div key={label} style={{ display: 'flex', gap: '1rem', marginBottom: '1.2rem', alignItems: 'flex-start' }}>
                <div style={{ width: 42, height: 42, borderRadius: '10px', background: 'rgba(240,180,41,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', flexShrink: 0 }}>{icon}</div>
                <div>
                  <div style={{ fontWeight: 700, color: 'var(--navy)', fontSize: '0.9rem' }}>{label}</div>
                  <div style={{ color: 'var(--gray-600)', fontSize: '0.88rem' }}>{val}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="card" style={{ padding: '2rem' }}>
            <h3 style={{ color: 'var(--navy)', marginBottom: '1.5rem' }}>Send a Message</h3>
            {sent && <div className="alert alert-success">✅ Message sent successfully!</div>}
            <form onSubmit={handleSubmit}>
              {[['Name', 'name', 'text', 'Your full name'],
                ['Email', 'email', 'email', 'your@email.com'],
                ['Subject', 'subject', 'text', 'What is this about?']
              ].map(([label, field, type, placeholder]) => (
                <div className="form-group" key={field}>
                  <label>{label}</label>
                  <input className="form-control" type={type} placeholder={placeholder} required
                    value={form[field]} onChange={e => setForm({ ...form, [field]: e.target.value })} />
                </div>
              ))}
              <div className="form-group">
                <label>Message</label>
                <textarea className="form-control" rows={4} placeholder="Your message..." required
                  value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>Send Message →</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ─────────────── FEEDBACK PAGE ─────────────── */
export const FeedbackPage = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [form, setForm] = useState({ review: '', suggestions: '', wouldRecommend: true });
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    axios.get(`/api/events/${eventId}`).then(({ data }) => setEvent(data)).catch(() => navigate('/events'));
  }, [eventId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!rating) { toast.error('Please select a rating'); return; }
    setLoading(true);
    try {
      await axios.post('/api/feedback', { event: eventId, rating, ...form });
      toast.success('Feedback submitted! Thank you 🙏');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit');
    }
    setLoading(false);
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--off-white)', padding: '3rem 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ maxWidth: '520px', width: '100%' }}>
        <div className="card" style={{ padding: '2.5rem' }}>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>⭐</div>
            <h2 style={{ color: 'var(--navy)' }}>Rate This Event</h2>
            {event && <p style={{ color: 'var(--gray-600)' }}>{event.title}</p>}
          </div>
          <form onSubmit={handleSubmit}>
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
              <label style={{ display: 'block', fontWeight: 600, marginBottom: '0.8rem', color: 'var(--gray-600)' }}>Your Rating *</label>
              <div className="stars" style={{ justifyContent: 'center', gap: '8px' }}>
                {[1,2,3,4,5].map(s => (
                  <span key={s} className={`star ${s <= (hover || rating) ? 'filled' : 'empty'}`}
                    style={{ fontSize: '2.5rem', cursor: 'pointer' }}
                    onClick={() => setRating(s)}
                    onMouseEnter={() => setHover(s)}
                    onMouseLeave={() => setHover(0)}>★</span>
                ))}
              </div>
              {rating > 0 && (
                <div style={{ marginTop: '0.5rem', fontSize: '0.88rem', color: 'var(--gold-dark)', fontWeight: 600 }}>
                  {['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent!'][rating]}
                </div>
              )}
            </div>
            <div className="form-group">
              <label>Review (optional)</label>
              <textarea className="form-control" rows={3} placeholder="Share your experience..."
                value={form.review} onChange={e => setForm({ ...form, review: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Suggestions (optional)</label>
              <textarea className="form-control" rows={2} placeholder="How could this event be improved?"
                value={form.suggestions} onChange={e => setForm({ ...form, suggestions: e.target.value })} />
            </div>
            <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <input type="checkbox" id="recommend" checked={form.wouldRecommend}
                onChange={e => setForm({ ...form, wouldRecommend: e.target.checked })} />
              <label htmlFor="recommend" style={{ marginBottom: 0 }}>I would recommend this event to others</label>
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={loading}>
              {loading ? 'Submitting...' : 'Submit Feedback →'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

/* ─────────────── CALENDAR PAGE ─────────────── */
export const CalendarPage = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [selectedDay, setSelectedDay] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const [eventsRes, announcementsRes] = await Promise.all([
          axios.get('/api/events', { params: { limit: 100 } }),
          axios.get('/api/announcements')
        ]);
        setEvents(eventsRes.data.events || []);
        setAnnouncements(announcementsRes.data || []);
      } catch (err) {
        console.error(err);
      }
    };
    load();
  }, []);

  const days = eachDayOfInterval({ start: startOfMonth(currentDate), end: endOfMonth(currentDate) });
  const firstDayOfWeek = startOfMonth(currentDate).getDay();

  const getEventsForDay = (day) => {
    const dayEvents = events
      .filter(e => isSameDay(new Date(e.date), day))
      .map(e => ({ ...e, kind: 'event' }));

    const dayAnnouncements = announcements
      .filter(a => a.createdAt && isSameDay(new Date(a.createdAt), day))
      .map(a => ({ ...a, kind: 'announcement' }));

    return [...dayEvents, ...dayAnnouncements];
  };

  const selectedEvents = selectedDay ? getEventsForDay(selectedDay) : [];

  return (
    <div>
      <div className="page-header">
        <div className="container"><h1>📅 Event Calendar</h1><p>View all upcoming events by date</p></div>
      </div>
      <div className="container" style={{ padding: '2.5rem 1.5rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '2rem', alignItems: 'start' }}>
          <div className="card" style={{ padding: '1.5rem' }}>
            {/* Calendar nav */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <button className="btn btn-navy btn-sm" onClick={() => setCurrentDate(d => new Date(d.getFullYear(), d.getMonth() - 1))}>← Prev</button>
              <h3 style={{ color: 'var(--navy)', fontSize: '1.2rem' }}>{format(currentDate, 'MMMM yyyy')}</h3>
              <button className="btn btn-navy btn-sm" onClick={() => setCurrentDate(d => new Date(d.getFullYear(), d.getMonth() + 1))}>Next →</button>
            </div>
            {/* Weekday headers */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: '4px', marginBottom: '4px' }}>
              {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => (
                <div key={d} style={{ textAlign: 'center', fontSize: '0.75rem', fontWeight: 700, color: 'var(--gray-400)', padding: '0.3rem' }}>{d}</div>
              ))}
            </div>
            {/* Calendar grid */}
            <div className="calendar-grid">
              {Array.from({ length: firstDayOfWeek }).map((_, i) => <div key={`e${i}`} />)}
              {days.map(day => {
                const dayEvents = getEventsForDay(day);
                const isSelected = selectedDay && isSameDay(day, selectedDay);
                return (
                  <div key={day.toString()} className={`calendar-day ${isToday(day) ? 'today' : ''} ${dayEvents.length > 0 ? 'has-event' : ''}`}
                    style={{ background: isSelected ? 'var(--navy)' : undefined, color: isSelected ? 'var(--gold)' : undefined }}
                    onClick={() => setSelectedDay(isSameDay(day, selectedDay) ? null : day)}>
                    {format(day, 'd')}
                    {dayEvents.length > 0 && <div className="dot" style={{ background: isSelected || isToday(day) ? 'white' : 'var(--gold)' }} />}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Selected day events */}
          <div>
            <div className="card" style={{ padding: '1.2rem' }}>
              <h3 style={{ color: 'var(--navy)', marginBottom: '1rem', fontSize: '1rem' }}>
                {selectedDay ? format(selectedDay, 'EEEE, MMM dd') : 'Select a date'}
              </h3>
              {!selectedDay ? (
                <p style={{ color: 'var(--gray-400)', fontSize: '0.88rem' }}>Click on a date to view events</p>
              ) : selectedEvents.length === 0 ? (
                <p style={{ color: 'var(--gray-400)', fontSize: '0.88rem' }}>No events or announcements on this day</p>
              ) : (
                selectedEvents.map(ev => (
                  <div key={`${ev.kind}-${ev._id}`} style={{ background: 'var(--gray-100)', borderRadius: '8px', padding: '0.8rem', marginBottom: '0.6rem', borderLeft: '3px solid', borderLeftColor: ev.kind === 'announcement' ? 'var(--info)' : 'var(--gold)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
                      <div style={{ fontWeight: 600, color: 'var(--navy)', fontSize: '0.9rem' }}>
                        {ev.kind === 'announcement' ? `📢 ${ev.title}` : ev.title}
                      </div>
                      <span className={`badge ${ev.kind === 'announcement' ? 'badge-info' : 'badge-gold'}`} style={{ marginTop: '0.2rem', fontSize: '0.7rem' }}>
                        {ev.kind === 'announcement' ? 'Announcement' : ev.category}
                      </span>
                    </div>
                    {ev.kind === 'announcement' ? (
                      <div style={{ fontSize: '0.78rem', color: 'var(--gray-600)', marginTop: '0.6rem' }}>
                        {ev.content}
                      </div>
                    ) : (
                      <div style={{ fontSize: '0.78rem', color: 'var(--gray-600)', marginTop: '0.2rem' }}>⏰ {ev.time} • 📍 {ev.venue}</div>
                    )}
                  </div>
                ))
              )}
            </div>

            <div className="card" style={{ padding: '1.2rem', marginTop: '1rem' }}>
              <h4 style={{ color: 'var(--navy)', marginBottom: '0.8rem', fontSize: '0.95rem' }}>Legend</h4>
              {[['var(--gold)', 'Has Event'], ['var(--info)', 'Announcement'], ['var(--navy)', 'Selected'], ['var(--gold)', 'Today (gold bg)']].map(([color, label]) => (
                <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem', fontSize: '0.82rem', color: 'var(--gray-600)' }}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: color }} />
                  {label}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;
