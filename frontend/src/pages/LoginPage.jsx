import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, User, Building2, Shield, Eye, EyeOff, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { authService } from '../services/authService';
import { DEPARTMENTS } from '../utils/helpers';

const ROLES = [
  { id: 'citizen', label: 'Citizen', desc: 'Report & track civic issues', icon: User },
  { id: 'department', label: 'Municipal Officer', desc: 'Resolve department complaints', icon: Building2 },
  { id: 'admin', label: 'Administrator', desc: 'Manage city-wide operations', icon: Shield },
];

export default function LoginPage() {
  const [tab, setTab] = useState('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState('citizen');
  const [departmentName, setDepartmentName] = useState('BBMP Roads Department');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login, addToast } = useApp();
  const navigate = useNavigate();

  const routeByRole = (role) => {
    if (role === 'admin') return '/admin/dashboard';
    if (role === 'department') return '/department/dashboard';
    return '/citizen/home';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim()) {
      setError('Please enter your username or Aadhaar / Citizen ID.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setError('');
    setLoading(true);
    try {
      if (tab === 'signup') {
        await authService.signup(username.trim(), password, selectedRole, departmentName);
        addToast('Account created! Signing you in...', 'success');
      }
      const data = await login(username.trim(), password);
      addToast(`Signed in as ${data.username}`, 'success');
      navigate(routeByRole(data.role));
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = async (demoUser, demoPass) => {
    setUsername(demoUser);
    setPassword(demoPass);
    setError('');
    setLoading(true);
    try {
      const data = await login(demoUser, demoPass);
      addToast(`Signed in to ${data.role} portal`, 'success');
      navigate(routeByRole(data.role));
    } catch (err) {
      setError(err.message || 'Sign in failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: '1fr 1fr', background: '#FFFFFF' }} className="login-split">
      {/* Left Brand Panel */}
      <div
        className="login-brand-panel"
        style={{
          background: 'var(--color-primary-dark)',
          color: '#FFFFFF',
          padding: '56px 48px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div>
          <button
            type="button"
            onClick={() => navigate('/')}
            style={{
              background: 'rgba(255,255,255,0.1)',
              border: '1px solid rgba(255,255,255,0.18)',
              color: '#FFFFFF',
              padding: '7px 14px',
              borderRadius: 8,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 13,
              marginBottom: 40,
            }}
          >
            <ArrowLeft size={14} /> Back to Home
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
            <img src="/logo.svg" alt="BharatCRS" style={{ width: 42, height: 42, borderRadius: 10 }} />
            <div>
              <div style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 800, fontSize: 22 }}>BharatCRS</div>
              <div style={{ fontSize: 11, opacity: 0.75, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                Civic Issue Resolution Platform
              </div>
            </div>
          </div>

          <h1 style={{ fontSize: 34, fontWeight: 800, color: '#FFFFFF', lineHeight: 1.2, marginBottom: 16 }}>
            Unified Portal for Citizens, Officers &amp; Municipal Leaders
          </h1>
          <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.8)', lineHeight: 1.65, maxWidth: 440, marginBottom: 32 }}>
            Submit geo-tagged civic issues, let our neuro-symbolic routing engine assign the right municipal team, and monitor SLA compliance with complete transparency.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[
              'Explainable ML + rule-based complaint prioritization',
              'Dedicated Municipal Officer operational queue & map',
              'Full SLA escalation tracking and audit trail',
            ].map((text) => (
              <div key={text} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14, color: 'rgba(255,255,255,0.9)' }}>
                <CheckCircle2 size={17} color="#A7F3D0" />
                <span>{text}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ fontSize: 12.5, color: 'rgba(255,255,255,0.65)', borderTop: '1px solid rgba(255,255,255,0.14)', paddingTop: 18 }}>
          Municipal Corporation Civic Portal · Role-Based Access Control
        </div>
      </div>

      {/* Right Auth Form */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 24px', background: 'var(--color-surface)' }}>
        <div className="card" style={{ width: '100%', maxWidth: 440, padding: 28 }}>
          <div style={{ display: 'flex', background: 'var(--color-surface)', borderRadius: 10, padding: 4, border: '1px solid var(--color-border)', marginBottom: 24 }}>
            {[
              ['login', 'Sign In'],
              ['signup', 'Create Account'],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setTab(key);
                  setError('');
                }}
                style={{
                  flex: 1,
                  padding: '9px 0',
                  borderRadius: 7,
                  border: 'none',
                  fontSize: 13.5,
                  fontWeight: 600,
                  background: tab === key ? 'var(--color-primary)' : 'transparent',
                  color: tab === key ? '#FFFFFF' : 'var(--color-text-secondary)',
                }}
              >
                {label}
              </button>
            ))}
          </div>

          <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>
            {tab === 'login' ? 'Sign in to BharatCRS' : 'Register an Account'}
          </h2>
          <p style={{ fontSize: 13.5, color: 'var(--color-text-muted)', marginBottom: 20 }}>
            {tab === 'login'
              ? 'Use your Citizen ID, Department Officer username, or Admin credentials.'
              : 'Choose your portal role and create your account.'}
          </p>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {tab === 'signup' && (
              <>
                <div className="form-group">
                  <label className="form-label">Portal Role</label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                    {ROLES.map((r) => {
                      const Icon = r.icon;
                      const active = selectedRole === r.id;
                      return (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => setSelectedRole(r.id)}
                          style={{
                            padding: '10px 8px',
                            borderRadius: 8,
                            border: `1.5px solid ${active ? 'var(--color-primary)' : 'var(--color-border)'}`,
                            background: active ? 'var(--color-primary-light)' : '#FFFFFF',
                            color: active ? 'var(--color-primary-dark)' : 'var(--color-text-secondary)',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: 4,
                          }}
                        >
                          <Icon size={16} />
                          <span style={{ fontSize: 12, fontWeight: 600 }}>{r.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {selectedRole === 'department' && (
                  <div className="form-group">
                    <label className="form-label">Assigned Department</label>
                    <select className="form-select" value={departmentName} onChange={(e) => setDepartmentName(e.target.value)}>
                      {DEPARTMENTS.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>
                )}
              </>
            )}

            <div className="form-group">
              <label className="form-label" htmlFor="login-username">Username / Citizen ID</label>
              <input
                id="login-username"
                type="text"
                className={`form-input ${error && !username ? 'has-error' : ''}`}
                placeholder="e.g. citizen, bbmproadsdepartment, or admin"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  setError('');
                }}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="login-password">Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  className={`form-input ${error && !password ? 'has-error' : ''}`}
                  style={{ paddingRight: 40 }}
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError('');
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--color-text-muted)' }}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && <div className="form-error">{error}</div>}

            <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
              {loading ? 'Signing in...' : tab === 'login' ? 'Sign In' : 'Create Account & Continue'}
              <ArrowRight size={15} />
            </button>
          </form>

          {/* Quick Role Access for Seeded Accounts */}
          <div style={{ marginTop: 22, paddingTop: 18, borderTop: '1px solid var(--color-border)' }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: 10 }}>
              Quick Sign-In (Seeded Portal Accounts)
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleQuickDemo('citizen', 'citizen123')}>
                Citizen
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleQuickDemo('gccroadsdepartment', 'password123')}>
                Officer
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleQuickDemo('admin', 'admin123')}>
                Admin
              </button>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 860px) {
          .login-split { grid-template-columns: 1fr !important; }
          .login-brand-panel { display: none !important; }
        }
      `}</style>
    </div>
  );
}
