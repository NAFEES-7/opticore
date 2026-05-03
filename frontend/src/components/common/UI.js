import React from 'react';

// ─── Button ───────────────────────────────────────────────────────────────────
export function Button({
  children, variant = 'primary', size = 'md',
  loading = false, fullWidth = false, className = '', ...props
}) {
  const base = {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    gap: '8px', fontFamily: 'inherit', fontWeight: 600, cursor: 'pointer',
    borderRadius: '8px', transition: 'all 0.18s', border: 'none',
    width: fullWidth ? '100%' : undefined, opacity: loading ? 0.7 : 1,
    pointerEvents: loading ? 'none' : undefined,
  };
  const sizes = {
    xs: { padding: '5px 12px', fontSize: '12px' },
    sm: { padding: '7px 16px', fontSize: '13px' },
    md: { padding: '10px 22px', fontSize: '14px' },
    lg: { padding: '13px 28px', fontSize: '15px' },
  };
  const variants = {
    primary: { background: 'var(--primary)', color: '#fff' },
    accent: { background: 'var(--accent)', color: '#fff' },
    outline: { background: 'transparent', border: '1.5px solid var(--border2)', color: 'var(--text)' },
    ghost: { background: 'transparent', color: 'var(--text2)' },
    danger: { background: 'var(--danger)', color: '#fff' },
    success: { background: 'var(--success)', color: '#fff' },
  };

  return (
    <button style={{ ...base, ...sizes[size], ...variants[variant] }} className={className} {...props}>
      {loading ? <span style={{ width: 16, height: 16, border: '2px solid currentColor', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.7s linear infinite', flexShrink: 0 }} /> : null}
      {children}
    </button>
  );
}

// ─── Input ────────────────────────────────────────────────────────────────────
export function Input({ label, error, helper, icon, ...props }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
      {label && <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text2)' }}>{label}</label>}
      <div style={{ position: 'relative' }}>
        {icon && <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', fontSize: '16px' }}>{icon}</span>}
        <input
          style={{
            width: '100%', padding: icon ? '10px 14px 10px 38px' : '10px 14px',
            border: `1.5px solid ${error ? 'var(--danger)' : 'var(--border)'}`,
            borderRadius: '8px', fontSize: '14px', fontFamily: 'inherit',
            background: 'var(--surface)', color: 'var(--text)', outline: 'none',
            transition: 'border 0.15s',
          }}
          {...props}
        />
      </div>
      {error && <span style={{ fontSize: '12px', color: 'var(--danger)' }}>{error}</span>}
      {helper && !error && <span style={{ fontSize: '12px', color: 'var(--text3)' }}>{helper}</span>}
    </div>
  );
}

// ─── Select ───────────────────────────────────────────────────────────────────
export function Select({ label, error, children, ...props }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
      {label && <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text2)' }}>{label}</label>}
      <select
        style={{
          width: '100%', padding: '10px 14px',
          border: `1.5px solid ${error ? 'var(--danger)' : 'var(--border)'}`,
          borderRadius: '8px', fontSize: '14px', fontFamily: 'inherit',
          background: 'var(--surface)', color: 'var(--text)', outline: 'none',
        }}
        {...props}
      >
        {children}
      </select>
      {error && <span style={{ fontSize: '12px', color: 'var(--danger)' }}>{error}</span>}
    </div>
  );
}

// ─── Textarea ─────────────────────────────────────────────────────────────────
export function Textarea({ label, error, ...props }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
      {label && <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text2)' }}>{label}</label>}
      <textarea
        style={{
          width: '100%', padding: '10px 14px',
          border: `1.5px solid ${error ? 'var(--danger)' : 'var(--border)'}`,
          borderRadius: '8px', fontSize: '14px', fontFamily: 'inherit',
          background: 'var(--surface)', color: 'var(--text)', outline: 'none',
          resize: 'vertical', minHeight: '100px',
        }}
        {...props}
      />
      {error && <span style={{ fontSize: '12px', color: 'var(--danger)' }}>{error}</span>}
    </div>
  );
}

// ─── Modal ────────────────────────────────────────────────────────────────────
export function Modal({ isOpen, onClose, title, children, size = 'md' }) {
  if (!isOpen) return null;
  const maxWidths = { sm: '420px', md: '540px', lg: '680px', xl: '800px' };
  return (
    <div
      onClick={(e) => e.target === e.currentTarget && onClose()}
      style={{
        position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.6)',
        zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '1rem', backdropFilter: 'blur(4px)',
      }}
    >
      <div style={{
        background: 'var(--surface)', borderRadius: '16px',
        maxWidth: maxWidths[size], width: '100%',
        maxHeight: '90vh', overflowY: 'auto',
        padding: '1.75rem', boxShadow: '0 20px 60px rgba(0,0,0,0.25)',
        animation: 'fadeIn 0.2s ease',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <h2 style={{ fontSize: '20px', margin: 0 }}>{title}</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '22px', color: 'var(--text2)', cursor: 'pointer', lineHeight: 1, padding: '2px 6px', borderRadius: '6px' }}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ─── Badge ────────────────────────────────────────────────────────────────────
export function Badge({ children, color = 'blue' }) {
  const colors = {
    blue: { bg: '#dbeafe', text: '#1d4ed8' },
    purple: { bg: '#ede9fe', text: '#6d28d9' },
    green: { bg: '#dcfce7', text: '#15803d' },
    amber: { bg: '#fef3c7', text: '#b45309' },
    red: { bg: '#fee2e2', text: '#b91c1c' },
    gray: { bg: '#f1f5f9', text: '#475569' },
    teal: { bg: '#ccfbf1', text: '#0f766e' },
  };
  const c = colors[color] || colors.gray;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', padding: '3px 10px',
      borderRadius: '20px', fontSize: '12px', fontWeight: 700,
      background: c.bg, color: c.text,
    }}>
      {children}
    </span>
  );
}

// ─── StatCard ─────────────────────────────────────────────────────────────────
export function StatCard({ label, value, icon, color = 'var(--primary)', subtitle }) {
  return (
    <div style={{
      background: 'var(--surface)', borderRadius: 'var(--radius)', padding: '1.25rem',
      border: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: '6px',
    }}>
      {icon && <div style={{ fontSize: '24px', marginBottom: '2px' }}>{icon}</div>}
      <div style={{ fontSize: '30px', fontWeight: 800, color, lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: '13px', color: 'var(--text2)', fontWeight: 500 }}>{label}</div>
      {subtitle && <div style={{ fontSize: '12px', color: 'var(--text3)' }}>{subtitle}</div>}
    </div>
  );
}

// ─── EmptyState ───────────────────────────────────────────────────────────────
export function EmptyState({ icon = '📭', title, description, action }) {
  return (
    <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text2)' }}>
      <div style={{ fontSize: '52px', marginBottom: '1rem' }}>{icon}</div>
      {title && <h3 style={{ marginBottom: '8px', color: 'var(--text)' }}>{title}</h3>}
      {description && <p style={{ fontSize: '14px', maxWidth: '360px', margin: '0 auto' }}>{description}</p>}
      {action && <div style={{ marginTop: '1.25rem' }}>{action}</div>}
    </div>
  );
}

// ─── Pagination ───────────────────────────────────────────────────────────────
export function Pagination({ page, pages, onPage }) {
  if (pages <= 1) return null;
  return (
    <div style={{ display: 'flex', gap: '6px', justifyContent: 'center', marginTop: '1.5rem', flexWrap: 'wrap' }}>
      <Button variant="outline" size="sm" onClick={() => onPage(page - 1)} disabled={page === 1}>← Prev</Button>
      {Array.from({ length: Math.min(pages, 7) }, (_, i) => {
        const p = i + 1;
        return (
          <Button key={p} size="sm" variant={p === page ? 'primary' : 'outline'} onClick={() => onPage(p)}>{p}</Button>
        );
      })}
      <Button variant="outline" size="sm" onClick={() => onPage(page + 1)} disabled={page === pages}>Next →</Button>
    </div>
  );
}

// ─── Alert ────────────────────────────────────────────────────────────────────
export function Alert({ type = 'info', children }) {
  const styles = {
    info: { bg: 'var(--info-bg)', border: 'var(--info)', text: '#0369a1', icon: 'ℹ️' },
    success: { bg: 'var(--success-bg)', border: 'var(--success)', text: '#15803d', icon: '✅' },
    warning: { bg: 'var(--warning-bg)', border: 'var(--warning)', text: '#b45309', icon: '⚠️' },
    error: { bg: 'var(--danger-bg)', border: 'var(--danger)', text: '#b91c1c', icon: '❌' },
  };
  const s = styles[type];
  return (
    <div style={{
      background: s.bg, border: `1px solid ${s.border}`, borderRadius: '8px',
      padding: '12px 16px', display: 'flex', gap: '10px', alignItems: 'flex-start',
      fontSize: '14px', color: s.text,
    }}>
      <span style={{ flexShrink: 0 }}>{s.icon}</span>
      <div>{children}</div>
    </div>
  );
}
