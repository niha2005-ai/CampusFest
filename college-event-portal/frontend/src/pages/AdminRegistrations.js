import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { format } from 'date-fns';
import { toast } from 'react-toastify';

const AdminRegistrations = () => {
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState('');
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    axios.get('/api/events', { params: { limit: 50 } }).then(({ data }) => setEvents(data.events));
  }, []);

  const fetchRegistrations = async (eventId) => {
    if (!eventId) return;
    setLoading(true);
    try {
      const { data } = await axios.get(`/api/registrations/event/${eventId}`);
      setRegistrations(data);
    } catch { toast.error('Failed to load'); }
    setLoading(false);
  };

  const handleEventChange = (e) => {
    setSelectedEvent(e.target.value);
    fetchRegistrations(e.target.value);
  };

  const updateStatus = async (regId, status) => {
    try {
      await axios.put(`/api/registrations/${regId}/status`, { status });
      setRegistrations(rs => rs.map(r => r._id === regId ? { ...r, status } : r));
      toast.success('Status updated');
    } catch { toast.error('Update failed'); }
  };

  const issueCert = async (regId) => {
    try {
      await axios.put(`/api/registrations/${regId}/certificate`);
      setRegistrations(rs => rs.map(r => r._id === regId ? { ...r, certificateIssued: true } : r));
      toast.success('Certificate issued! 🏆');
    } catch { toast.error('Failed'); }
  };

  const STATUS_OPTIONS = ['pending', 'approved', 'rejected', 'attended'];
  const STATUS_COLOR = { pending: 'badge-pending', approved: 'badge-success', rejected: 'badge-danger', attended: 'badge-navy' };

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          <div style={{ color: 'var(--gold)', fontWeight: 700, fontSize: '1rem' }}>⚙️ Admin Panel</div>
        </div>
        <div className="sidebar-section">Navigation</div>
        <Link to="/admin" className="sidebar-link">📊 Overview</Link>
        <Link to="/admin/events" className="sidebar-link">🎉 Events</Link>
        <Link to="/admin/registrations" className="sidebar-link active">📋 Registrations</Link>
      </aside>

      <div className="dashboard-content">
        <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.8rem', color: 'var(--navy)', marginBottom: '0.5rem' }}>Registrations</h1>
        <p style={{ color: 'var(--gray-600)', marginBottom: '2rem' }}>View and manage event registrations</p>

        {/* Event Selector */}
        <div className="card" style={{ padding: '1.2rem', marginBottom: '1.5rem' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Select Event to View Registrations</label>
            <select className="form-control" value={selectedEvent} onChange={handleEventChange} style={{ maxWidth: '500px' }}>
              <option value="">-- Choose an Event --</option>
              {events.map(ev => (
                <option key={ev._id} value={ev._id}>
                  {ev.title} — {format(new Date(ev.date), 'MMM dd, yyyy')} ({ev.registeredCount} registered)
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem' }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
        ) : !selectedEvent ? (
          <div className="empty-state">
            <div className="icon">📋</div>
            <h3>Select an event above</h3>
            <p>Choose an event to view its registrations</p>
          </div>
        ) : registrations.length === 0 ? (
          <div className="empty-state">
            <div className="icon">🔍</div>
            <h3>No registrations yet</h3>
            <p>No one has registered for this event</p>
          </div>
        ) : (
          <>
            <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
              {['All', 'pending', 'approved', 'attended', 'rejected'].map(s => (
                <span key={s} className={`badge ${s === 'All' ? 'badge-navy' : STATUS_COLOR[s] || 'badge-gold'}`} style={{ cursor: 'pointer', padding: '0.35rem 0.8rem' }}>
                  {s} ({s === 'All' ? registrations.length : registrations.filter(r => r.status === s).length})
                </span>
              ))}
            </div>
            <div className="card" style={{ overflow: 'hidden' }}>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr><th>Student</th><th>Roll No</th><th>Dept/Year</th><th>Phone</th><th>Status</th><th>Certificate</th><th>Actions</th></tr>
                  </thead>
                  <tbody>
                    {registrations.map(reg => (
                      <tr key={reg._id}>
                        <td>
                          <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{reg.student?.name}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--gray-400)' }}>{reg.student?.email}</div>
                        </td>
                        <td style={{ fontSize: '0.85rem' }}>{reg.student?.rollNumber || '—'}</td>
                        <td style={{ fontSize: '0.85rem' }}>
                          {reg.student?.department && <span>{reg.student.department}</span>}
                          {reg.student?.year && <span style={{ color: 'var(--gray-400)', marginLeft: '4px' }}>• {reg.student.year}</span>}
                        </td>
                        <td style={{ fontSize: '0.85rem' }}>{reg.student?.phone || '—'}</td>
                        <td>
                          <select
                            value={reg.status}
                            onChange={e => updateStatus(reg._id, e.target.value)}
                            style={{ padding: '3px 6px', borderRadius: '6px', border: '1px solid var(--gray-200)', fontSize: '0.82rem', cursor: 'pointer' }}
                          >
                            {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                          </select>
                        </td>
                        <td>
                          {reg.certificateIssued
                            ? <span className="badge badge-success">✅ Issued</span>
                            : reg.status === 'attended'
                              ? <button onClick={() => issueCert(reg._id)} className="btn btn-success btn-sm">Issue 🏆</button>
                              : <span style={{ color: 'var(--gray-400)', fontSize: '0.8rem' }}>—</span>
                          }
                        </td>
                        <td>
                          <span style={{ fontSize: '0.78rem', color: 'var(--gray-400)' }}>
                            {reg.createdAt ? format(new Date(reg.createdAt), 'MMM dd') : '—'}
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

export default AdminRegistrations;
