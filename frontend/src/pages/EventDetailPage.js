import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import { Button, Modal, Input, Alert, Badge } from '../components/common/UI';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { formatDate, formatFee, getCategoryColor, getEventTypeColor, getPosterGradient } from '../utils/helpers';
import styles from './EventDetailPage.module.css';

export default function EventDetailPage() {
  const { id } = useParams();
  const { isAuthenticated, isStudent, user } = useAuth();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isRegistered, setIsRegistered] = useState(false);
  const [showRegModal, setShowRegModal] = useState(false);
  const [registering, setRegistering] = useState(false);
  const [teamMembers, setTeamMembers] = useState([{ name: '', college: '', branch: '', phone: '', email: '' }]);
  const [teamName, setTeamName] = useState('');

  useEffect(() => {
    fetchEvent();
  }, [id]);

  const fetchEvent = async () => {
    try {
      const res = await api.get(`/events/${id}`);
      const ev = res.data.data;
      setEvent(ev);
      // Pre-fill first member if student is logged in
      if (user) {
        setTeamMembers([{ name: user.name || '', college: '', branch: '', phone: user.phone || '', email: user.email || '' }]);
      } else {
        const count = ev.teamSize?.min || 1;
        setTeamMembers(Array(count).fill(null).map(() => ({ name: '', college: '', branch: '', phone: '', email: '' })));
      }
    } catch {
      toast.error('Event not found');
      navigate('/events');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isAuthenticated || !isStudent) return;
    api.get('/registrations/mine').then(res => {
      const regs = res.data.data || [];
      setIsRegistered(regs.some(r => r.event?._id === id || r.event === id));
    }).catch(() => {});
  }, [id, isAuthenticated, isStudent]);

  const handleOpenRegister = () => {
    if (!isAuthenticated) { navigate('/student/login'); return; }
    if (!isStudent) { toast.error('Only students can register for events'); return; }
    setShowRegModal(true);
  };

  const updateMember = (idx, field, val) => {
    setTeamMembers(prev => prev.map((m, i) => i === idx ? { ...m, [field]: val } : m));
  };

  const addMember = () => {
    if (teamMembers.length < (event?.teamSize?.max || 1)) {
      setTeamMembers(prev => [...prev, { name: '', college: '', branch: '', phone: '', email: '' }]);
    }
  };

  const removeMember = (idx) => {
    if (teamMembers.length > (event?.teamSize?.min || 1)) {
      setTeamMembers(prev => prev.filter((_, i) => i !== idx));
    }
  };

  const handleRegister = async () => {
    // Validate
    for (let i = 0; i < teamMembers.length; i++) {
      const m = teamMembers[i];
      if (!m.name || !m.college || !m.branch || !m.phone || !m.email) {
        toast.error(`Please fill all details for member ${i + 1}`);
        return;
      }
    }
    setRegistering(true);
    try {
      const res = await api.post('/registrations', {
        eventId: event._id,
        teamName,
        teamMembers,
      });
      setShowRegModal(false);
      setIsRegistered(true);
      toast.success('🎉 Registration successful! Check your email for confirmation.');

      if (event.entryFee > 0) {
        // Trigger Razorpay payment
        initiatePayment(res.data.data._id);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setRegistering(false);
    }
  };

  const initiatePayment = async (registrationId) => {
    try {
      const orderRes = await api.post('/payments/create-order', { registrationId });
      const { orderId, amount, currency, keyId, eventName, studentName, studentEmail, studentPhone } = orderRes.data.data;

      const options = {
        key: keyId || process.env.REACT_APP_RAZORPAY_KEY_ID,
        amount, currency,
        name: 'OptiCore',
        description: eventName,
        order_id: orderId,
        prefill: { name: studentName, email: studentEmail, contact: studentPhone },
        theme: { color: '#7c3aed' },
        handler: async (response) => {
          await api.post('/payments/verify', {
            razorpayOrderId: response.razorpay_order_id,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature,
            registrationId,
          });
          toast.success('Payment successful! You are fully registered.');
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      toast.error('Payment initiation failed. You can pay later from your dashboard.');
    }
  };

  if (loading) return <div className="page-loader"><div className="spinner" /></div>;
  if (!event) return null;

  const catColor = getCategoryColor(event.category);
  const typeColor = getEventTypeColor(event.eventType);
  const gradient = getPosterGradient(event._id);
  const teamMin = event.teamSize?.min || 1;
  const teamMax = event.teamSize?.max || 1;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Navbar />

      {/* Poster Banner */}
      <div className={styles.banner} style={{ background: gradient }}>
        {event.posterUrl && <img src={event.posterUrl} alt={event.eventName} className={styles.bannerImg} />}
        <div className={styles.bannerOverlay} />
        <div className={styles.bannerContent}>
          <Link to="/events" className={styles.backBtn}>← Back to Events</Link>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '12px', flexWrap: 'wrap' }}>
            <span className={styles.typeBadge} style={{ background: typeColor.bg, color: typeColor.text }}>{event.eventType}</span>
            <span className={styles.typeBadge} style={{ background: catColor.bg, color: catColor.text }}>{event.category}</span>
            {event.isFeatured && <span className={styles.typeBadge} style={{ background: '#fef3c7', color: '#b45309' }}>⭐ Featured</span>}
          </div>
          <h1 className={styles.eventTitle}>{event.eventName}</h1>
          <p className={styles.collegeName}>🏫 {event.collegeName}</p>
        </div>
      </div>

      <div className="container" style={{ padding: '2rem 1.5rem' }}>
        <div className={styles.layout}>
          {/* Main Content */}
          <main className={styles.main}>
            {/* Key Info */}
            <div className={styles.infoGrid}>
              {[
                { icon: '📅', label: 'Start Date', value: formatDate(event.startDate) },
                { icon: '🏁', label: 'End Date', value: formatDate(event.endDate) },
                { icon: '📍', label: 'Location', value: event.location?.city || 'TBD' },
                { icon: '👤', label: 'Organizer', value: event.organizer },
                { icon: '👥', label: 'Team Size', value: teamMin === teamMax ? `${teamMax} member(s)` : `${teamMin}–${teamMax} members` },
                { icon: '💰', label: 'Entry Fee', value: formatFee(event.entryFee) },
              ].map(({ icon, label, value }) => (
                <div key={label} className={styles.infoCard}>
                  <div className={styles.infoIcon}>{icon}</div>
                  <div>
                    <div className={styles.infoLabel}>{label}</div>
                    <div className={styles.infoValue}>{value}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Description */}
            <div className={styles.section}>
              <h2 className={styles.sectionTitle}>About This Event</h2>
              <p style={{ color: 'var(--text2)', lineHeight: 1.8, fontSize: '15px' }}>{event.description}</p>
            </div>

            {/* Prizes */}
            {event.prizes?.length > 0 && (
              <div className={styles.section}>
                <h2 className={styles.sectionTitle}>🏆 Prizes</h2>
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                  {event.prizes.map((p, i) => (
                    <div key={i} className={styles.prizeCard}>
                      <div style={{ fontSize: '24px' }}>🥇🥈🥉'[i]</div>
                      <div style={{ fontWeight: 700 }}>{p.position}</div>
                      {p.amount && <div style={{ color: 'var(--success)', fontWeight: 800 }}>₹{p.amount.toLocaleString()}</div>}
                      {p.description && <div style={{ fontSize: '12px', color: 'var(--text2)' }}>{p.description}</div>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tags */}
            {event.tags?.length > 0 && (
              <div className={styles.section}>
                <h2 className={styles.sectionTitle}>Tags</h2>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {event.tags.map(t => (
                    <span key={t} style={{ background: 'var(--surface3)', color: 'var(--primary)', padding: '5px 14px', borderRadius: '20px', fontSize: '13px', fontWeight: 600 }}>#{t}</span>
                  ))}
                </div>
              </div>
            )}
          </main>

          {/* Sidebar */}
          <aside className={styles.sidebar}>
            <div className={styles.registerBox}>
              <div className={styles.feeDisplay}>
                <span style={{ color: 'var(--text2)', fontSize: '13px' }}>Entry Fee</span>
                <span className={styles.feeBig} style={{ color: event.entryFee === 0 ? 'var(--success)' : 'var(--accent)' }}>
                  {formatFee(event.entryFee)}
                </span>
              </div>

              <div style={{ fontSize: '13px', color: 'var(--text2)', marginBottom: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border)' }}>
                  <span>Registered</span>
                  <strong>{event.totalRegistrations}</strong>
                </div>
                {event.maxRegistrations && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border)' }}>
                    <span>Spots Left</span>
                    <strong style={{ color: event.maxRegistrations - event.totalRegistrations < 20 ? 'var(--danger)' : 'var(--success)' }}>
                      {event.maxRegistrations - event.totalRegistrations}
                    </strong>
                  </div>
                )}
                {event.registrationDeadline && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0' }}>
                    <span>Deadline</span>
                    <strong>{formatDate(event.registrationDeadline)}</strong>
                  </div>
                )}
              </div>

              {isRegistered ? (
                <Alert type="success">✓ You are registered for this event!</Alert>
              ) : (
                <Button variant="primary" size="lg" fullWidth onClick={handleOpenRegister}>
                  Register Now →
                </Button>
              )}

              {!isAuthenticated && (
                <p style={{ fontSize: '12px', color: 'var(--text3)', textAlign: 'center', marginTop: '10px' }}>
                  <Link to="/student/login" style={{ color: 'var(--accent)', fontWeight: 600 }}>Login</Link> to register
                </p>
              )}

              {event.entryFee > 0 && (
                <div style={{ marginTop: '12px', padding: '10px', background: 'var(--warning-bg)', borderRadius: '8px', fontSize: '12px', color: 'var(--warning)' }}>
                  💳 Secure payment via Razorpay
                </div>
              )}
            </div>

            {/* Organizer Card */}
            <div className={styles.orgCard}>
              <h4 style={{ marginBottom: '10px', fontSize: '14px' }}>Organized by</h4>
              <div style={{ fontWeight: 700, marginBottom: '4px' }}>{event.college?.name || event.collegeName}</div>
              {event.college?.city && <div style={{ fontSize: '13px', color: 'var(--text2)' }}>📍 {event.college.city}</div>}
              {event.college?.email && <div style={{ fontSize: '13px', color: 'var(--accent)', marginTop: '4px' }}>{event.college.email}</div>}
            </div>
          </aside>
        </div>
      </div>

      {/* Registration Modal */}
      <Modal isOpen={showRegModal} onClose={() => setShowRegModal(false)} title="Register for Event" size="lg">
        <div style={{ marginBottom: '1rem', padding: '12px', background: 'var(--surface2)', borderRadius: '8px', fontSize: '13px' }}>
          <strong>{event.eventName}</strong> · {event.collegeName} · {formatFee(event.entryFee)}
        </div>

        {teamMin !== teamMax && (
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text2)' }}>Team Name (optional)</label>
            <input value={teamName} onChange={e => setTeamName(e.target.value)} placeholder="Enter team name" style={{ width: '100%', padding: '9px 13px', border: '1.5px solid var(--border)', borderRadius: '8px', fontSize: '14px', fontFamily: 'inherit', outline: 'none', marginTop: '5px' }} />
          </div>
        )}

        {teamMembers.map((member, idx) => (
          <div key={idx} style={{ border: '1px solid var(--border)', borderRadius: '10px', padding: '1rem', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h4 style={{ fontSize: '14px', color: 'var(--text2)' }}>
                Member {idx + 1}{idx === 0 ? ' (Leader)' : ''}
              </h4>
              {idx > 0 && teamMembers.length > teamMin && (
                <button onClick={() => removeMember(idx)} style={{ background: 'none', border: 'none', color: 'var(--danger)', fontSize: '18px', cursor: 'pointer' }}>×</button>
              )}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <Input label="Full Name *" value={member.name} onChange={e => updateMember(idx, 'name', e.target.value)} placeholder="Full name" />
              <Input label="College *" value={member.college} onChange={e => updateMember(idx, 'college', e.target.value)} placeholder="College name" />
              <Input label="Branch *" value={member.branch} onChange={e => updateMember(idx, 'branch', e.target.value)} placeholder="CSE / ECE / etc." />
              <Input label="Phone *" value={member.phone} onChange={e => updateMember(idx, 'phone', e.target.value)} placeholder="10-digit number" maxLength={10} />
            </div>
            <div style={{ marginTop: '10px' }}>
              <Input label="Email *" type="email" value={member.email} onChange={e => updateMember(idx, 'email', e.target.value)} placeholder="email@example.com" />
            </div>
          </div>
        ))}

        {teamMembers.length < teamMax && (
          <button onClick={addMember} style={{ width: '100%', padding: '10px', border: '1.5px dashed var(--border2)', borderRadius: '8px', background: 'none', color: 'var(--primary)', fontWeight: 600, cursor: 'pointer', fontSize: '14px', marginBottom: '1rem' }}>
            + Add Team Member ({teamMembers.length}/{teamMax})
          </button>
        )}

        {event.entryFee > 0 && (
          <Alert type="warning">
            Payment of <strong>{formatFee(event.entryFee)}</strong> will be collected via Razorpay after registration.
          </Alert>
        )}

        <div style={{ display: 'flex', gap: '10px', marginTop: '1rem' }}>
          <Button variant="primary" size="md" fullWidth loading={registering} onClick={handleRegister}>
            {event.entryFee > 0 ? `Register & Pay ${formatFee(event.entryFee)}` : 'Confirm Registration'}
          </Button>
          <Button variant="outline" size="md" onClick={() => setShowRegModal(false)}>Cancel</Button>
        </div>
      </Modal>
    </div>
  );
}
