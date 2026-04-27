import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

/* ─────────────────────────── LOGIN PAGE ─────────────────────────── */
export const LoginPage = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}! 👋`);
      if (user.role === 'admin') navigate('/admin');
      else if (user.role === 'organizer') navigate('/organizer');
      else navigate('/home');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    }
    setLoading(false);
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, var(--navy) 0%, var(--navy-light) 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
      <div style={{ background: 'white', borderRadius: 'var(--radius-lg)', padding: '2.5rem', width: '100%', maxWidth: '430px', boxShadow: 'var(--shadow-lg)' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <Link to="/" style={{ fontSize: '2rem', display: 'block', marginBottom: '0.5rem' }}>🎓</Link>
          <h2 style={{ color: 'var(--navy)', fontSize: '1.7rem', fontFamily: 'Playfair Display, serif' }}>Welcome Back</h2>
          <p style={{ color: 'var(--gray-600)', fontSize: '0.88rem' }}>Sign in to CampusFest Portal</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Campus Email</label>
            <input className="form-control" type="email" placeholder="you@rguktrkvl.ac.in" required
              value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input className="form-control" type="password" placeholder="••••••••" required
              value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: '0.5rem' }} disabled={loading}>
            {loading ? 'Signing in...' : '🔑 Login'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.9rem', color: 'var(--gray-600)' }}>
          No account yet? <Link to="/register" style={{ color: 'var(--gold-dark)', fontWeight: 600 }}>Create one free</Link>
        </p>

        {/* Demo credentials */}
        <div style={{ marginTop: '1.2rem', padding: '0.9rem', background: 'var(--gray-100)', borderRadius: '8px', fontSize: '0.76rem', color: 'var(--gray-600)' }}>
          <div style={{ fontWeight: 700, color: 'var(--navy)', marginBottom: '0.4rem' }}>🔐 Demo Credentials</div>
          {[
            ['Organizer', 'ramesh@rguktrkvl.ac.in', 'organizer123'],
            ['Student', 'arjun@rguktrkvl.ac.in', 'student123'],
          ].map(([role, email, pass]) => (
            <div key={role} style={{ marginBottom: '0.2rem' }}>
              <span style={{ fontWeight: 600 }}>{role}:</span> {email} / {pass}
            </div>
          ))}
        </div>

        <div style={{ textAlign: 'center', marginTop: '1rem' }}>
          <Link to="/" style={{ fontSize: '0.82rem', color: 'var(--gray-400)' }}>← Back to Home</Link>
        </div>
      </div>
    </div>
  );
};

/* ─────────────────────────── REGISTER PAGE ─────────────────────────── */
export const RegisterPage = () => {
  const [role, setRole] = useState('student');
  const [form, setForm] = useState({
    name: '', email: '', password: '', confirmPassword: '',
    phone: '', department: '',
    // Student fields
    rollNumber: '', year: '',
    // Organizer fields
    organizationName: '', designation: '',
  });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      toast.error('Passwords do not match'); return;
    }
    const email = form.email.trim().toLowerCase();
    const allowedEmails = ['@rguktrkv.ac.in', '@rgukt.ac.in', '@rgukt.in', '@student.rgukt.ac.in', '@college.edu'];
    if (!allowedEmails.some(domain => email.endsWith(domain))) {
      toast.error('Only RGUKT campus email addresses are allowed'); return;
    }
    setLoading(true);
    try {
      const payload = { name: form.name, email, password: form.password, phone: form.phone, department: form.department, role };
      if (role === 'student') { payload.rollNumber = form.rollNumber; payload.year = form.year; }
      if (role === 'organizer') { payload.organizationName = form.organizationName; payload.designation = form.designation; }
      await register(payload);
      toast.success('Account created! Welcome to CampusFest 🎉');
      navigate(role === 'organizer' ? '/organizer' : '/home');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    }
    setLoading(false);
  };

  const f = (field) => ({ value: form[field], onChange: e => setForm({ ...form, [field]: e.target.value }) });

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, var(--navy) 0%, var(--navy-light) 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
      <div style={{ background: 'white', borderRadius: 'var(--radius-lg)', padding: '2.5rem', width: '100%', maxWidth: '520px', boxShadow: 'var(--shadow-lg)' }}>
        <div style={{ textAlign: 'center', marginBottom: '1.8rem' }}>
          <Link to="/" style={{ fontSize: '2rem', display: 'block', marginBottom: '0.4rem' }}>🎓</Link>
          <h2 style={{ color: 'var(--navy)', fontSize: '1.7rem', fontFamily: 'Playfair Display, serif' }}>Create Account</h2>
          <p style={{ color: 'var(--gray-600)', fontSize: '0.88rem' }}>Join CampusFest — RGUKT RKV</p>
        </div>

        {/* Role Selector */}
        <div style={{ display: 'flex', background: 'var(--gray-100)', borderRadius: '10px', padding: '4px', marginBottom: '1.5rem' }}>
          {[['student', '🎓', 'Student'], ['organizer', '📋', 'Organizer']].map(([r, icon, label]) => (
            <button key={r} type="button" onClick={() => setRole(r)} style={{
              flex: 1, padding: '0.65rem', borderRadius: '8px', border: 'none', cursor: 'pointer',
              background: role === r ? 'var(--navy)' : 'transparent',
              color: role === r ? 'var(--gold)' : 'var(--gray-600)',
              fontWeight: role === r ? 700 : 500, fontSize: '0.9rem',
              transition: 'all 0.2s',
            }}>
              {icon} {label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group" style={{ gridColumn: '1/-1' }}>
              <label>Full Name *</label>
              <input className="form-control" placeholder="Your full name" required {...f('name')} />
            </div>

            <div className="form-group" style={{ gridColumn: '1/-1' }}>
              <label>Campus Email * <span style={{ fontSize: '0.75rem', color: 'var(--gold-dark)' }}>(RGUKT campus email only)</span></label>
              <input className="form-control" type="email" placeholder="you@rguktrkv.ac.in" required {...f('email')} />
            </div>

            <div className="form-group">
              <label>Password *</label>
              <input className="form-control" type="password" placeholder="Min 6 characters" required minLength={6} {...f('password')} />
            </div>
            <div className="form-group">
              <label>Confirm Password *</label>
              <input className="form-control" type="password" placeholder="Re-enter password" required minLength={6} {...f('confirmPassword')} />
            </div>

            <div className="form-group">
              <label>Phone Number</label>
              <input className="form-control" type="tel" placeholder="9876543210" {...f('phone')} />
            </div>
            <div className="form-group">
              <label>Department</label>
              <select className="form-control" {...f('department')}>
                <option value="">Select</option>
                {['CSE','ECE','EEE','ME','CE','MBA','MCA','Other'].map(d => <option key={d}>{d}</option>)}
              </select>
            </div>

            {/* Student-specific fields */}
            {role === 'student' && (
              <>
                <div className="form-group">
                  <label>ID Number / Roll No *</label>
                  <input className="form-control" placeholder="e.g. R200215" required {...f('rollNumber')} />
                </div>
                <div className="form-group">
                  <label>Year *</label>
                  <select className="form-control" required {...f('year')}>
                    <option value="">Select Year</option>
                    {['1st','2nd','3rd','4th'].map(y => <option key={y} value={y}>{y} Year</option>)}
                  </select>
                </div>
              </>
            )}

            {/* Organizer-specific fields */}
            {role === 'organizer' && (
              <>
                <div className="form-group" style={{ gridColumn: '1/-1' }}>
                  <label>Organization / Club / Dept Name *</label>
                  <input className="form-control" placeholder="e.g. AI Research Club" required {...f('organizationName')} />
                </div>
                <div className="form-group" style={{ gridColumn: '1/-1' }}>
                  <label>Your Designation *</label>
                  <input className="form-control" placeholder="e.g. Club Secretary / Faculty Coordinator" required {...f('designation')} />
                </div>
              </>
            )}
          </div>

          {/* Role info box */}
          <div style={{ background: role === 'organizer' ? 'rgba(59,130,246,0.07)' : 'rgba(240,180,41,0.07)', borderRadius: '8px', padding: '0.8rem', marginBottom: '1.2rem', fontSize: '0.8rem', color: 'var(--gray-600)', borderLeft: `3px solid ${role === 'organizer' ? 'var(--info)' : 'var(--gold)'}` }}>
            {role === 'student' && <span>✅ As a <strong>Student</strong>, you can browse events, register, and download certificates.</span>}
            {role === 'organizer' && <span>📋 As an <strong>Organizer</strong>, you can create events, view participant lists, and manage attendance.</span>}
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={loading}>
            {loading ? 'Creating account...' : `Create ${role === 'organizer' ? 'Organizer' : 'Student'} Account →`}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '1.3rem', fontSize: '0.9rem', color: 'var(--gray-600)' }}>
          Already have an account? <Link to="/login" style={{ color: 'var(--gold-dark)', fontWeight: 600 }}>Login here</Link>
        </p>
        <div style={{ textAlign: 'center', marginTop: '0.5rem' }}>
          <Link to="/" style={{ fontSize: '0.82rem', color: 'var(--gray-400)' }}>← Back to Home</Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;

