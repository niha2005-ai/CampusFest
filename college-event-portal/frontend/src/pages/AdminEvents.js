import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { format } from 'date-fns';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

const EMPTY_FORM = {
  title: '', category: 'Technical', description: '', date: '', time: '',
  venue: '', organizer: '', organizerContact: '', totalSeats: 100,
  eligibility: '', isPaid: false, fee: 0, registrationDeadline: '',
  image: '', tags: ''
};

const AdminEvents = () => {
  const { logout } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const fetchEvents = async () => {
    try {
      const { data } = await axios.get('/api/events', { params: { limit: 50 } });
      setEvents(data.events);
    } catch { toast.error('Failed to load events'); }
    setLoading(false);
  };

  useEffect(() => { fetchEvents(); }, []);

  const openCreate = () => { setEditing(null); setForm(EMPTY_FORM); setShowModal(true); };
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
        toast.success('Event created!');
      }
      setShowModal(false);
      fetchEvents();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    }
    setSaving(false);
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete "${title}"?`)) return;
    try {
      await axios.delete(`/api/events/${id}`);
      toast.success('Event deleted');
      fetchEvents();
    } catch { toast.error('Delete failed'); }
  };

  const f = (field) => ({ value: form[field], onChange: e => setForm({ ...form, [field]: e.target.value }) });

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          <div style={{ color: 'var(--gold)', fontWeight: 700, fontSize: '1rem' }}>⚙️ Admin Panel</div>
        </div>
        <div className="sidebar-section">Navigation</div>
        <Link to="/admin" className="sidebar-link">📊 Overview</Link>
        <Link to="/admin/events" className="sidebar-link active">🎉 Events</Link>
        <Link to="/admin/registrations" className="sidebar-link">📋 Registrations</Link>
        <div className="sidebar-section">Actions</div>
        <div className="sidebar-link" onClick={openCreate}>➕ Add New Event</div>
      </aside>

      <div className="dashboard-content">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.8rem', color: 'var(--navy)' }}>Manage Events</h1>
            <p style={{ color: 'var(--gray-600)' }}>{events.length} events total</p>
          </div>
          <button onClick={openCreate} className="btn btn-primary">➕ Add New Event</button>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem' }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
        ) : (
          <div className="card" style={{ overflow: 'hidden' }}>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Event</th><th>Category</th><th>Date</th><th>Seats</th><th>Registered</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {events.map(ev => (
                    <tr key={ev._id}>
                      <td>
                        <div style={{ fontWeight: 600, color: 'var(--navy)', fontSize: '0.92rem' }}>{ev.title}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--gray-400)' }}>by {ev.organizer}</div>
                      </td>
                      <td><span className="badge badge-gold">{ev.category}</span></td>
                      <td style={{ fontSize: '0.85rem' }}>{format(new Date(ev.date), 'MMM dd, yyyy')}</td>
                      <td style={{ fontSize: '0.85rem' }}>{ev.totalSeats}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <div style={{ flex: 1, height: '6px', background: 'var(--gray-200)', borderRadius: '3px', overflow: 'hidden', minWidth: '50px' }}>
                            <div style={{ height: '100%', background: 'var(--gold)', borderRadius: '3px', width: `${(ev.registeredCount / ev.totalSeats) * 100}%` }} />
                          </div>
                          <span style={{ fontSize: '0.82rem', color: 'var(--gray-600)' }}>{ev.registeredCount}</span>
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button onClick={() => openEdit(ev)} className="btn btn-navy btn-sm">Edit</button>
                          <button onClick={() => handleDelete(ev._id, ev.title)} className="btn btn-danger btn-sm">Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowModal(false); }}>
          <div className="modal" style={{ maxWidth: '680px' }}>
            <div className="modal-header">
              <h2>{editing ? 'Edit Event' : 'Create New Event'}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSave}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group" style={{ gridColumn: '1/-1' }}>
                  <label>Event Title *</label>
                  <input className="form-control" required placeholder="e.g. AI Workshop 2025" {...f('title')} />
                </div>
                <div className="form-group">
                  <label>Category *</label>
                  <select className="form-control" required {...f('category')}>
                    {['Technical','Cultural','Sports','Workshop','Seminar','Other'].map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Organizer *</label>
                  <input className="form-control" required placeholder="Dept/Club name" {...f('organizer')} />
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
                  <input className="form-control" required placeholder="Seminar Hall / Auditorium" {...f('venue')} />
                </div>
                <div className="form-group" style={{ gridColumn: '1/-1' }}>
                  <label>Description *</label>
                  <textarea className="form-control" required rows={3} placeholder="Event description..." {...f('description')} />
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
                  <label>Organizer Contact</label>
                  <input className="form-control" placeholder="Email / phone" {...f('organizerContact')} />
                </div>
                <div className="form-group">
                  <label>Image URL</label>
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
                  {saving ? 'Saving...' : (editing ? 'Update Event' : 'Create Event')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminEvents;
