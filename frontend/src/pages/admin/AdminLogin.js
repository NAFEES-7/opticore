import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Button, Input } from '../../components/common/UI';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import styles from '../student/Auth.module.css';

export default function AdminLogin() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { loginStudent } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/auth/admin/login', form);
      loginStudent(res.data.token, res.data.user);
      toast.success('Admin logged in');
      navigate('/admin/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <Link to="/" className={styles.brand}>Opti<span>Core</span></Link>
        <h2 className={styles.title}>Admin Portal</h2>
        <p className={styles.subtitle}>Platform administration and management</p>

        <form onSubmit={handleLogin} className={styles.form}>
          <Input label="Admin Email" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="admin@opticore.in" required icon="👤" />
          <Input label="Password" type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder="••••••••" required icon="🔒" />
          <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>
            Sign In as Admin
          </Button>
          <div className={styles.demoNote}>
            <strong>Demo:</strong> admin@opticore.in / admin@123
          </div>
        </form>

        <div className={styles.footer}>
          <Link to="/" style={{ color: 'var(--text2)', fontSize: '13px' }}>← Back to Home</Link>
        </div>
      </div>
    </div>
  );
}
