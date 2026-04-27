import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { format } from 'date-fns';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

const EMPTY_FORM = {
  title: '', category: 'Technical', description: '', date: '', time: '',
  venue: '', organizer: '', organizerContact: '', totalSeats: 100,
  eligibility: '', isPaid: false, fee: 0, registrationDeadline: '', image: '', tags: ''
};

const STATUS_COLOR = { pending: 'badge-pending', approved: 'badge-success', rejected: 'badge-danger', attended: 'badge-navy' };

const OrganizerDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [myEvents, setMyEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [registrations, setRegistrations] = useState([]);
  const [loadingRegs, setLoadingRegs] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ ...EMPTY_FORM, organizer: user?.organizationName || user?.name || '' });
  const [saving, setSaving] = useState(false);
  const [notifyMsg, setNotifyMsg] = useState('');
  const [notifying, setNotifying] = useState(false);
  const [announcements, setAnnouncements] = useState([]);
  const [loadingAnnouncements, setLoadingAnnouncements] = useState(false);
  const [announcementForm, setAnnouncementForm] = useState({ title: '', content: '', type: 'info' });
  const [announcementSaving, setAnnouncementSaving] = useState(false);

  useEffect(() => {
    fetchStats();
    fetchMyEvents();
    fetchAnnouncements();
  }, []);

  const fetchStats = async () => {
    try { const { data } = await axios.get('/api/organizer/stats'); setStats(data); } catch { }
  };

  const fetchMyEvents = async () => {
    try { const { data } = await axios.get('/api/events/my'); setMyEvents(data); } catch { }
  };

  const fetchRegistrations = async (eventId) => {
    setLoadingRegs(true);
    try {
      const { data } = await axios.get(`/api/organizer/events/${eventId}/registrations`);
      setRegistrations(data.registrations);
      setSelectedEvent(data.event);
    } catch { toast.error('Failed to load registrations'); }
    setLoadingRegs(false);
  };

  const handleEventSelect = (ev) => {
    setActiveTab('registrations');
    fetchRegistrations(ev._id);
  };

  const openCreate = () => {
    setEditing(null);
    setForm({ ...EMPTY_FORM, organizer: user?.organizationName || user?.name || '' });
    setShowModal(true);
  };
  const openEdit = (ev) => {
    setEditing(ev._id);
    setForm({
      title: ev.title, category: ev.category, description: ev.description,
      date: ev.date?.split('T')[0] || '', time: ev.time, venue: ev.venue,
      organizer: ev.organizer, organizerContact: ev.organizerContact || '',
      totalSeats: ev.totalSeats, eligibility: ev.eligibility || '',
      isPaid: ev.isPaid, fee: ev.fee, image: ev.image || '',
      registrationDeadline: ev.registrationDeadline?.split('T')[0] || '',
      tags: ev.tags?.join(', ') || ''
    });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, tags: form.tags ? form.tags.split(',').map(t => t.trim()) : [] };
      if (editing) {
        await axios.put(`/api/events/${editing}`, payload);
        toast.success('Event updated!');
      } else {
        await axios.post('/api/events', payload);
        toast.success('Event created! 🎉');
      }
      if (showModal) {
        setShowModal(false);
      }
      fetchMyEvents();
      fetchStats();
    } catch (err) { toast.error(err.response?.data?.message || 'Save failed'); }
    setSaving(false);
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete "${title}"?`)) return;
    try {
      await axios.delete(`/api/events/${id}`);
      toast.success('Event deleted');
      fetchMyEvents(); fetchStats();
    } catch { toast.error('Delete failed'); }
  };

  const updateStatus = async (regId, status) => {
    try {
      await axios.put(`/api/organizer/registrations/${regId}/status`, { status });
      setRegistrations(rs => rs.map(r => r._id === regId ? { ...r, status } : r));
      toast.success('Status updated');
    } catch { toast.error('Update failed'); }
  };

  const issueCert = async (regId) => {
    try {
      await axios.put(`/api/organizer/registrations/${regId}/certificate`);
      setRegistrations(rs => rs.map(r => r._id === regId ? { ...r, certificateIssued: true } : r));
      toast.success('Certificate issued! 🏆');
    } catch { toast.error('Failed'); }
  };

  const sendNotify = async () => {
    if (!selectedEvent || !notifyMsg.trim()) return;
    setNotifying(true);
    try {
      const { data } = await axios.post('/api/organizer/notify', { eventId: selectedEvent._id, message: notifyMsg });
      toast.success(`Notification sent to ${data.recipients.length} students`);
      setNotifyMsg('');
    } catch { toast.error('Notify failed'); }
    setNotifying(false);
  };

  const fetchAnnouncements = async () => {
    setLoadingAnnouncements(true);
    try {
      const { data } = await axios.get('/api/announcements');
      setAnnouncements(data);
    } catch {
      toast.error('Failed to load announcements');
    }
    setLoadingAnnouncements(false);
  };

  const handleAnnouncementSave = async (e) => {
    e.preventDefault();
    if (!announcementForm.title.trim() || !announcementForm.content.trim()) return;
    setAnnouncementSaving(true);
    try {
      const { data } = await axios.post('/api/announcements', announcementForm);
      setAnnouncements(a => [data, ...a]);
      setAnnouncementForm({ title: '', content: '', type: 'info' });
      toast.success('Announcement posted!');
    } catch { toast.error('Failed to post announcement'); }
    setAnnouncementSaving(false);
  };

  const handleAnnouncementDelete = async (id) => {
    if (!window.confirm('Delete this announcement?')) return;
    try {
      await axios.delete(`/api/announcements/${id}`);
      setAnnouncements(a => a.filter(x => x._id !== id));
      toast.success('Announcement deleted');
    } catch { toast.error('Delete failed'); }
  };

  const f = (field) => ({ value: form[field], onChange: e => setForm({ ...form, [field]: e.target.value }) });

  const tabs = [
    { id: 'overview', icon: '📊', label: 'Overview' },
    { id: 'events', icon: '🎉', label: 'My Events' },
    { id: 'announcements', icon: '📢', label: 'Announcements' },
    { id: 'registrations', icon: '👥', label: 'Registrations' },
    { id: 'reports', icon: '📈', label: 'Reports' },
  ];

  return (
    <div className="dashboard-layout">
      {/* ── Sidebar ── */}
      <aside className="sidebar">
        <div style={{ padding: '0 1.5rem 1.2rem', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.5rem' }}>
            <div style={{ width: 42, height: 42, borderRadius: '50%', background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, color: 'white', fontSize: '1rem' }}>
              {user?.name?.[0]}
            </div>
            <div>
              <div style={{ color: 'white', fontWeight: 600, fontSize: '0.88rem' }}>{user?.name}</div>
              <span style={{ fontSize: '0.68rem', background: 'rgba(59,130,246,0.25)', color: '#93c5fd', padding: '1px 7px', borderRadius: '50px' }}>
                📋 Organizer
              </span>
            </div>
          </div>
          {user?.organizationName && (
            <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', marginTop: '0.3rem' }}>
              🏛️ {user.organizationName}
            </div>
          )}
        </div>
        <div className="sidebar-section">Dashboard</div>
        {tabs.map(t => (
          <div key={t.id} className={`sidebar-link ${activeTab === t.id ? 'active' : ''}`} onClick={() => setActiveTab(t.id)}>
            <span style={{ marginRight: '0.5rem' }}>{t.icon}</span>{t.label}
          </div>
        ))}
        <div className="sidebar-section">Actions</div>
        <div className="sidebar-link" onClick={openCreate}>➕ Add New Event</div>
        <Link to="/home" className="sidebar-link">🌐 View Portal</Link>
        <div className="sidebar-link" onClick={() => { logout(); navigate('/'); }} style={{ color: 'rgba(239,68,68,0.7)', marginTop: '1rem' }}>
          🚪 Logout
        </div>
      </aside>

      {/* ── Main Content ── */}
      <div className="dashboard-content">

        {/* ── OVERVIEW TAB ── */}
        {activeTab === 'overview' && (
          <>
            <div style={{ marginBottom: '2rem' }}>
              <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.8rem', color: 'var(--navy)' }}>
                Welcome, {user?.name?.split(' ')[0]}! 👋
              </h1>
              <p style={{ color: 'var(--gray-600)' }}>
                {user?.organizationName && <><strong>{user.organizationName}</strong> · </>}{user?.designation}
              </p>
            </div>

            <div className="stats-grid">
              {[
                ['🎉', stats?.totalEvents ?? '—', 'My Events', '#3b82f6'],
                ['👥', stats?.totalRegistrations ?? '—', 'Total Registrations', '#10b981'],
                ['⏳', stats?.pendingApprovals ?? '—', 'Pending Approvals', '#f59e0b'],
                ['📅', stats?.upcomingEvents ?? '—', 'Upcoming Events', '#8b5cf6'],
              ].map(([icon, val, label, color]) => (
                <div key={label} className="stat-card" style={{ borderLeftColor: color }}>
                  <div className="stat-icon">{icon}</div>
                  <div className="stat-value">{val}</div>
                  <div className="stat-label">{label}</div>
                </div>
              ))}
            </div>

            {/* Recent registrations */}
            {stats?.recentRegistrations?.length > 0 && (
              <div className="card" style={{ overflow: 'hidden' }}>
                <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--gray-200)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3 style={{ color: 'var(--navy)', fontSize: '1rem' }}>Recent Registrations</h3>
                  <button className="btn btn-navy btn-sm" onClick={() => setActiveTab('registrations')}>View All</button>
                </div>
                <div className="table-wrap">
                  <table>
                    <thead><tr><th>Student</th><th>Event</th><th>Date</th><th>Status</th></tr></thead>
                    <tbody>
                      {stats.recentRegistrations.map(r => (
                        <tr key={r._id}>
                          <td>
                            <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{r.student?.name}</div>
                            <div style={{ fontSize: '0.74rem', color: 'var(--gray-400)' }}>{r.student?.email}</div>
                          </td>
                          <td style={{ fontSize: '0.85rem' }}>{r.event?.title}</td>
                          <td style={{ fontSize: '0.8rem', color: 'var(--gray-500)' }}>
                            {r.createdAt ? format(new Date(r.createdAt), 'MMM dd') : '—'}
                          </td>
                          <td><span className={`badge ${STATUS_COLOR[r.status]}`}>{r.status}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}

        {/* ── MY EVENTS TAB ── */}
        {activeTab === 'events' && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.8rem', color: 'var(--navy)' }}>My Events</h1>
                <p style={{ color: 'var(--gray-600)' }}>{myEvents.length} event{myEvents.length !== 1 ? 's' : ''} created</p>
              </div>
              <button onClick={openCreate} className="btn btn-primary">➕ Create Event</button>
            </div>

            {myEvents.length === 0 ? (
              <div className="empty-state">
                <div className="icon">🎉</div>
                <h3>No events yet</h3>
                <p>Create your first event to get started</p>
                <button onClick={openCreate} className="btn btn-primary" style={{ marginTop: '1rem' }}>Create Event</button>
              </div>
            ) : (
              <div className="card" style={{ overflow: 'hidden' }}>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr><th>Event</th><th>Category</th><th>Date & Venue</th><th>Seats</th><th>Registrations</th><th>Actions</th></tr>
                    </thead>
                    <tbody>
                      {myEvents.map(ev => (
                        <tr key={ev._id}>
                          <td>
                            <div style={{ fontWeight: 600, color: 'var(--navy)', fontSize: '0.92rem' }}>{ev.title}</div>
                            <div style={{ fontSize: '0.74rem', color: 'var(--gray-400)' }}>{ev.isPaid ? `₹${ev.fee}` : 'Free'}</div>
                          </td>
                          <td><span className="badge badge-gold">{ev.category}</span></td>
                          <td>
                            <div style={{ fontSize: '0.85rem' }}>{format(new Date(ev.date), 'MMM dd, yyyy')}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)' }}>📍 {ev.venue}</div>
                          </td>
                          <td style={{ fontSize: '0.85rem' }}>{ev.totalSeats}</td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <div style={{ flex: 1, height: '6px', background: 'var(--gray-200)', borderRadius: '3px', overflow: 'hidden', minWidth: '50px' }}>
                                <div style={{ height: '100%', background: 'var(--gold)', borderRadius: '3px', width: `${Math.min((ev.registeredCount / ev.totalSeats) * 100, 100)}%` }} />
                              </div>
                              <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--navy)' }}>{ev.registeredCount}</span>
                            </div>
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                              <button onClick={() => handleEventSelect(ev)} className="btn btn-navy btn-sm">👥 Students</button>
                              <button onClick={() => openEdit(ev)} className="btn btn-sm" style={{ background: 'var(--info)', color: 'white' }}>Edit</button>
                              <button onClick={() => handleDelete(ev._id, ev.title)} className="btn btn-danger btn-sm">✕</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}


        {/* ── REGISTRATIONS TAB ── */}
        {activeTab === 'registrations' && (
          <>
            <div style={{ marginBottom: '2rem' }}>
              <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.8rem', color: 'var(--navy)' }}>Student Registrations</h1>
              <p style={{ color: 'var(--gray-600)' }}>View and manage participants for your events</p>
            </div>

            {/* Event selector */}
            <div className="card" style={{ padding: '1.2rem', marginBottom: '1.5rem' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Select Your Event</label>
                <select className="form-control" style={{ maxWidth: '500px' }}
                  value={selectedEvent?._id || ''}
                  onChange={e => { const ev = myEvents.find(x => x._id === e.target.value); if (ev) fetchRegistrations(ev._id); }}>
                  <option value="">-- Choose an event --</option>
                  {myEvents.map(ev => (
                    <option key={ev._id} value={ev._id}>
                      {ev.title} — {format(new Date(ev.date), 'MMM dd, yyyy')} ({ev.registeredCount} students)
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {loadingRegs ? (
              <div style={{ textAlign: 'center', padding: '3rem' }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
            ) : !selectedEvent ? (
              <div className="empty-state">
                <div className="icon">👥</div>
                <h3>Select an event above</h3>
                <p>Choose one of your events to view its registrations</p>
              </div>
            ) : (
              <>
                {/* Event summary */}
                <div className="card" style={{ padding: '1.2rem', marginBottom: '1.2rem', borderLeft: '4px solid var(--gold)', display: 'flex', gap: '2rem', flexWrap: 'wrap', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 700, color: 'var(--navy)', fontSize: '1rem' }}>{selectedEvent.title}</div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--gray-500)' }}>📅 {format(new Date(selectedEvent.date), 'EEEE, MMM dd, yyyy')} • 📍 {selectedEvent.venue}</div>
                  </div>
                  <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
                    {[
                      [registrations.length, 'Registered'],
                      [registrations.filter(r => r.status === 'approved').length, 'Approved'],
                      [registrations.filter(r => r.status === 'attended').length, 'Attended'],
                      [registrations.filter(r => r.status === 'pending').length, 'Pending'],
                    ].map(([val, label]) => (
                      <div key={label} style={{ textAlign: 'center' }}>
                        <div style={{ fontWeight: 800, fontSize: '1.4rem', color: 'var(--navy)' }}>{val}</div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--gray-500)', textTransform: 'uppercase' }}>{label}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Notification panel */}
                <div className="card" style={{ padding: '1rem 1.2rem', marginBottom: '1.2rem', display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--navy)', whiteSpace: 'nowrap' }}>📣 Notify Students:</span>
                  <input className="form-control" placeholder="Type notification message..." style={{ flex: 1, minWidth: '200px' }}
                    value={notifyMsg} onChange={e => setNotifyMsg(e.target.value)} />
                  <button className="btn btn-primary btn-sm" onClick={sendNotify} disabled={notifying || !notifyMsg.trim()}>
                    {notifying ? 'Sending...' : 'Send'}
                  </button>
                </div>

                {registrations.length === 0 ? (
                  <div className="empty-state"><div className="icon">👤</div><h3>No registrations yet</h3></div>
                ) : (
                  <div className="card" style={{ overflow: 'hidden' }}>
                    <div className="table-wrap">
                      <table>
                        <thead>
                          <tr><th>#</th><th>Student Details</th><th>ID / Roll No</th><th>Dept & Year</th><th>Phone</th><th>Registered On</th><th>Status</th><th>Certificate</th></tr>
                        </thead>
                        <tbody>
                          {registrations.map((reg, idx) => (
                            <tr key={reg._id}>
                              <td style={{ color: 'var(--gray-400)', fontSize: '0.82rem' }}>{idx + 1}</td>
                              <td>
                                <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--navy)' }}>{reg.student?.name}</div>
                                <div style={{ fontSize: '0.74rem', color: 'var(--gray-400)' }}>{reg.student?.email}</div>
                              </td>
                              <td style={{ fontSize: '0.85rem' }}>{reg.student?.rollNumber || '—'}</td>
                              <td style={{ fontSize: '0.85rem' }}>
                                {reg.student?.department || '—'}
                                {reg.student?.year && <span style={{ color: 'var(--gray-400)', marginLeft: '4px' }}>• {reg.student.year}</span>}
                              </td>
                              <td style={{ fontSize: '0.85rem' }}>{reg.student?.phone || '—'}</td>
                              <td style={{ fontSize: '0.78rem', color: 'var(--gray-500)' }}>
                                {reg.createdAt ? format(new Date(reg.createdAt), 'MMM dd, yyyy') : '—'}
                              </td>
                              <td>
                                <select value={reg.status}
                                  onChange={e => updateStatus(reg._id, e.target.value)}
                                  style={{ padding: '3px 6px', borderRadius: '6px', border: '1px solid var(--gray-200)', fontSize: '0.8rem', cursor: 'pointer' }}>
                                  {['pending','approved','rejected','attended'].map(s => <option key={s}>{s}</option>)}
                                </select>
                              </td>
                              <td>
                                {reg.certificateIssued
                                  ? <span className="badge badge-success" style={{ fontSize: '0.72rem' }}>✅ Issued</span>
                                  : reg.status === 'attended'
                                    ? <button onClick={() => issueCert(reg._id)} className="btn btn-success btn-sm">Issue 🏆</button>
                                    : <span style={{ color: 'var(--gray-300)', fontSize: '0.78rem' }}>—</span>}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </>
            )}
          </>
        )}

        {activeTab === 'announcements' && (
          <>
            <div style={{ marginBottom: '2rem' }}>
              <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.8rem', color: 'var(--navy)' }}>Announcements</h1>
              <p style={{ color: 'var(--gray-600)' }}>Share updates and notices with students from your dashboard.</p>
            </div>

            <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
              <form onSubmit={handleAnnouncementSave}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group" style={{ gridColumn: '1/-1' }}>
                    <label>Title *</label>
                    <input className="form-control" required placeholder="Announcement title" value={announcementForm.title} onChange={e => setAnnouncementForm({ ...announcementForm, title: e.target.value })} />
                  </div>
                  <div className="form-group" style={{ gridColumn: '1/-1' }}>
                    <label>Content *</label>
                    <textarea className="form-control" required rows={4} placeholder="Write your student announcement..." value={announcementForm.content} onChange={e => setAnnouncementForm({ ...announcementForm, content: e.target.value })} />
                  </div>
                  <div className="form-group" style={{ maxWidth: '240px' }}>
                    <label>Type</label>
                    <select className="form-control" value={announcementForm.type} onChange={e => setAnnouncementForm({ ...announcementForm, type: e.target.value })}>
                      {['info','warning','success','urgent'].map(type => <option key={type} value={type}>{type}</option>)}
                    </select>
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
                  <button type="submit" className="btn btn-primary" disabled={announcementSaving}>
                    {announcementSaving ? 'Posting...' : 'Post Announcement'}
                  </button>
                </div>
              </form>
            </div>

            {loadingAnnouncements ? (
              <div style={{ textAlign: 'center', padding: '3rem' }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
            ) : announcements.length === 0 ? (
              <div className="empty-state"><div className="icon">📢</div><h3>No announcements yet</h3><p>Post an announcement to notify students.</p></div>
            ) : (
              <div className="card" style={{ overflow: 'hidden' }}>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr><th>Title</th><th>Type</th><th>Date</th><th>Action</th></tr>
                    </thead>
                    <tbody>
                      {announcements.map(ann => (
                        <tr key={ann._id}>
                          <td>
                            <div style={{ fontWeight: 600, color: 'var(--navy)' }}>{ann.title}</div>
                            <div style={{ fontSize: '0.82rem', color: 'var(--gray-500)' }}>{ann.content?.slice(0, 90)}{ann.content?.length > 90 ? '...' : ''}</div>
                          </td>
                          <td style={{ textTransform: 'capitalize' }}>{ann.type}</td>
                          <td style={{ fontSize: '0.85rem', color: 'var(--gray-500)' }}>{ann.createdAt ? format(new Date(ann.createdAt), 'MMM dd, yyyy') : '—'}</td>
                          <td>
                            {String(ann.createdBy) === user?._id && (
                              <button onClick={() => handleAnnouncementDelete(ann._id)} className="btn btn-danger btn-sm">Delete</button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}

        {/* ── REPORTS TAB ── */}
        {activeTab === 'reports' && (
          <>
            <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.8rem', color: 'var(--navy)', marginBottom: '2rem' }}>Reports</h1>
            {myEvents.length === 0 ? (
              <div className="empty-state"><div className="icon">📈</div><h3>No events to report on yet</h3></div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.2rem' }}>
                {myEvents.map(ev => {
                  const fill = ev.totalSeats > 0 ? Math.round((ev.registeredCount / ev.totalSeats) * 100) : 0;
                  return (
                    <div key={ev._id} className="card" style={{ padding: '1.3rem' }}>
                      <div style={{ fontWeight: 700, color: 'var(--navy)', marginBottom: '0.3rem', fontSize: '0.95rem' }}>{ev.title}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--gray-500)', marginBottom: '0.8rem' }}>
                        📅 {format(new Date(ev.date), 'MMM dd, yyyy')} • <span className="badge badge-gold" style={{ fontSize: '0.7rem', padding: '2px 7px' }}>{ev.category}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: 'var(--gray-600)', marginBottom: '4px' }}>
                        <span>{ev.registeredCount} / {ev.totalSeats} registered</span>
                        <span style={{ fontWeight: 700, color: fill > 80 ? 'var(--danger)' : 'var(--success)' }}>{fill}%</span>
                      </div>
                      <div style={{ background: 'var(--gray-200)', borderRadius: '50px', height: '8px', overflow: 'hidden', marginBottom: '0.8rem' }}>
                        <div style={{ height: '100%', width: `${fill}%`, background: fill > 80 ? 'var(--danger)' : 'var(--gold)', borderRadius: '50px', transition: 'width 0.5s' }} />
                      </div>
                      <button onClick={() => { setActiveTab('registrations'); fetchRegistrations(ev._id); }}
                        className="btn btn-navy btn-sm" style={{ width: '100%', justifyContent: 'center' }}>
                        View Student List →
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>

      {/* ── CREATE / EDIT EVENT MODAL ── */}
      {showModal && (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setShowModal(false); }}>
          <div className="modal" style={{ maxWidth: '680px' }}>
            <div className="modal-header">
              <h2 style={{ color: 'var(--navy)' }}>{editing ? '✏️ Edit Event' : '➕ Create New Event'}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSave}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group" style={{ gridColumn: '1/-1' }}>
                  <label>Event Name *</label>
                  <input className="form-control" required placeholder="e.g. AI Workshop 2025" {...f('title')} />
                </div>
                <div className="form-group">
                  <label>Category *</label>
                  <select className="form-control" required {...f('category')}>
                    {['Technical','Cultural','Sports','Workshop','Seminar','Other'].map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Organizer Name *</label>
                  <input className="form-control" required {...f('organizer')} />
                </div>
                <div className="form-group" style={{ gridColumn: '1/-1' }}>
                  <label>Description *</label>
                  <textarea className="form-control" required rows={3} placeholder="Describe your event..." {...f('description')} />
                </div>
                <div className="form-group">
                  <label>Date *</label>
                  <input className="form-control" type="date" required {...f('date')} />
                </div>
                <div className="form-group">
                  <label>Time *</label>
                  <input className="form-control" placeholder="10:00 AM" required {...f('time')} />
                </div>
                <div className="form-group" style={{ gridColumn: '1/-1' }}>
                  <label>Venue *</label>
                  <input className="form-control" required placeholder="Seminar Hall / Lab Block..." {...f('venue')} />
                </div>
                <div className="form-group">
                  <label>Total Seats *</label>
                  <input className="form-control" type="number" min={1} required {...f('totalSeats')} />
                </div>
                <div className="form-group">
                  <label>Registration Deadline</label>
                  <input className="form-control" type="date" {...f('registrationDeadline')} />
                </div>
                <div className="form-group">
                  <label>Eligibility</label>
                  <input className="form-control" placeholder="All students / CSE only..." {...f('eligibility')} />
                </div>
                <div className="form-group">
                  <label>Contact</label>
                  <input className="form-control" placeholder="Email or phone" {...f('organizerContact')} />
                </div>
                <div className="form-group" style={{ gridColumn: '1/-1' }}>
                  <label>Image URL (optional)</label>
                  <input className="form-control" placeholder="https://..." {...f('image')} />
                </div>
                <div className="form-group">
                  <label>Tags (comma separated)</label>
                  <input className="form-control" placeholder="AI, ML, workshop" {...f('tags')} />
                </div>
                <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <input type="checkbox" id="isPaid" checked={form.isPaid}
                    onChange={e => setForm({ ...form, isPaid: e.target.checked })} />
                  <label htmlFor="isPaid" style={{ marginBottom: 0 }}>Paid Event</label>
                </div>
                {form.isPaid && (
                  <div className="form-group">
                    <label>Fee (₹)</label>
                    <input className="form-control" type="number" min={0} {...f('fee')} />
                  </div>
                )}
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
                <button type="button" className="btn btn-navy" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : (editing ? 'Update Event' : '🎉 Create Event')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrganizerDashboard;
