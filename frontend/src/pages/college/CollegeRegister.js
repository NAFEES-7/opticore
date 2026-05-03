import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Input, Alert } from '../../components/common/UI';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import styles from '../student/Auth.module.css';

export default function CollegeRegister() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1: details, 2: verify OTPs
  const [loading, setLoading] = useState(false);
  const [collegeId, setCollegeId] = useState('');
  const [devOTPs, setDevOTPs] = useState({ email: '', phone: '' });

  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [otpForm, setOtpForm] = useState({ emailOTP: '', phoneOTP: '' });

  const handleRegister = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      const res = await api.post('/auth/college/register', form);
      setCollegeId(res.data.collegeId);
      setDevOTPs({ email: res.data.devEmailOTP || '', phone: res.data.devPhoneOTP || '' });
      setStep(2);
      toast.success('OTPs sent! Check your email and phone.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/college/verify-otp', {
        collegeId,
        emailOTP: otpForm.emailOTP,
        phoneOTP: otpForm.phoneOTP,
      });
      setStep(3);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={`${styles.card} ${styles.cardLg}`}>
        <Link to="/" className={styles.brand}>Opti<span>Core</span></Link>
        <h2 className={styles.title}>Register Your College</h2>
        <p className={styles.subtitle}>Join OptiCore to publish events and reach thousands of students</p>

        {/* Step Indicator */}
        <div className={styles.stepIndicator}>
          {['Details', 'Verify', 'Done'].map((label, i) => (
            <React.Fragment key={label}>
              <div className={`${styles.step} ${step > i + 1 ? styles.done : step === i + 1 ? styles.active : ''}`}>
                <div className={styles.stepNum}>{step > i + 1 ? '✓' : i + 1}</div>
                <span>{label}</span>
              </div>
              {i < 2 && <div className={styles.stepLine} />}
            </React.Fragment>
          ))}
        </div>

        {step === 1 && (
          <form onSubmit={handleRegister} className={styles.form}>
            <Input label="College Name *" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Full official college name" required icon="🏫" />
            <Input label="Official Email *" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="events@college.edu" required icon="📧" />
            <div className={styles.formGrid}>
              <Input label="Phone Number *" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="10-digit number" maxLength={10} icon="📱" />
              <Input label="Password *" type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder="Min 6 characters" required icon="🔒" />
            </div>
            <Alert type="info">
              After OTP verification, your college will be reviewed by our admin team before activation (usually within 24 hours).
            </Alert>
            <Button type="submit" variant="accent" size="lg" fullWidth loading={loading}>
              Send Verification OTPs →
            </Button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleVerify} className={styles.form}>
            <Alert type="success">
              OTPs sent to <strong>{form.email}</strong> and your phone number.
            </Alert>
            {devOTPs.email && (
              <Alert type="info">
                <strong>Dev Mode —</strong> Email OTP: <strong>{devOTPs.email}</strong> · Phone OTP: <strong>{devOTPs.phone}</strong>
              </Alert>
            )}
            <div style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: '10px', padding: '1rem' }}>
              <h4 style={{ fontSize: '14px', marginBottom: '12px', color: 'var(--text2)' }}>📧 Email Verification</h4>
              <Input label="Email OTP *" value={otpForm.emailOTP} onChange={e => setOtpForm(f => ({ ...f, emailOTP: e.target.value }))} placeholder="6-digit OTP from email" maxLength={6} icon="🔐" />
            </div>
            <div style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: '10px', padding: '1rem' }}>
              <h4 style={{ fontSize: '14px', marginBottom: '12px', color: 'var(--text2)' }}>📱 Phone Verification</h4>
              <Input label="Phone OTP *" value={otpForm.phoneOTP} onChange={e => setOtpForm(f => ({ ...f, phoneOTP: e.target.value }))} placeholder="6-digit OTP from SMS" maxLength={6} icon="🔐" />
            </div>
            <Button type="submit" variant="accent" size="lg" fullWidth loading={loading}>
              Verify & Complete Registration
            </Button>
            <button type="button" onClick={() => setStep(1)} style={{ background: 'none', border: 'none', color: 'var(--text2)', cursor: 'pointer', fontSize: '13px', fontFamily: 'inherit', textAlign: 'center', width: '100%' }}>
              ← Back to Details
            </button>
          </form>
        )}

        {step === 3 && (
          <div style={{ textAlign: 'center', padding: '1rem 0' }}>
            <div style={{ fontSize: '56px', marginBottom: '1rem' }}>🎉</div>
            <h3 style={{ marginBottom: '8px' }}>Registration Submitted!</h3>
            <p style={{ color: 'var(--text2)', fontSize: '14px', marginBottom: '1.5rem', lineHeight: 1.7 }}>
              Your college has been verified. Our admin team will review and approve your account within 24 hours. You'll be able to log in once approved.
            </p>
            <Alert type="info">
              You'll receive an email when your account is approved.
            </Alert>
            <div style={{ display: 'flex', gap: '10px', marginTop: '1.5rem', justifyContent: 'center' }}>
              <Link to="/college/login"><Button variant="accent" size="md">Go to Login</Button></Link>
              <Link to="/"><Button variant="outline" size="md">Back to Home</Button></Link>
            </div>
          </div>
        )}

        <div className={styles.footer}>
          <p>Already registered? <Link to="/college/login" style={{ color: 'var(--accent)', fontWeight: 600 }}>Login here</Link></p>
        </div>
      </div>
    </div>
  );
}
