import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar';
import { StatCard, EmptyState, Badge } from '../../components/common/UI';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { formatDate, formatFee, CATEGORIES, EVENT_TYPES } from '../../utils/helpers';

// Read auth directly from localStorage - no dependency on AuthContext
function useCollegeAuth() {
  const token = localStorage.getItem('opticore_token');
  const role = localStorage.getItem('opticore_role');
  const userStr = localStorage.getItem('opticore_user');
  
  let college = null;
  try {
    college = userStr ? JSON.parse(userStr) : null;
  } catch (_) {}

  return { token, role, college };
}

export default function CollegeDashboard() {
  const [tab, setTab] = useState('overview');
  const [editId, setEditId] = useState(null);
  const navigate = useNavigate();
  const { token, role, college } = useCollegeAuth();

  // Set API auth header
  useEffect(() => {
    if (token) {
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
  }, [token]);

  // Redirect if not college
  useEffect(() => {
    if (role !== 'college') {
      console.log('Not college role:', role, '— redirecting to login');
      navigate('/college/login', { replace: true });
    }
  }, [role, navigate]);

  if (role !== 'college') {
    return (
      <div style={{ display:'flex', justifyContent:'center', alignItems:'center', minHeight:'100vh' }}>
        <div>Checking authentication...</div>
      </div>
    );
  }

  const collegeName = college?.name || 'College';

  const sideItems = [
    { key:'overview',      icon:'📊', label:'Overview' },
    { key:'events',        icon:'🎪', label:'My Events' },
    { key:'create',        icon:'➕', label:'Create Event' },
    { key:'registrations', icon:'👥', label:'Registrations' },
    { key:'profile',       icon:'🏫', label:'Profile' },
  ];

  const handleLogout = () => {
    localStorage.removeItem('opticore_token');
    localStorage.removeItem('opticore_role');
    localStorage.removeItem('opticore_user');
    navigate('/');
  };

  const goEdit = (id) => { setEditId(id); setTab('edit'); };

  return (
    <div style={{ minHeight:'100vh', background:'#f0f2f7', display:'flex', flexDirection:'column' }}>
      <Navbar />
      <div style={{ display:'flex', flex:1, height:'calc(100vh - 64px)', overflow:'hidden' }}>

        <aside style={{ width:230, background:'#fff', borderRight:'1px solid #e2e8f0', display:'flex', flexDirection:'column', flexShrink:0 }}>
          <div style={{ padding:'1rem 1.25rem', borderBottom:'1px solid #e2e8f0', display:'flex', alignItems:'center', gap:10 }}>
            <div style={{ width:38, height:38, borderRadius:8, background:'#1a237e', display:'flex', alignItems:'center', justifyContent:'center', fontSize:18, flexShrink:0 }}>🏫</div>
            <div>
              <div style={{ fontWeight:700, fontSize:13, color:'#0f172a', lineHeight:1.3 }}>{collegeName}</div>
              <div style={{ fontSize:11, color:'#94a3b8' }}>College Account</div>
            </div>
          </div>
          <nav style={{ flex:1, padding:'8px 0' }}>
            {sideItems.map(item => (
              <button key={item.key} onClick={() => setTab(item.key)} style={{
                width:'100%', display:'flex', alignItems:'center', gap:10,
                padding:'11px 1.25rem', border:'none',
                borderLeft:`3px solid ${tab===item.key?'#1a237e':'transparent'}`,
                background: tab===item.key?'#eef2ff':'transparent',
                color: tab===item.key?'#1a237e':'#475569',
                fontWeight: tab===item.key?700:500,
                fontSize:14, cursor:'pointer', textAlign:'left', fontFamily:'inherit',
              }}>
                <span style={{ width:20, textAlign:'center' }}>{item.icon}</span>
                {item.label}
              </button>
            ))}
          </nav>
          <button onClick={handleLogout} style={{ margin:'1rem', padding:'9px 14px', background:'none', border:'1.5px solid #e2e8f0', borderRadius:8, color:'#475569', fontSize:13, fontWeight:600, cursor:'pointer', fontFamily:'inherit', textAlign:'left' }}>
            🚪 Logout
          </button>
        </aside>

        <div style={{ flex:1, overflowY:'auto', padding:'1.5rem' }}>
          {tab==='overview'      && <CollegeOverview setTab={setTab} collegeName={collegeName} />}
          {tab==='events'        && <CollegeEvents setTab={setTab} goEdit={goEdit} />}
          {tab==='create'        && <EventForm mode="create" setTab={setTab} />}
          {tab==='edit'          && <EventForm mode="edit" eventId={editId} setTab={setTab} />}
          {tab==='registrations' && <CollegeRegs />}
          {tab==='profile'       && <CollegeProfile collegeName={collegeName} college={college} />}
        </div>
      </div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}

function Loader() {
  return (
    <div style={{ display:'flex', justifyContent:'center', alignItems:'center', minHeight:200 }}>
      <div style={{ width:36, height:36, border:'3px solid #e2e8f0', borderTopColor:'#1a237e', borderRadius:'50%', animation:'spin 0.7s linear infinite' }} />
    </div>
  );
}

function CollegeOverview({ setTab, collegeName }) {
  const [events, setEvents] = useState([]);
  const [regs, setRegs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/events/college/mine'), api.get('/registrations/college')])
      .then(([e, r]) => { setEvents(e.data.data||[]); setRegs(r.data.data||[]); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  return (
    <div>
      <h1 style={{ fontSize:22, fontWeight:800, marginBottom:'1.25rem' }}>{collegeName}</h1>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(160px,1fr))', gap:'1rem', marginBottom:'1.5rem' }}>
        <StatCard label="Total Events"  value={events.length} icon="🎪" color="#1a237e" />
        <StatCard label="Upcoming"      value={events.filter(e=>new Date(e.startDate)>=new Date()).length} icon="📅" color="#7c3aed" />
        <StatCard label="Registrations" value={regs.length}   icon="👥" color="#16a34a" />
      </div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1rem' }}>
        <h2 style={{ fontSize:18, fontWeight:700 }}>Recent Events</h2>
        <button onClick={()=>setTab('create')} style={{ background:'#7c3aed', color:'#fff', border:'none', padding:'8px 16px', borderRadius:8, fontWeight:600, cursor:'pointer', fontSize:13, fontFamily:'inherit' }}>+ Create Event</button>
      </div>
      {events.length===0 ? (
        <EmptyState icon="🎪" title="No events yet" description="Create your first event!"
          action={<button onClick={()=>setTab('create')} style={{ background:'#1a237e', color:'#fff', border:'none', padding:'9px 20px', borderRadius:8, fontWeight:600, cursor:'pointer', fontFamily:'inherit' }}>Create Event</button>} />
      ) : (
        <div style={{ background:'#fff', border:'1px solid #e2e8f0', borderRadius:12, overflow:'hidden' }}>
          <EventsTable events={events.slice(0,5)} />
        </div>
      )}
    </div>
  );
}

function CollegeEvents({ setTab, goEdit }) {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const load = () => { setLoading(true); api.get('/events/college/mine').then(r=>setEvents(r.data.data||[])).catch(()=>{}).finally(()=>setLoading(false)); };
  useEffect(load, []);
  const handleDelete = async (id) => {
    if (!window.confirm('Delete?')) return;
    try { await api.delete(`/events/${id}`); toast.success('Deleted'); load(); } catch { toast.error('Failed'); }
  };
  return (
    <div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.25rem' }}>
        <h1 style={{ fontSize:22, fontWeight:800 }}>My Events</h1>
        <button onClick={()=>setTab('create')} style={{ background:'#7c3aed', color:'#fff', border:'none', padding:'9px 18px', borderRadius:8, fontWeight:600, cursor:'pointer', fontSize:13, fontFamily:'inherit' }}>+ Create Event</button>
      </div>
      {loading ? <Loader /> : events.length===0 ? (
        <EmptyState icon="🎪" title="No events yet" description="Create your first event." action={<button onClick={()=>setTab('create')} style={{ background:'#1a237e', color:'#fff', border:'none', padding:'9px 20px', borderRadius:8, fontWeight:600, cursor:'pointer', fontFamily:'inherit' }}>Create</button>} />
      ) : (
        <div style={{ background:'#fff', border:'1px solid #e2e8f0', borderRadius:12, overflow:'hidden' }}>
          <EventsTable events={events} onEdit={goEdit} onDelete={handleDelete} showActions />
        </div>
      )}
    </div>
  );
}

function EventsTable({ events, onEdit, onDelete, showActions=false }) {
  return (
    <div style={{ overflowX:'auto' }}>
      <table style={{ width:'100%', borderCollapse:'collapse', fontSize:14 }}>
        <thead><tr style={{ borderBottom:'2px solid #e2e8f0' }}>
          {['Event','Type','Date','City','Fee','Regs',...(showActions?['Actions']:[])].map(h=>(
            <th key={h} style={{ padding:'10px 16px', textAlign:'left', fontSize:12, fontWeight:700, color:'#475569', textTransform:'uppercase', letterSpacing:.5, whiteSpace:'nowrap' }}>{h}</th>
          ))}
        </tr></thead>
        <tbody>
          {events.map(e=>(
            <tr key={e._id} style={{ borderBottom:'1px solid #e2e8f0' }}>
              <td style={{ padding:'12px 16px' }}><div style={{ fontWeight:600, maxWidth:160, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{e.eventName}</div><div style={{ fontSize:11, color:'#94a3b8' }}>{e.category}</div></td>
              <td style={{ padding:'12px 16px' }}><Badge color="purple">{e.eventType}</Badge></td>
              <td style={{ padding:'12px 16px', fontSize:13, color:'#475569', whiteSpace:'nowrap' }}>{formatDate(e.startDate)}</td>
              <td style={{ padding:'12px 16px', fontSize:13, color:'#475569' }}>{e.location?.city}</td>
              <td style={{ padding:'12px 16px', fontWeight:700, color:e.entryFee===0?'#16a34a':'#7c3aed' }}>{formatFee(e.entryFee)}</td>
              <td style={{ padding:'12px 16px' }}><Badge color="blue">{e.totalRegistrations}</Badge></td>
              {showActions && <td style={{ padding:'12px 16px' }}><div style={{ display:'flex', gap:6 }}>
                <button onClick={()=>onEdit(e._id)} style={{ padding:'5px 10px', border:'1.5px solid #e2e8f0', borderRadius:6, background:'none', cursor:'pointer', fontSize:12, fontWeight:600, fontFamily:'inherit' }}>Edit</button>
                <button onClick={()=>onDelete(e._id)} style={{ padding:'5px 10px', border:'none', borderRadius:6, background:'#dc2626', color:'#fff', cursor:'pointer', fontSize:12, fontWeight:600, fontFamily:'inherit' }}>Delete</button>
              </div></td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const defForm = { eventName:'', eventType:'Technical', startDate:'', endDate:'', city:'', venue:'', organizer:'', category:'Technology', description:'', teamSizeMin:'1', teamSizeMax:'1', entryFee:'0', registrationDeadline:'', posterFile:null };

function EventForm({ mode, eventId, setTab }) {
  const [form, setForm] = useState(defForm);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(mode==='edit');

  useEffect(() => {
    if (mode==='edit' && eventId) {
      api.get(`/events/${eventId}`).then(res=>{
        const e=res.data.data;
        setForm({ eventName:e.eventName||'', eventType:e.eventType||'Technical', startDate:e.startDate?.split('T')[0]||'', endDate:e.endDate?.split('T')[0]||'', city:e.location?.city||'', venue:e.location?.venue||'', organizer:e.organizer||'', category:e.category||'Technology', description:e.description||'', teamSizeMin:String(e.teamSize?.min||1), teamSizeMax:String(e.teamSize?.max||1), entryFee:String(e.entryFee||0), registrationDeadline:e.registrationDeadline?.split('T')[0]||'', posterFile:null });
      }).catch(()=>toast.error('Could not load')).finally(()=>setFetching(false));
    }
  }, [mode, eventId]);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.eventName||!form.city||!form.description) { toast.error('Fill all required fields'); return; }
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k,v])=>{ if(k!=='posterFile'&&v!==null&&v!=='') fd.append(k,v); });
      if (form.posterFile) fd.append('poster', form.posterFile);
      if (mode==='create') { await api.post('/events', fd, { headers:{'Content-Type':'multipart/form-data'} }); toast.success('Event created!'); }
      else { await api.put(`/events/${eventId}`, fd, { headers:{'Content-Type':'multipart/form-data'} }); toast.success('Event updated!'); }
      setTab('events');
    } catch (err) { toast.error(err.response?.data?.message||'Failed'); }
    finally { setLoading(false); }
  };

  if (fetching) return <Loader />;
  const f = k => ({ value:form[k], onChange:e=>setForm(p=>({...p,[k]:e.target.value})) });
  const inp = { width:'100%', padding:'10px 14px', border:'1.5px solid #e2e8f0', borderRadius:8, fontSize:14, fontFamily:'inherit', outline:'none', boxSizing:'border-box' };
  const lbl = { display:'block', fontSize:13, fontWeight:600, color:'#475569', marginBottom:5 };

  return (
    <div>
      <h1 style={{ fontSize:22, fontWeight:800, marginBottom:'1.25rem' }}>{mode==='create'?'Create New Event':'Edit Event'}</h1>
      <div style={{ background:'#fff', border:'1px solid #e2e8f0', borderRadius:12, padding:'1.5rem', maxWidth:780 }}>
        <form onSubmit={submit} style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem' }}>
            <div><label style={lbl}>Event Name *</label><input {...f('eventName')} placeholder="e.g. Shaastra 2025" required style={inp} /></div>
            <div><label style={lbl}>Event Type *</label><select {...f('eventType')} style={inp}>{EVENT_TYPES.map(t=><option key={t}>{t}</option>)}</select></div>
            <div><label style={lbl}>Start Date *</label><input type="date" {...f('startDate')} required style={inp} /></div>
            <div><label style={lbl}>End Date *</label><input type="date" {...f('endDate')} required style={inp} /></div>
            <div><label style={lbl}>City *</label><input {...f('city')} placeholder="Chennai" required style={inp} /></div>
            <div><label style={lbl}>Venue</label><input {...f('venue')} placeholder="College campus" style={inp} /></div>
            <div><label style={lbl}>Category *</label><select {...f('category')} style={inp}>{CATEGORIES.map(c=><option key={c}>{c}</option>)}</select></div>
            <div><label style={lbl}>Organizer</label><input {...f('organizer')} placeholder="Club / Dept" style={inp} /></div>
            <div><label style={lbl}>Min Team Size</label><input type="number" min={1} max={10} {...f('teamSizeMin')} style={inp} /></div>
            <div><label style={lbl}>Max Team Size</label><input type="number" min={1} max={10} {...f('teamSizeMax')} style={inp} /></div>
            <div><label style={lbl}>Entry Fee (₹)</label><input type="number" min={0} {...f('entryFee')} placeholder="0 for free" style={inp} /></div>
            <div><label style={lbl}>Reg Deadline</label><input type="date" {...f('registrationDeadline')} style={inp} /></div>
          </div>
          <div><label style={lbl}>Description *</label><textarea {...f('description')} placeholder="Describe your event..." required rows={4} style={{ ...inp, resize:'vertical', minHeight:100 }} /></div>
          <div><label style={lbl}>Event Poster</label><input type="file" accept="image/*" onChange={e=>setForm(p=>({...p,posterFile:e.target.files[0]}))} style={{ padding:8, border:'1.5px solid #e2e8f0', borderRadius:8, width:'100%', fontSize:13 }} /></div>
          <div style={{ display:'flex', gap:10 }}>
            <button type="submit" disabled={loading} style={{ background:'#7c3aed', color:'#fff', border:'none', padding:'10px 24px', borderRadius:8, fontWeight:600, cursor:'pointer', fontSize:14, fontFamily:'inherit' }}>
              {loading?'Saving...':mode==='create'?'Create Event':'Save Changes'}
            </button>
            <button type="button" onClick={()=>setTab('events')} style={{ background:'none', border:'1.5px solid #e2e8f0', padding:'10px 20px', borderRadius:8, fontWeight:600, cursor:'pointer', fontSize:14, fontFamily:'inherit' }}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function CollegeRegs() {
  const [regs, setRegs] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(()=>{ api.get('/registrations/college').then(r=>setRegs(r.data.data||[])).catch(()=>{}).finally(()=>setLoading(false)); },[]);
  return (
    <div>
      <h1 style={{ fontSize:22, fontWeight:800, marginBottom:'1.25rem' }}>Registrations ({regs.length})</h1>
      {loading ? <Loader /> : regs.length===0 ? <EmptyState icon="👥" title="No registrations yet" description="Students will appear once they register." /> : (
        <div style={{ background:'#fff', border:'1px solid #e2e8f0', borderRadius:12, overflow:'hidden' }}>
          <div style={{ overflowX:'auto' }}>
            <table style={{ width:'100%', borderCollapse:'collapse', fontSize:14 }}>
              <thead><tr style={{ borderBottom:'2px solid #e2e8f0' }}>
                {['Student','Event','Team','Date','Payment'].map(h=><th key={h} style={{ padding:'10px 16px', textAlign:'left', fontSize:12, fontWeight:700, color:'#475569', textTransform:'uppercase', letterSpacing:.5 }}>{h}</th>)}
              </tr></thead>
              <tbody>{regs.map(r=>(
                <tr key={r._id} style={{ borderBottom:'1px solid #e2e8f0' }}>
                  <td style={{ padding:'12px 16px' }}><div style={{ fontWeight:600 }}>{r.student?.name||'—'}</div><div style={{ fontSize:12, color:'#94a3b8' }}>{r.student?.email}</div></td>
                  <td style={{ padding:'12px 16px', fontSize:13 }}>{r.event?.eventName}</td>
                  <td style={{ padding:'12px 16px', fontSize:13, color:'#475569' }}>{r.teamName||`${r.teamMembers?.length||1} member(s)`}</td>
                  <td style={{ padding:'12px 16px', fontSize:13, color:'#475569', whiteSpace:'nowrap' }}>{formatDate(r.createdAt)}</td>
                  <td style={{ padding:'12px 16px' }}><Badge color={r.paymentStatus==='paid'||r.paymentStatus==='free'?'green':'amber'}>{r.paymentStatus}</Badge></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function CollegeProfile({ collegeName, college }) {
  return (
    <div>
      <h1 style={{ fontSize:22, fontWeight:800, marginBottom:'1.25rem' }}>College Profile</h1>
      <div style={{ background:'#fff', border:'1px solid #e2e8f0', borderRadius:12, padding:'1.5rem', maxWidth:480 }}>
        <div style={{ display:'flex', alignItems:'center', gap:'1rem', marginBottom:'1.5rem' }}>
          <div style={{ width:56, height:56, borderRadius:12, background:'#1a237e', display:'flex', alignItems:'center', justifyContent:'center', fontSize:24 }}>🏫</div>
          <div><h2 style={{ fontSize:18, marginBottom:4 }}>{collegeName}</h2><Badge color="purple">College Account</Badge></div>
        </div>
        {[['📧 Email',college?.email],['📱 Phone',college?.phone||'—'],['🏙️ City',college?.city||'—']].map(([l,v])=>(
          <div key={l} style={{ display:'flex', justifyContent:'space-between', padding:'11px 0', borderBottom:'1px solid #e2e8f0', fontSize:14 }}>
            <span style={{ color:'#475569' }}>{l}</span><span style={{ fontWeight:600 }}>{v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
