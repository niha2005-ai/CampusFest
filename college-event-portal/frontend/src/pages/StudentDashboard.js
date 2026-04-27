import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { format } from 'date-fns';
import { useAuth } from '../context/AuthContext';

const STATUS_COLORS = { pending: 'badge-pending', approved: 'badge-success', rejected: 'badge-danger', attended: 'badge-navy' };

const StudentDashboard = () => {
  const { user } = useAuth();
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('registrations');

  useEffect(() => {
    axios.get('/api/registrations/my').then(({ data }) => {
      setRegistrations(data); setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const attended = registrations.filter(r => {
    const status = String(r.status || '').toLowerCase().trim();
    return status === 'attended' || Boolean(r.attendedAt);
  });
  const upcoming = registrations.filter(r => {
    const status = String(r.status || '').toLowerCase().trim();
    return status !== 'attended' && new Date(r.event?.date) >= new Date();
  });
  const withCerts = registrations.filter(r => r.certificateIssued === true || String(r.certificateIssued).toLowerCase() === 'true');

  const tabs = [
    { id: 'registrations', label: '📋 My Registrations', count: registrations.length },
    { id: 'upcoming', label: '📅 Upcoming', count: upcoming.length },
    { id: 'attended', label: '✅ Attended', count: attended.length },
    { id: 'certificates', label: '🏆 Certificates', count: withCerts.length },
  ];

  const getList = () => {
    if (activeTab === 'upcoming') return upcoming;
    if (activeTab === 'attended') return attended;
    if (activeTab === 'certificates') return withCerts;
    return registrations;
  };

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div style={{ padding: '0 1.5rem 1.5rem', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'linear-gradient(135deg, var(--gold), var(--gold-dark))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1.3rem', color: 'var(--navy)', marginBottom: '0.6rem' }}>
            {user?.name?.[0]}
          </div>
          <div style={{ color: 'white', fontWeight: 600, fontSize: '0.95rem' }}>{user?.name}</div>
          <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.78rem' }}>{user?.rollNumber || user?.email}</div>
          {user?.department && <span style={{ marginTop: '0.4rem', display: 'inline-block', fontSize: '0.72rem', background: 'rgba(240,180,41,0.15)', color: 'var(--gold)', padding: '2px 8px', borderRadius: '50px' }}>{user.department}</span>}
        </div>
        <div className="sidebar-section">Navigation</div>
        {tabs.map(t => (
          <div key={t.id} className={`sidebar-link ${activeTab === t.id ? 'active' : ''}`} onClick={() => setActiveTab(t.id)}>
            <span>{t.label}</span>
            {t.count > 0 && <span style={{ marginLeft: 'auto', background: 'rgba(240,180,41,0.2)', color: 'var(--gold)', borderRadius: '50px', fontSize: '0.72rem', padding: '1px 7px', fontWeight: 700 }}>{t.count}</span>}
          </div>
        ))}
        <div className="sidebar-section">Explore</div>
        <Link to="/events" className="sidebar-link">🎉 Browse Events</Link>
        <Link to="/announcements" className="sidebar-link">📢 Announcements</Link>
      </aside>

      {/* Content */}
      <div className="dashboard-content">
        <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.8rem', color: 'var(--navy)', marginBottom: '0.3rem' }}>
          Welcome back, {user?.name?.split(' ')[0]}! 👋
        </h1>
        <p style={{ color: 'var(--gray-600)', marginBottom: '2rem' }}>Here's your event activity at a glance.</p>

        {/* Stats */}
        <div className="stats-grid">
          {[['📋', registrations.length, 'Total Registrations'],
            ['📅', upcoming.length, 'Upcoming Events'],
            ['✅', attended.length, 'Events Attended'],
            ['🏆', withCerts.length, 'Certificates Earned']
          ].map(([icon, val, label]) => (
            <div key={label} className="stat-card">
              <div className="stat-icon">{icon}</div>
              <div className="stat-value">{val}</div>
              <div className="stat-label">{label}</div>
            </div>
          ))}
        </div>

        {/* Registrations Table */}
        <div className="card" style={{ overflow: 'hidden' }}>
          <div style={{ padding: '1.2rem 1.5rem', borderBottom: '1px solid var(--gray-200)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ color: 'var(--navy)', fontSize: '1rem' }}>
              {tabs.find(t => t.id === activeTab)?.label}
            </h3>
            <Link to="/events" className="btn btn-primary btn-sm">+ Register for Event</Link>
          </div>

          {loading ? (
            <div style={{ padding: '3rem', textAlign: 'center' }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
          ) : getList().length === 0 ? (
            <div className="empty-state">
              <div className="icon">📋</div>
              <h3>No registrations yet</h3>
              <p>Browse events and register to see them here</p>
              <Link to="/events" className="btn btn-primary" style={{ marginTop: '1rem' }}>Browse Events</Link>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Event</th>
                    <th>Date</th>
                    <th>Venue</th>
                    <th>Status</th>
                    <th>Certificate</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {getList().map(reg => (
                    <tr key={reg._id}>
                      <td>
                        <div style={{ fontWeight: 600, color: 'var(--navy)', fontSize: '0.9rem' }}>{reg.event?.title}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--gray-400)' }}>{reg.event?.category}</div>
                      </td>
                      <td style={{ fontSize: '0.88rem', color: 'var(--gray-600)' }}>
                        {reg.event?.date ? format(new Date(reg.event.date), 'MMM dd, yyyy') : '—'}
                      </td>
                      <td style={{ fontSize: '0.88rem', color: 'var(--gray-600)' }}>{reg.event?.venue || '—'}</td>
                      <td><span className={`badge ${STATUS_COLORS[reg.status]}`}>{reg.status}</span></td>
                      <td>
                        {reg.certificateIssued
                          ? <span className="badge badge-success">✅ Available</span>
                          : <span style={{ color: 'var(--gray-400)', fontSize: '0.82rem' }}>—</span>}
                      </td>
                      <td>
                        <Link to={`/events/${reg.event?._id}`} className="btn btn-navy btn-sm">View</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
