import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { format } from 'date-fns';
import { useAuth } from '../context/AuthContext';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    axios.get('/api/admin/stats').then(({ data }) => {
      setStats(data); setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const handleLogout = () => { logout(); navigate('/'); };

  const sidebarLinks = [
    { id: 'overview', icon: '📊', label: 'Overview' },
    { id: 'events', icon: '🎉', label: 'Manage Events', to: '/admin/events' },
    { id: 'registrations', icon: '📋', label: 'Registrations', to: '/admin/registrations' },
  ];

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div style={{ padding: '0 1.5rem 1.5rem', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.5rem' }}>
            <div style={{ width: 42, height: 42, borderRadius: '50%', background: 'linear-gradient(135deg, var(--gold), var(--gold-dark))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, color: 'var(--navy)' }}>{user?.name?.[0]}</div>
            <div>
              <div style={{ color: 'white', fontWeight: 600, fontSize: '0.9rem' }}>{user?.name}</div>
              <span style={{ fontSize: '0.7rem', background: 'rgba(240,180,41,0.2)', color: 'var(--gold)', padding: '1px 7px', borderRadius: '50px' }}>Admin</span>
            </div>
          </div>
        </div>
        <div className="sidebar-section">Dashboard</div>
        {sidebarLinks.map(l => l.to ? (
          <Link key={l.id} to={l.to} className="sidebar-link">{l.icon} {l.label}</Link>
        ) : (
          <div key={l.id} className={`sidebar-link ${activeTab === l.id ? 'active' : ''}`} onClick={() => setActiveTab(l.id)}>
            {l.icon} {l.label}
          </div>
        ))}
        <div className="sidebar-section">Quick Actions</div>
        <Link to="/admin/events" className="sidebar-link">➕ Add New Event</Link>
        <Link to="/announcements" className="sidebar-link">📢 Announcements</Link>
        <div className="sidebar-link" onClick={handleLogout} style={{ marginTop: 'auto', color: 'rgba(239,68,68,0.7)' }}>🚪 Logout</div>
      </aside>

      <div className="dashboard-content">
        <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.8rem', color: 'var(--navy)', marginBottom: '0.3rem' }}>Admin Dashboard</h1>
        <p style={{ color: 'var(--gray-600)', marginBottom: '2rem' }}>Manage events, registrations and more.</p>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem' }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
        ) : stats && (
          <>
            <div className="stats-grid">
              {[['🎉', stats.totalEvents, 'Total Events', '#3b82f6'],
                ['👥', stats.totalStudents, 'Students', '#10b981'],
                ['📋', stats.totalOrganizers ?? 0, 'Organizers', '#8b5cf6'],
                ['🗒️', stats.totalRegistrations, 'Registrations', '#f59e0b'],
                ['📅', stats.upcomingEvents, 'Upcoming Events', '#ef4444']
              ].map(([icon, val, label, color]) => (
                <div key={label} className="stat-card" style={{ borderLeftColor: color }}>
                  <div className="stat-icon">{icon}</div>
                  <div className="stat-value">{val}</div>
                  <div className="stat-label">{label}</div>
                </div>
              ))}
            </div>

            {/* Category breakdown */}
            {stats.categoryStats?.length > 0 && (
              <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
                <h3 style={{ color: 'var(--navy)', marginBottom: '1.2rem', fontSize: '1rem' }}>Events by Category</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                  {stats.categoryStats.map(c => (
                    <div key={c._id} style={{ background: 'var(--gray-100)', borderRadius: '8px', padding: '0.5rem 1rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <span style={{ fontWeight: 700, color: 'var(--navy)' }}>{c._id}</span>
                      <span style={{ background: 'var(--gold)', color: 'var(--navy)', borderRadius: '50px', padding: '1px 8px', fontSize: '0.8rem', fontWeight: 700 }}>{c.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Recent Registrations */}
            <div className="card" style={{ overflow: 'hidden' }}>
              <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--gray-200)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ color: 'var(--navy)', fontSize: '1rem' }}>Recent Registrations</h3>
                <Link to="/admin/registrations" className="btn btn-navy btn-sm">View All</Link>
              </div>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr><th>Student</th><th>Event</th><th>Date</th><th>Status</th></tr>
                  </thead>
                  <tbody>
                    {stats.recentRegistrations?.map(r => (
                      <tr key={r._id}>
                        <td>
                          <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{r.student?.name}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--gray-400)' }}>{r.student?.email}</div>
                        </td>
                        <td style={{ fontSize: '0.88rem' }}>{r.event?.title}</td>
                        <td style={{ fontSize: '0.82rem', color: 'var(--gray-600)' }}>
                          {r.createdAt ? format(new Date(r.createdAt), 'MMM dd') : '—'}
                        </td>
                        <td>
                          <span className={`badge ${r.status === 'approved' ? 'badge-success' : r.status === 'rejected' ? 'badge-danger' : 'badge-pending'}`}>
                            {r.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
