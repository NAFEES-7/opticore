import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar';
import EventCard from '../../components/common/EventCard';
import { StatCard, EmptyState, Badge } from '../../components/common/UI';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import { formatDate, formatFee, getInitials } from '../../utils/helpers';

export default function StudentDashboard() {
  const [tab, setTab] = useState('overview');
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const sideItems = [
    { key: 'overview',       icon: '📊', label: 'Overview' },
    { key: 'browse',         icon: '🔍', label: 'Browse Events' },
    { key: 'registrations',  icon: '🎫', label: 'My Registrations' },
    { key: 'profile',        icon: '👤', label: 'My Profile' },
  ];

  return (
    <div style={{ minHeight: '100vh', background: '#f0f2f7', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <div style={{ display: 'flex', flex: 1, height: 'calc(100vh - 64px)', overflow: 'hidden' }}>

        {/* Sidebar */}
        <aside style={{ width: 230, background: '#fff', borderRight: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
          <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 38, height: 38, borderRadius: '50%', background: '#7c3aed', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 14, flexShrink: 0 }}>
              {getInitials(user?.name)}
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 14, color: '#0f172a' }}>{user?.name}</div>
              <div style={{ fontSize: 11, color: '#94a3b8' }}>Student</div>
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
          {tab === 'overview'      && <Overview setTab={setTab} />}
          {tab === 'browse'        && <BrowseEvents />}
          {tab === 'registrations' && <MyRegistrations setTab={setTab} />}
          {tab === 'profile'       && <Profile />}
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

function Overview({ setTab }) {
  const { user } = useAuth();
  const [regs, setRegs] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/registrations/mine'), api.get('/events/featured')])
      .then(([r, e]) => { setRegs(r.data.data || []); setEvents(e.data.data || []); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: '1.25rem' }}>Welcome back, {user?.name?.split(' ')[0]}! 👋</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(160px,1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        <StatCard label="Registered Events" value={regs.length} icon="🎫" color="#1a237e" />
        <StatCard label="Available Events" value={events.length} icon="🎪" color="#7c3aed" />
        <StatCard label="Confirmed" value={regs.filter(r => r.status === 'confirmed').length} icon="✅" color="#16a34a" />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h2 style={{ fontSize: 18, fontWeight: 700 }}>Upcoming Events</h2>
        <button onClick={() => setTab('browse')} style={{ background: 'none', border: 'none', color: '#7c3aed', fontWeight: 600, fontSize: 14, cursor: 'pointer', fontFamily: 'inherit' }}>Browse all →</button>
      </div>
      {events.length > 0 ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(260px,1fr))', gap: '1.25rem' }}>
          {events.slice(0, 4).map(e => <EventCard key={e._id} event={e} />)}
        </div>
      ) : (
        <EmptyState icon="🎪" title="No events yet" description="Check back soon!" />
      )}
    </div>
  );
}

function BrowseEvents() {
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => {
      setLoading(true);
      api.get('/events', { params: { limit: 20, ...(search && { search }), ...(category && { category }) } })
        .then(r => setEvents(r.data.data || []))
        .catch(() => {})
        .finally(() => setLoading(false));
    }, 400);
    return () => clearTimeout(t);
  }, [search, category]);

  const inp = { width: '100%', padding: '10px 14px', border: '1.5px solid #e2e8f0', borderRadius: 8, fontSize: 14, fontFamily: 'inherit', outline: 'none' };

  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: '1.25rem' }}>Browse Events</h1>
      <div style={{ display: 'flex', gap: 10, marginBottom: '1.25rem', flexWrap: 'wrap' }}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search events..." style={{ flex: 1, minWidth: 200, ...inp }} />
        <select value={category} onChange={e => setCategory(e.target.value)} style={{ ...inp, minWidth: 160 }}>
          <option value="">All Categories</option>
          {['Technology', 'Coding', 'Data Science', 'Arts & Culture', 'Sports', 'Management', 'Design', 'Robotics'].map(c => <option key={c}>{c}</option>)}
        </select>
      </div>
      {loading ? <Loader /> : events.length > 0 ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(260px,1fr))', gap: '1.25rem' }}>
          {events.map(e => <EventCard key={e._id} event={e} />)}
        </div>
      ) : (
        <EmptyState icon="🔍" title="No events found" description="Try different search terms." />
      )}
    </div>
  );
}

function MyRegistrations({ setTab }) {
  const [regs, setRegs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/registrations/mine').then(r => setRegs(r.data.data || [])).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: '1.25rem' }}>My Registrations</h1>
      {regs.length === 0 ? (
        <EmptyState icon="🎫" title="No registrations yet" description="Browse events and register."
          action={<button onClick={() => setTab('browse')} style={{ background: '#1a237e', color: '#fff', border: 'none', padding: '9px 20px', borderRadius: 8, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>Browse Events</button>}
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {regs.map(reg => (
            <div key={reg._id} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: '1.25rem', display: 'flex', justifyContent: 'space-between', gap: '1rem', alignItems: 'flex-start' }}>
              <div style={{ display: 'flex', gap: 14, flex: 1 }}>
                <div style={{ fontSize: 32 }}>🎪</div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>{reg.event?.eventName || 'Event'}</div>
                  <div style={{ color: '#7c3aed', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>{reg.event?.collegeName}</div>
                  <div style={{ display: 'flex', gap: 10, fontSize: 12, color: '#475569', flexWrap: 'wrap' }}>
                    <span>📅 {formatDate(reg.event?.startDate)}</span>
                    <span>📍 {reg.event?.location?.city}</span>
                    <span>💰 {formatFee(reg.event?.entryFee)}</span>
                  </div>
                </div>
              </div>
              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                <div style={{ fontFamily: 'monospace', fontSize: 11, color: '#94a3b8', marginBottom: 6 }}>{reg.registrationId}</div>
                <Badge color={reg.paymentStatus === 'paid' || reg.paymentStatus === 'free' ? 'green' : 'amber'}>
                  {reg.paymentStatus === 'free' ? '✓ Free' : reg.paymentStatus === 'paid' ? '✓ Paid' : '⏳ Pending'}
                </Badge>
                <div style={{ marginTop: 6 }}>
                  <Badge color={reg.status === 'confirmed' ? 'green' : 'gray'}>{reg.status}</Badge>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Profile() {
  const { user } = useAuth();
  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: '1.25rem' }}>My Profile</h1>
      <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: '1.5rem', maxWidth: 480 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
          <div style={{ width: 60, height: 60, borderRadius: '50%', background: '#7c3aed', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 700 }}>
            {getInitials(user?.name)}
          </div>
          <div>
            <h2 style={{ fontSize: 20, marginBottom: 4 }}>{user?.name}</h2>
            <Badge color="blue">Student</Badge>
          </div>
        </div>
        {[['📧 Email', user?.email], ['📱 Phone', user?.phone || 'Not added'], ['✅ Verified', user?.isEmailVerified ? 'Yes' : 'Pending']].map(([l, v]) => (
          <div key={l} style={{ display: 'flex', justifyContent: 'space-between', padding: '11px 0', borderBottom: '1px solid #e2e8f0', fontSize: 14 }}>
            <span style={{ color: '#475569' }}>{l}</span>
            <span style={{ fontWeight: 600 }}>{v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
