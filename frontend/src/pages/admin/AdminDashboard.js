import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar';
import { StatCard, EmptyState, Badge } from '../../components/common/UI';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { formatDate, formatFee } from '../../utils/helpers';

export default function AdminDashboard() {
  const [tab, setTab] = useState('overview');
  const { logout } = useAuth();
  const navigate = useNavigate();

  const sideItems = [
    { key: 'overview',      icon: '📊', label: 'Overview' },
    { key: 'colleges',      icon: '🏫', label: 'Colleges' },
    { key: 'events',        icon: '🎪', label: 'All Events' },
    { key: 'students',      icon: '👤', label: 'Students' },
    { key: 'registrations', icon: '📋', label: 'Registrations' },
  ];

  return (
    <div style={{ minHeight: '100vh', background: '#f0f2f7', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <div style={{ display: 'flex', flex: 1, height: 'calc(100vh - 64px)', overflow: 'hidden' }}>

        {/* Sidebar */}
        <aside style={{ width: 230, background: '#fff', borderRight: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
          <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 38, height: 38, borderRadius: 8, background: '#dc2626', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>🛡️</div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 14, color: '#0f172a' }}>Admin Panel</div>
              <div style={{ fontSize: 11, color: '#94a3b8' }}>Platform Administrator</div>
            </div>
          </div>
          <nav style={{ flex: 1, padding: '8px 0' }}>
            {sideItems.map(item => (
              <button key={item.key} onClick={() => setTab(item.key)} style={{
                width: '100%', display: 'flex', alignItems: 'center', gap: 10,
                padding: '11px 1.25rem', border: 'none',
                borderLeft: `3px solid ${tab === item.key ? '#1a237e' : 'transparent'}`,
                background: tab === item.key ? '#eef2ff' : 'transparent',
                color: tab === item.key ? '#1a237e' : '#475569',
                fontWeight: tab === item.key ? 700 : 500,
                fontSize: 14, cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit',
              }}>
                <span style={{ width: 20, textAlign: 'center' }}>{item.icon}</span>
                {item.label}
              </button>
            ))}
          </nav>
          <button onClick={() => { logout(); navigate('/'); }} style={{ margin: '1rem', padding: '9px 14px', background: 'none', border: '1.5px solid #e2e8f0', borderRadius: 8, color: '#475569', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left' }}>
            🚪 Logout
          </button>
        </aside>

        {/* Main Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem' }}>
          {tab === 'overview'      && <AdminOverview />}
          {tab === 'colleges'      && <AdminColleges />}
          {tab === 'events'        && <AdminEvents />}
          {tab === 'students'      && <AdminStudents />}
          {tab === 'registrations' && <AdminRegistrations />}
        </div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

function Loader() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 200 }}>
      <div style={{ width: 36, height: 36, border: '3px solid #e2e8f0', borderTopColor: '#1a237e', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
    </div>
  );
}

function AdminOverview() {
  const [stats, setStats] = useState(null);
  const [pending, setPending] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    Promise.all([api.get('/admin/stats'), api.get('/admin/colleges?status=pending')])
      .then(([s, c]) => { setStats(s.data.data); setPending(c.data.data || []); })
      .catch(() => {})
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const approve = async (id, name) => { try { await api.patch(`/admin/colleges/${id}/approve`); toast.success(`${name} approved!`); load(); } catch { toast.error('Failed'); } };
  const reject  = async (id, name) => { if (!window.confirm(`Remove ${name}?`)) return; try { await api.patch(`/admin/colleges/${id}/remove`); toast.success('Removed'); load(); } catch { toast.error('Failed'); } };

  if (loading) return <Loader />;

  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: '1.25rem' }}>Admin Overview</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(150px,1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        <StatCard label="Colleges"      value={stats?.totalColleges    || 0} icon="🏫" color="#1a237e" />
        <StatCard label="Approved"      value={stats?.approvedColleges || 0} icon="✅" color="#16a34a" />
        <StatCard label="Pending"       value={stats?.pendingColleges  || 0} icon="⏳" color="#d97706" />
        <StatCard label="Events"        value={stats?.totalEvents      || 0} icon="🎪" color="#7c3aed" />
        <StatCard label="Students"      value={stats?.totalStudents    || 0} icon="👤" color="#0284c7" />
        <StatCard label="Registrations" value={stats?.totalRegistrations || 0} icon="📋" color="#16a34a" />
      </div>

      {pending.length > 0 ? (
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: '1rem' }}>⚠️ Pending Approvals ({pending.length})</h2>
          <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, overflow: 'hidden' }}>
            {pending.map((c, i) => (
              <div key={c._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 1.25rem', borderBottom: i < pending.length - 1 ? '1px solid #e2e8f0' : 'none', background: i % 2 === 0 ? '#fff' : '#f8f9fc' }}>
                <div>
                  <div style={{ fontWeight: 700 }}>{c.name}</div>
                  <div style={{ fontSize: 13, color: '#475569' }}>{c.email} · {c.phone}</div>
                  <div style={{ fontSize: 12, color: '#94a3b8' }}>Registered: {formatDate(c.createdAt)}</div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button onClick={() => approve(c._id, c.name)} style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '7px 14px', borderRadius: 7, fontWeight: 600, cursor: 'pointer', fontSize: 13, fontFamily: 'inherit' }}>✓ Approve</button>
                  <button onClick={() => reject(c._id, c.name)}  style={{ background: '#dc2626', color: '#fff', border: 'none', padding: '7px 14px', borderRadius: 7, fontWeight: 600, cursor: 'pointer', fontSize: 13, fontFamily: 'inherit' }}>✗ Reject</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div style={{ background: '#dcfce7', border: '1px solid #86efac', borderRadius: 8, padding: '12px 16px', color: '#15803d', fontSize: 14 }}>
          ✅ All college registrations have been processed.
        </div>
      )}
    </div>
  );
}

function AdminColleges() {
  const [colleges, setColleges] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const load = (s = '') => { setLoading(true); api.get(`/admin/colleges${s ? `?status=${s}` : ''}`).then(r => setColleges(r.data.data || [])).catch(() => {}).finally(() => setLoading(false)); };
  useEffect(() => load(filter), [filter]);

  const approve = async (id, name) => { try { await api.patch(`/admin/colleges/${id}/approve`); toast.success(`${name} approved!`); load(filter); } catch { toast.error('Failed'); } };
  const remove  = async (id, name) => { if (!window.confirm(`Remove ${name}?`)) return; try { await api.patch(`/admin/colleges/${id}/remove`); toast.success('Removed'); load(filter); } catch { toast.error('Failed'); } };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
        <h1 style={{ fontSize: 22, fontWeight: 800 }}>Colleges ({colleges.length})</h1>
        <div style={{ display: 'flex', gap: 8 }}>
          {[['', 'All'], ['pending', 'Pending'], ['approved', 'Approved']].map(([v, l]) => (
            <button key={v} onClick={() => setFilter(v)} style={{ padding: '7px 14px', border: '1.5px solid #e2e8f0', borderRadius: 7, background: filter === v ? '#1a237e' : 'none', color: filter === v ? '#fff' : '#0f172a', fontWeight: 600, cursor: 'pointer', fontSize: 13, fontFamily: 'inherit' }}>{l}</button>
          ))}
        </div>
      </div>
      {loading ? <Loader /> : colleges.length === 0 ? <EmptyState icon="🏫" title="No colleges found" description="" /> : (
        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
              <thead><tr style={{ borderBottom: '2px solid #e2e8f0' }}>
                {['College', 'Email', 'Phone', 'Registered', 'Status', 'Actions'].map(h => (
                  <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 12, fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: .5, whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {colleges.map(c => (
                  <tr key={c._id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                    <td style={{ padding: '12px 16px', fontWeight: 600 }}>{c.name}</td>
                    <td style={{ padding: '12px 16px', fontSize: 13, color: '#475569' }}>{c.email}</td>
                    <td style={{ padding: '12px 16px', fontSize: 13 }}>{c.phone}</td>
                    <td style={{ padding: '12px 16px', fontSize: 13, color: '#475569', whiteSpace: 'nowrap' }}>{formatDate(c.createdAt)}</td>
                    <td style={{ padding: '12px 16px' }}><Badge color={c.isApproved ? 'green' : 'amber'}>{c.isApproved ? 'Approved' : 'Pending'}</Badge></td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', gap: 6 }}>
                        {!c.isApproved && <button onClick={() => approve(c._id, c.name)} style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '5px 10px', borderRadius: 6, fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>Approve</button>}
                        <button onClick={() => remove(c._id, c.name)} style={{ background: '#dc2626', color: '#fff', border: 'none', padding: '5px 10px', borderRadius: 6, fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>Remove</button>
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
  );
}

function AdminEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const load = () => { api.get('/admin/events').then(r => setEvents(r.data.data || [])).catch(() => {}).finally(() => setLoading(false)); };
  useEffect(load, []);
  const remove = async (id, name) => { if (!window.confirm(`Remove "${name}"?`)) return; try { await api.delete(`/admin/events/${id}`); toast.success('Removed'); load(); } catch { toast.error('Failed'); } };

  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: '1.25rem' }}>All Events ({events.length})</h1>
      {loading ? <Loader /> : (
        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
              <thead><tr style={{ borderBottom: '2px solid #e2e8f0' }}>
                {['Event', 'College', 'Type', 'Date', 'Fee', 'Regs', 'Status', 'Action'].map(h => (
                  <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 12, fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: .5, whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {events.map(e => (
                  <tr key={e._id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                    <td style={{ padding: '12px 16px', fontWeight: 600, maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{e.eventName}</td>
                    <td style={{ padding: '12px 16px', fontSize: 13, color: '#475569' }}>{e.college?.name || e.collegeName}</td>
                    <td style={{ padding: '12px 16px' }}><Badge color="purple">{e.eventType}</Badge></td>
                    <td style={{ padding: '12px 16px', fontSize: 13, whiteSpace: 'nowrap' }}>{formatDate(e.startDate)}</td>
                    <td style={{ padding: '12px 16px', fontWeight: 700, color: e.entryFee === 0 ? '#16a34a' : '#7c3aed' }}>{formatFee(e.entryFee)}</td>
                    <td style={{ padding: '12px 16px' }}><Badge color="blue">{e.totalRegistrations}</Badge></td>
                    <td style={{ padding: '12px 16px' }}><Badge color={e.isActive ? 'green' : 'red'}>{e.isActive ? 'Active' : 'Removed'}</Badge></td>
                    <td style={{ padding: '12px 16px' }}>{e.isActive && <button onClick={() => remove(e._id, e.eventName)} style={{ background: '#dc2626', color: '#fff', border: 'none', padding: '5px 10px', borderRadius: 6, fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>Remove</button>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function AdminStudents() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { api.get('/admin/students').then(r => setStudents(r.data.data || [])).catch(() => {}).finally(() => setLoading(false)); }, []);

  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: '1.25rem' }}>Students ({students.length})</h1>
      {loading ? <Loader /> : (
        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
              <thead><tr style={{ borderBottom: '2px solid #e2e8f0' }}>
                {['Name', 'Email', 'Phone', 'Verified', 'Joined'].map(h => (
                  <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 12, fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: .5 }}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {students.map(s => (
                  <tr key={s._id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                    <td style={{ padding: '12px 16px', fontWeight: 600 }}>{s.name}</td>
                    <td style={{ padding: '12px 16px', fontSize: 13, color: '#475569' }}>{s.email}</td>
                    <td style={{ padding: '12px 16px', fontSize: 13 }}>{s.phone || '—'}</td>
                    <td style={{ padding: '12px 16px' }}><Badge color={s.isEmailVerified ? 'green' : 'amber'}>{s.isEmailVerified ? 'Yes' : 'No'}</Badge></td>
                    <td style={{ padding: '12px 16px', fontSize: 13, color: '#475569', whiteSpace: 'nowrap' }}>{formatDate(s.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function AdminRegistrations() {
  const [regs, setRegs] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { api.get('/admin/registrations').then(r => setRegs(r.data.data || [])).catch(() => {}).finally(() => setLoading(false)); }, []);

  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: '1.25rem' }}>All Registrations ({regs.length})</h1>
      {loading ? <Loader /> : (
        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
              <thead><tr style={{ borderBottom: '2px solid #e2e8f0' }}>
                {['Reg ID', 'Student', 'Event', 'College', 'Date', 'Payment', 'Status'].map(h => (
                  <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 12, fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: .5, whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {regs.map(r => (
                  <tr key={r._id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                    <td style={{ padding: '12px 16px', fontFamily: 'monospace', fontSize: 11, color: '#94a3b8' }}>{r.registrationId}</td>
                    <td style={{ padding: '12px 16px', fontWeight: 600 }}>{r.student?.name || '—'}</td>
                    <td style={{ padding: '12px 16px', fontSize: 13, maxWidth: 130, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.event?.eventName}</td>
                    <td style={{ padding: '12px 16px', fontSize: 13, color: '#475569' }}>{r.event?.collegeName}</td>
                    <td style={{ padding: '12px 16px', fontSize: 13, color: '#475569', whiteSpace: 'nowrap' }}>{formatDate(r.createdAt)}</td>
                    <td style={{ padding: '12px 16px' }}><Badge color={r.paymentStatus === 'paid' || r.paymentStatus === 'free' ? 'green' : 'amber'}>{r.paymentStatus}</Badge></td>
                    <td style={{ padding: '12px 16px' }}><Badge color={r.status === 'confirmed' ? 'green' : 'gray'}>{r.status}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
