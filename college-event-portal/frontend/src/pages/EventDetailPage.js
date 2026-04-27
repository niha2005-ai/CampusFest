import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { format } from 'date-fns';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const EventDetailPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data } = await axios.get(`/api/events/${id}`);
        setEvent(data);
        if (user) {
          const regs = await axios.get('/api/registrations/my').catch(() => ({ data: [] }));
          setIsRegistered(regs.data.some(r => r.event?._id === id));
          const fb = await axios.get(`/api/feedback/event/${id}`).catch(() => ({ data: {} }));
          setFeedback(fb.data);
        }
      } catch { navigate('/events'); }
      setLoading(false);
    };
    fetchData();
  }, [id, user]);

  const handleRegister = async () => {
    if (!user) { navigate('/login'); return; }
    setRegistering(true);
    try {
      await axios.post('/api/registrations', { eventId: id });
      setIsRegistered(true);
      setEvent(e => ({ ...e, registeredCount: e.registeredCount + 1 }));
      toast.success('Successfully registered! 🎉');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    }
    setRegistering(false);
  };

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;
  if (!event) return null;

  const seatsLeft = event.totalSeats - event.registeredCount;
  const isPast = new Date(event.date) < new Date();

  return (
    <div style={{ background: 'var(--off-white)', minHeight: '100vh' }}>
      {/* Header */}
      <div style={{ background: 'linear-gradient(135deg, var(--navy), var(--navy-light))', color: 'white', padding: '3.5rem 0 2.5rem' }}>
        <div className="container">
          <Link to="/events" style={{ color: 'var(--gold)', fontSize: '0.88rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem', marginBottom: '1.2rem' }}>
            ← Back to Events
          </Link>
          <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
            <span className="badge badge-gold">{event.category}</span>
            {isPast && <span className="badge badge-danger">Completed</span>}
            {seatsLeft === 0 && !isPast && <span className="badge badge-danger">Fully Booked</span>}
          </div>
          <h1 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', marginBottom: '1rem' }}>{event.title}</h1>
          <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
            {[['📅', format(new Date(event.date), 'EEEE, MMMM dd, yyyy')],
              ['⏰', event.time], ['📍', event.venue],
              ['👤', event.organizer]].map(([icon, text]) => (
              <span key={text} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.9rem', color: 'rgba(255,255,255,0.8)' }}>
                {icon} {text}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="container" style={{ padding: '2.5rem 1.5rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '2rem', alignItems: 'start' }}>

          {/* Main content */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

            {/* Description */}
            <div className="card" style={{ padding: '1.8rem' }}>
              <h2 style={{ fontSize: '1.3rem', color: 'var(--navy)', marginBottom: '1rem' }}>About This Event</h2>
              <p style={{ color: 'var(--gray-600)', lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>{event.description}</p>
            </div>

            {/* Eligibility & Rules */}
            {(event.eligibility || event.rules?.length > 0) && (
              <div className="card" style={{ padding: '1.8rem' }}>
                {event.eligibility && (
                  <>
                    <h3 style={{ fontSize: '1.1rem', color: 'var(--navy)', marginBottom: '0.6rem' }}>✅ Eligibility</h3>
                    <p style={{ color: 'var(--gray-600)', marginBottom: '1rem' }}>{event.eligibility}</p>
                  </>
                )}
                {event.rules?.length > 0 && (
                  <>
                    <h3 style={{ fontSize: '1.1rem', color: 'var(--navy)', marginBottom: '0.6rem' }}>📋 Rules</h3>
                    <ul style={{ paddingLeft: '1.2rem', color: 'var(--gray-600)', lineHeight: 2 }}>
                      {event.rules.map((r, i) => <li key={i}>{r}</li>)}
                    </ul>
                  </>
                )}
              </div>
            )}

            {/* Speakers */}
            {event.speakers?.length > 0 && (
              <div className="card" style={{ padding: '1.8rem' }}>
                <h2 style={{ fontSize: '1.3rem', color: 'var(--navy)', marginBottom: '1.2rem' }}>🎤 Speakers</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {event.speakers.map((sp, i) => (
                    <div key={i} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', padding: '1rem', background: 'var(--gray-100)', borderRadius: '10px' }}>
                      <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'var(--gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, color: 'var(--navy)', flexShrink: 0, fontSize: '1.1rem' }}>
                        {sp.name[0]}
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, color: 'var(--navy)' }}>{sp.name}</div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--gold-dark)', fontWeight: 600 }}>{sp.designation}</div>
                        {sp.bio && <div style={{ fontSize: '0.85rem', color: 'var(--gray-600)', marginTop: '0.3rem' }}>{sp.bio}</div>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Feedback section */}
            {feedback && feedback.total > 0 && (
              <div className="card" style={{ padding: '1.8rem' }}>
                <h2 style={{ fontSize: '1.3rem', color: 'var(--navy)', marginBottom: '1rem' }}>⭐ Reviews ({feedback.total})</h2>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem', background: 'var(--gray-100)', padding: '1rem', borderRadius: '10px' }}>
                  <div style={{ fontSize: '3rem', fontWeight: 800, color: 'var(--gold)', fontFamily: 'Playfair Display, serif' }}>{feedback.averageRating}</div>
                  <div>
                    <div className="stars">
                      {[1,2,3,4,5].map(s => <span key={s} className={`star ${s <= Math.round(feedback.averageRating) ? 'filled' : 'empty'}`}>★</span>)}
                    </div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--gray-600)' }}>{feedback.total} reviews</div>
                  </div>
                </div>
                {feedback.feedbacks?.slice(0, 3).map(f => (
                  <div key={f._id} style={{ borderBottom: '1px solid var(--gray-200)', paddingBottom: '0.8rem', marginBottom: '0.8rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
                      <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{f.student?.name}</span>
                      <div className="stars">{[1,2,3,4,5].map(s => <span key={s} className={`star ${s <= f.rating ? 'filled' : 'empty'}`} style={{ fontSize: '0.85rem' }}>★</span>)}</div>
                    </div>
                    {f.review && <p style={{ fontSize: '0.88rem', color: 'var(--gray-600)' }}>{f.review}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem', position: 'sticky', top: '90px' }}>
            {/* Registration card */}
            <div className="card" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <span style={{ fontWeight: 700, color: 'var(--navy)', fontSize: '1.1rem' }}>Registration</span>
                {event.isPaid ? (
                  <span style={{ fontWeight: 800, color: 'var(--gold-dark)', fontSize: '1.1rem' }}>₹{event.fee}</span>
                ) : (
                  <span className="badge badge-success">FREE</span>
                )}
              </div>

              {/* Seats */}
              <div style={{ marginBottom: '1.2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--gray-600)', marginBottom: '6px' }}>
                  <span>{event.registeredCount} registered</span>
                  <span>{seatsLeft} seats left</span>
                </div>
                <div className="seats-bar" style={{ height: '8px' }}>
                  <div className="seats-fill" style={{ width: `${(event.registeredCount / event.totalSeats) * 100}%` }} />
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--gray-400)', marginTop: '4px' }}>Total: {event.totalSeats} seats</div>
              </div>

              {event.registrationDeadline && (
                <div style={{ background: 'rgba(240,180,41,0.08)', borderRadius: '8px', padding: '0.6rem 0.8rem', marginBottom: '1rem', fontSize: '0.83rem', color: 'var(--gold-dark)' }}>
                  ⏰ Deadline: {format(new Date(event.registrationDeadline), 'MMM dd, yyyy')}
                </div>
              )}

              {isPast ? (
                <div className="alert alert-info">Event has ended</div>
              ) : isRegistered ? (
                <div>
                  <div className="alert alert-success">✅ You're registered!</div>
                  {isPast && <Link to={`/feedback/${id}`} className="btn btn-navy" style={{ width: '100%', justifyContent: 'center', marginTop: '0.5rem' }}>Give Feedback ⭐</Link>}
                </div>
              ) : seatsLeft === 0 ? (
                <button className="btn btn-navy" disabled style={{ width: '100%', justifyContent: 'center' }}>No Seats Available</button>
              ) : (
                <button onClick={handleRegister} disabled={registering} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                  {registering ? 'Registering...' : '🎟 Register Now'}
                </button>
              )}

              {!user && !isPast && (
                <p style={{ textAlign: 'center', fontSize: '0.82rem', color: 'var(--gray-600)', marginTop: '0.8rem' }}>
                  <Link to="/login" style={{ color: 'var(--gold-dark)' }}>Login</Link> to register
                </p>
              )}
            </div>

            {/* Contact card */}
            {event.organizerContact && (
              <div className="card" style={{ padding: '1.2rem' }}>
                <h4 style={{ color: 'var(--navy)', marginBottom: '0.6rem', fontSize: '0.95rem' }}>📞 Contact Organizer</h4>
                <p style={{ fontSize: '0.88rem', color: 'var(--gray-600)' }}>{event.organizerContact}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`@media(max-width:768px){.detail-grid{grid-template-columns:1fr !important;}}`}</style>
    </div>
  );
};

export default EventDetailPage;
