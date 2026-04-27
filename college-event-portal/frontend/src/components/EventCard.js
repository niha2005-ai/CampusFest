import React from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';

const CATEGORY_COLORS = {
  Technical: '#3b82f6', Cultural: '#ec4899', Sports: '#10b981',
  Workshop: '#8b5cf6', Seminar: '#f59e0b', Other: '#64748b'
};
const CATEGORY_ICONS = {
  Technical: '💻', Cultural: '🎭', Sports: '⚽',
  Workshop: '🔧', Seminar: '🎤', Other: '🎯'
};
const EVENT_PLACEHOLDERS = {
  Technical: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=400&q=80',
  Cultural: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=400&q=80',
  Sports: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=400&q=80',
  Workshop: 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=400&q=80',
  Seminar: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=400&q=80',
  Other: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400&q=80',
};

const EventCard = ({ event }) => {
  const seatsLeft = event.totalSeats - event.registeredCount;
  const seatsPercent = (event.registeredCount / event.totalSeats) * 100;
  const color = CATEGORY_COLORS[event.category] || '#64748b';

  return (
    <div className="card event-card" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div className="event-card-img">
        <img
          src={event.image || EVENT_PLACEHOLDERS[event.category] || EVENT_PLACEHOLDERS.Other}
          alt={event.title}
          onError={e => { e.target.src = EVENT_PLACEHOLDERS.Other; }}
        />
        <span className="badge category-badge" style={{ background: color, color: 'white' }}>
          {CATEGORY_ICONS[event.category]} {event.category}
        </span>
        {seatsLeft <= 5 && seatsLeft > 0 && (
          <span style={{ position: 'absolute', top: 12, right: 12, background: '#ef4444', color: 'white', fontSize: '0.72rem', fontWeight: 700, padding: '2px 8px', borderRadius: '50px' }}>
            Only {seatsLeft} left!
          </span>
        )}
        {seatsLeft === 0 && (
          <span style={{ position: 'absolute', top: 12, right: 12, background: '#1e293b', color: 'white', fontSize: '0.72rem', fontWeight: 700, padding: '2px 8px', borderRadius: '50px' }}>
            Full
          </span>
        )}
      </div>

      <div className="event-card-body" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <h3 style={{ fontSize: '1.05rem', marginBottom: '0.6rem', color: 'var(--navy)' }}>{event.title}</h3>
        <div className="event-meta" style={{ flex: 1 }}>
          <span>📅 {format(new Date(event.date), 'MMM dd, yyyy')} • {event.time}</span>
          <span>📍 {event.venue}</span>
          <span>👤 {event.organizer}</span>
        </div>
        <div style={{ marginBottom: '0.8rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: 'var(--gray-600)', marginBottom: '4px' }}>
            <span>{event.registeredCount} registered</span>
            <span>{seatsLeft} seats left</span>
          </div>
          <div className="seats-bar">
            <div className="seats-fill" style={{ width: `${seatsPercent}%`, background: seatsPercent > 80 ? '#ef4444' : 'linear-gradient(90deg, var(--gold), var(--gold-dark))' }} />
          </div>
        </div>
        {event.isPaid && (
          <div style={{ marginBottom: '0.6rem', fontSize: '0.82rem', color: 'var(--gold-dark)', fontWeight: 600 }}>
            💰 Registration Fee: ₹{event.fee}
          </div>
        )}
        <Link to={`/events/${event._id}`} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
          View Details →
        </Link>
      </div>
    </div>
  );
};

export default EventCard;
