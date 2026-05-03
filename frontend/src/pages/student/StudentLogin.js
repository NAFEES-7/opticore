import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Button, Input, Alert } from '../../components/common/UI';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import styles from './Auth.module.css';

export default function StudentLogin() {
  const [tab, setTab] = useState('login');
  const { loginStudent } = useAuth();
  const navigate = useNavigate();

  // Login state
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [loginLoading, setLoginLoading] = useState(false);

  // Signup state
  const [signupForm, setSignupForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [signupLoading, setSignupLoading] = useState(false);
  const [otpStep, setOtpStep] = useState(false);
  const [userId, setUserId] = useState('');
  const [otp, setOtp] = useState('');
  const [devOTP, setDevOTP] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginLoading(true);
    try {
      const res = await api.post('/auth/student/login', loginForm);
      loginStudent(res.data.token, res.data.user);
      toast.success(`Welcome back, ${res.data.user.name}!`);
      // Redirect based on role
      if (res.data.user.role === 'admin') navigate('/admin/dashboard');
      else navigate('/student/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    if (signupForm.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setSignupLoading(true);
    try {
      const res = await api.post('/auth/student/register', signupForm);
      setUserId(res.data.userId);
      setDevOTP(res.data.devOTP || '');
      setOtpStep(true);
      toast.success('OTP sent to your email!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setSignupLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setSignupLoading(true);
    try {
      const res = await api.post('/auth/student/verify-otp', { userId, otp });
      loginStudent(res.data.token, res.data.user);
      toast.success(`Account created! Welcome, ${res.data.user.name}!`);
      navigate('/student/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid OTP');
    } finally {
      setSignupLoading(false);
    }
  };

  const resendOTP = async () => {
    try {
      const res = await api.post('/auth/student/resend-otp', { userId });
      setDevOTP(res.data.devOTP || '');
      toast.success('OTP resent!');
    } catch {
      toast.error('Could not resend OTP');
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <Link to="/" className={styles.brand}>Opti<span>Core</span></Link>
        <h2 className={styles.title}>Student Portal</h2>
        <p className={styles.subtitle}>Discover and register for college events</p>

        <div className={styles.tabBar}>
          <button className={`${styles.tab} ${tab === 'login' ? styles.active : ''}`} onClick={() => setTab('login')}>Sign In</button>
          <button className={`${styles.tab} ${tab === 'signup' ? styles.active : ''}`} onClick={() => setTab('signup')}>Sign Up</button>
        </div>

        {tab === 'login' && (
          <form onSubmit={handleLogin} className={styles.form}>
            <Input label="Email" type="email" value={loginForm.email} onChange={e => setLoginForm(f => ({ ...f, email: e.target.value }))} placeholder="you@example.com" required icon="📧" />
            <Input label="Password" type="password" value={loginForm.password} onChange={e => setLoginForm(f => ({ ...f, password: e.target.value }))} placeholder="••••••••" required icon="🔒" />
            <Button type="submit" variant="primary" size="lg" fullWidth loading={loginLoading}>
              Sign In
            </Button>
            <div className={styles.demoNote}>
              <strong>Demo:</strong> arjun@student.com / student123
            </div>
          </form>
        )}

        {tab === 'signup' && !otpStep && (
          <form onSubmit={handleSignup} className={styles.form}>
            <Input label="Full Name *" value={signupForm.name} onChange={e => setSignupForm(f => ({ ...f, name: e.target.value }))} placeholder="Your full name" required icon="👤" />
            <Input label="Email *" type="email" value={signupForm.email} onChange={e => setSignupForm(f => ({ ...f, email: e.target.value }))} placeholder="you@example.com" required icon="📧" />
            <Input label="Phone Number *" value={signupForm.phone} onChange={e => setSignupForm(f => ({ ...f, phone: e.target.value }))} placeholder="10-digit mobile number" maxLength={10} icon="📱" />
            <Input label="Password *" type="password" value={signupForm.password} onChange={e => setSignupForm(f => ({ ...f, password: e.target.value }))} placeholder="Min 6 characters" required icon="🔒" helper="Minimum 6 characters" />
            <Button type="submit" variant="primary" size="lg" fullWidth loading={signupLoading}>
              Send OTP & Create Account
            </Button>
          </form>
        )}

        {tab === 'signup' && otpStep && (
          <form onSubmit={handleVerifyOTP} className={styles.form}>
            <Alert type="success">
              OTP sent to <strong>{signupForm.email}</strong>. Check your inbox.
            </Alert>
            {devOTP && (
              <Alert type="info">
                <strong>Dev Mode OTP:</strong> {devOTP}
              </Alert>
            )}
            <Input label="Enter OTP *" value={otp} onChange={e => setOtp(e.target.value)} placeholder="6-digit OTP" maxLength={6} required icon="🔐" />
            <Button type="submit" variant="primary" size="lg" fullWidth loading={signupLoading}>
              Verify & Create Account
            </Button>
            <p style={{ textAlign: 'center', fontSize: '13px', color: 'var(--text2)' }}>
              Didn't receive OTP?{' '}
              <button type="button" onClick={resendOTP} style={{ background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer', fontWeight: 600 }}>Resend</button>
            </p>
          </form>
        )}

        <div className={styles.footer}>
          <p>Looking for college login? <Link to="/college/login" style={{ color: 'var(--accent)', fontWeight: 600 }}>College Portal →</Link></p>
        </div>
      </div>
    </div>
  );
}
