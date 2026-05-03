import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

export default function CollegeLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('Logging in...');

    try {
      // Try admin first
      try {
        const ar = await axios.post('http://localhost:5000/api/auth/admin/login', { email, password });
        if (ar.data.success) {
          localStorage.setItem('opticore_token', ar.data.token);
          localStorage.setItem('opticore_role', 'admin');
          localStorage.setItem('opticore_user', JSON.stringify(ar.data.user));
          setMessage('Admin login success! Redirecting...');
          setTimeout(() => { window.location.href = '/admin/dashboard'; }, 1000);
          return;
        }
      } catch (_) {
        setMessage('Not admin, trying college...');
      }

      // Try college
      const res = await axios.post('http://localhost:5000/api/auth/college/login', { email, password });
      
      setMessage('Response received: ' + JSON.stringify(res.data).substring(0, 100));
      
      if (res.data.success) {
        const token = res.data.token;
        const college = res.data.college;
        
        setMessage('Saving to localStorage...');
        localStorage.setItem('opticore_token', token);
        localStorage.setItem('opticore_role', 'college');
        localStorage.setItem('opticore_user', JSON.stringify(college));
        
        // Verify save worked
        const savedRole = localStorage.getItem('opticore_role');
        const savedToken = localStorage.getItem('opticore_token');
        
        setMessage(`Saved! role=${savedRole}, token=${savedToken ? 'exists' : 'MISSING'}`);
        
        if (savedRole === 'college' && savedToken) {
          setMessage('SUCCESS! Redirecting to college dashboard...');
          setTimeout(() => { window.location.href = '/college/dashboard'; }, 1500);
        } else {
          setMessage('ERROR: localStorage save failed! role=' + savedRole + ', token=' + savedToken);
        }
      } else {
        setMessage('Login failed: ' + JSON.stringify(res.data));
      }

    } catch (err) {
      setMessage('ERROR: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight:'100vh', background:'linear-gradient(135deg,#0d1642,#1a237e)', display:'flex', alignItems:'center', justifyContent:'center', padding:'2rem' }}>
      <div style={{ background:'#fff', borderRadius:16, padding:'2rem', width:'100%', maxWidth:420, boxShadow:'0 20px 60px rgba(0,0,0,.3)' }}>
        
        <div style={{ textAlign:'center', marginBottom:'1.5rem' }}>
          <Link to="/" style={{ fontSize:24, fontWeight:800, color:'#1a237e', textDecoration:'none' }}>
            Opti<span style={{ color:'#7c3aed' }}>Core</span>
          </Link>
          <h2 style={{ marginTop:8, fontSize:20 }}>College Portal</h2>
        </div>

        <form onSubmit={handleLogin} style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
          <div>
            <label style={{ display:'block', fontSize:13, fontWeight:600, color:'#475569', marginBottom:5 }}>Email</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="events@college.edu"
              required
              style={{ width:'100%', padding:'11px 14px', border:'1.5px solid #e2e8f0', borderRadius:8, fontSize:14, outline:'none', boxSizing:'border-box' }}
            />
          </div>

          <div>
            <label style={{ display:'block', fontSize:13, fontWeight:600, color:'#475569', marginBottom:5 }}>Password</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              style={{ width:'100%', padding:'11px 14px', border:'1.5px solid #e2e8f0', borderRadius:8, fontSize:14, outline:'none', boxSizing:'border-box' }}
            />
          </div>

          {message && (
            <div style={{ padding:'10px 14px', borderRadius:8, fontSize:13, background: message.includes('ERROR') ? '#fee2e2' : message.includes('SUCCESS') ? '#dcfce7' : '#e0f2fe', color: message.includes('ERROR') ? '#b91c1c' : message.includes('SUCCESS') ? '#15803d' : '#0369a1', wordBreak:'break-all' }}>
              {message}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{ background:'#7c3aed', color:'#fff', border:'none', padding:'12px', borderRadius:8, fontWeight:700, fontSize:15, cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1 }}
          >
            {loading ? 'Please wait...' : 'Sign In'}
          </button>

          <div style={{ background:'#f0f9ff', border:'1px solid #bae6fd', padding:'10px', borderRadius:8, fontSize:12, textAlign:'center', color:'#0369a1', lineHeight:1.8 }}>
            <strong>College:</strong> events@iitm.ac.in / college123<br/>
            <strong>Admin:</strong> admin@opticore.in / admin123
          </div>
        </form>

        <div style={{ marginTop:'1.25rem', textAlign:'center', fontSize:13, color:'#475569' }}>
          <p>New college? <Link to="/college/register" style={{ color:'#7c3aed', fontWeight:600 }}>Register →</Link></p>
          <p style={{ marginTop:6 }}>Student? <Link to="/student/login" style={{ color:'#1a237e', fontWeight:600 }}>Login here</Link></p>
        </div>
      </div>
    </div>
  );
}
