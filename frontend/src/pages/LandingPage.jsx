import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Search,
  FilePlus2,
  Cpu,
  Building2,
  Activity,
  CheckCircle2,
  CarFront,
  Trash2,
  Droplets,
  Zap,
  Waves,
  Landmark,
  MapPin,
  Clock,
  ShieldCheck,
  Menu,
  X,
} from 'lucide-react';
import { statsService } from '../services/statsService';
import { complaintService } from '../services/complaintService';
import { mapComplaint, timeAgo } from '../utils/helpers';
import { StatusBadge, PriorityBadge } from '../components/SharedComponents';
import MapComponent from '../components/MapComponent';
import { useApp } from '../context/AppContext';

const HOW_IT_WORKS = [
  { step: '01', title: 'Report an issue', desc: 'Describe the civic problem with photos, voice dictation, and exact map coordinates.', icon: FilePlus2 },
  { step: '02', title: 'Intelligent classification & prioritization', desc: 'Our neuro-symbolic engine detects issue type, severity, and explainable priority.', icon: Cpu },
  { step: '03', title: 'Automatic department assignment', desc: 'Deterministic civic rules route the ticket to the accountable municipal unit.', icon: Building2 },
  { step: '04', title: 'Track progress', desc: 'Follow live SLA deadlines, officer remarks, and status transitions in real time.', icon: Activity },
  { step: '05', title: 'Resolution & verification', desc: 'Inspect resolution photo evidence and verify closure with citizen feedback.', icon: CheckCircle2 },
];

const CATEGORIES = [
  { name: 'Roads', desc: 'Potholes, broken pavements, road cave-ins', icon: CarFront },
  { name: 'Sanitation', desc: 'Garbage overflow, sweeping, waste bins', icon: Trash2 },
  { name: 'Water Supply', desc: 'Pipe leaks, contamination, supply disruption', icon: Droplets },
  { name: 'Electricity', desc: 'Streetlights, exposed wiring, pole faults', icon: Zap },
  { name: 'Drainage', desc: 'Blocked storm drains, sewage overflow', icon: Waves },
  { name: 'Public Infrastructure', desc: 'Traffic signals, parks, pedestrian crossings', icon: Landmark },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const { isOffline } = useApp();
  const [stats, setStats] = useState(null);
  const [recentComplaints, setRecentComplaints] = useState([]);
  const [trackId, setTrackId] = useState('');
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => {
    statsService
      .getStats()
      .then(setStats)
      .catch(() => { });
    complaintService
      .listComplaints({ limit: 8 })
      .then((list) => setRecentComplaints((list || []).map(mapComplaint)))
      .catch(() => { });
  }, []);

  const handleQuickTrack = (e) => {
    e.preventDefault();
    if (!trackId.trim()) {
      navigate('/track');
      return;
    }
    navigate(`/track/${encodeURIComponent(trackId.trim())}`);
  };

  return (
    <div style={{ minHeight: '100vh', background: '#FFFFFF', color: 'var(--color-text)' }}>
      {/* Public Navbar */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 100,
          background: 'rgba(255,255,255,0.96)',
          backdropFilter: 'blur(8px)',
          borderBottom: '1px solid var(--color-border)',
        }}
      >
        <div
          style={{
            maxWidth: 1200,
            margin: '0 auto',
            padding: '0 24px',
            height: 68,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 20,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }} onClick={() => navigate('/')}>
            <img src="/logo.svg" alt="BharatCRS" style={{ width: 34, height: 34 }} />
            <div>
              <span style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 800, fontSize: 19, color: 'var(--color-primary-dark)' }}>
                BharatCRS
              </span>
              <span style={{ display: 'block', fontSize: 10.5, color: 'var(--color-text-muted)', fontWeight: 600, letterSpacing: '0.04em' }}>
                CIVIC RESOLUTION PLATFORM
              </span>
            </div>
          </div>

          <nav className="landing-nav-links" style={{ display: 'flex', alignItems: 'center', gap: 26, fontSize: 14, fontWeight: 500, color: 'var(--color-text-secondary)' }}>
            <a href="#home">Home</a>
            <a href="#about">About</a>
            <a href="#how-it-works">How It Works</a>
            <button
              type="button"
              onClick={() => navigate('/track')}
              style={{ background: 'none', border: 'none', fontSize: 14, fontWeight: 500, color: 'var(--color-text-secondary)' }}
            >
              Track Complaint
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => navigate('/login')}>
              Login
            </button>
          </nav>

          <button
            type="button"
            className="icon-btn landing-mobile-btn"
            onClick={() => setMobileMenu((m) => !m)}
            aria-label="Toggle Menu"
            style={{ display: 'none' }}
          >
            {mobileMenu ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

        {mobileMenu && (
          <div style={{ borderTop: '1px solid var(--color-border)', padding: '14px 24px', display: 'flex', flexDirection: 'column', gap: 12, background: '#FFFFFF' }}>
            <a href="#home" onClick={() => setMobileMenu(false)}>Home</a>
            <a href="#about" onClick={() => setMobileMenu(false)}>About</a>
            <a href="#how-it-works" onClick={() => setMobileMenu(false)}>How It Works</a>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => navigate('/track')}>Track Complaint</button>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => navigate('/login')}>Login</button>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section id="home" style={{ background: 'var(--color-surface)', borderBottom: '1px solid var(--color-border)', padding: '64px 24px' }}>
        <div
          className="landing-hero-grid"
          style={{
            maxWidth: 1200,
            margin: '0 auto',
            display: 'grid',
            gridTemplateColumns: '1.15fr 0.85fr',
            gap: 48,
            alignItems: 'center',
          }}
        >
          <div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '6px 12px',
                borderRadius: 999,
                background: 'var(--color-primary-light)',
                color: 'var(--color-primary)',
                fontSize: 12.5,
                fontWeight: 600,
                marginBottom: 18,
              }}
            >
              <ShieldCheck size={14} />
              Transparent Municipal Grievance Redressal
            </div>
            <h1 style={{ fontSize: 44, fontWeight: 800, lineHeight: 1.12, color: 'var(--color-text)', marginBottom: 18 }}>
              Building Better Cities, One Resolution at a Time.
            </h1>
            <p style={{ fontSize: 16.5, color: 'var(--color-text-secondary)', lineHeight: 1.65, maxWidth: 560, marginBottom: 28 }}>
              BharatCRS enables citizens to report neighborhood civic issues with geo-tagged evidence, automatically classifies and prioritizes each request using explainable rules, and tracks municipal resolution through verified closure.
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 28 }}>
              <button type="button" className="btn btn-primary btn-lg" onClick={() => navigate('/login')}>
                Report an Issue <ArrowRight size={16} />
              </button>
              <button type="button" className="btn btn-secondary btn-lg" onClick={() => navigate('/track')}>
                <Search size={16} /> Track Complaint
              </button>
            </div>

            <form onSubmit={handleQuickTrack} style={{ display: 'flex', gap: 8, maxWidth: 440 }}>
              <input
                type="text"
                className="form-input"
                placeholder="Enter Complaint ID (e.g. bcrs-2026-CHN-104821)"
                value={trackId}
                onChange={(e) => setTrackId(e.target.value)}
              />
              <button type="submit" className="btn btn-secondary">
                Lookup
              </button>
            </form>
          </div>

          {/* Clean Platform Dashboard Preview Card */}
          <div className="card" style={{ boxShadow: 'var(--shadow-md)' }}>
            <div className="card-header" style={{ background: 'var(--color-primary-dark)', color: '#FFFFFF', borderBottom: 'none' }}>
              <div>
                <div style={{ fontSize: 12, opacity: 0.8 }}>Municipal Operations Console</div>
                <div style={{ fontSize: 15, fontWeight: 700, color: '#FFFFFF', marginTop: 2 }}>Live Grievance Workflow</div>
              </div>
              <span style={{ fontSize: 11, fontWeight: 600, padding: '4px 10px', borderRadius: 999, background: 'rgba(255,255,255,0.16)', color: '#FFFFFF' }}>
                {isOffline ? 'API Offline' : 'Live Sync'}
              </span>
            </div>
            <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
                <div style={{ padding: 12, borderRadius: 8, background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
                  <div style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>Total Logged</div>
                  <div style={{ fontSize: 22, fontWeight: 700, marginTop: 4 }}>{stats?.total_complaints ?? '—'}</div>
                </div>
                <div style={{ padding: 12, borderRadius: 8, background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
                  <div style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>Resolved</div>
                  <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--color-primary)', marginTop: 4 }}>{stats?.resolved ?? '—'}</div>
                </div>
                <div style={{ padding: 12, borderRadius: 8, background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
                  <div style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>SLA Compliance</div>
                  <div style={{ fontSize: 22, fontWeight: 700, marginTop: 4 }}>{stats?.sla_compliance_rate != null ? `${stats.sla_compliance_rate}%` : '—'}</div>
                </div>
              </div>

              <div style={{ padding: 14, borderRadius: 10, background: 'var(--color-primary-soft)', border: '1px solid var(--color-border)' }}>
                <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--color-primary)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 8 }}>
                  Intelligent Classification Example
                </div>
                <div style={{ fontSize: 13.5, fontWeight: 600, marginBottom: 8 }}>
                  “Large pothole near Government School gate”
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 12.5, color: 'var(--color-text-secondary)' }}>
                  <div><strong>Category:</strong> Road Infrastructure</div>
                  <div><strong>Department:</strong> GCC Roads Dept</div>
                  <div><strong>Priority:</strong> <span style={{ color: '#9A3412', fontWeight: 700 }}>High (24h SLA)</span></div>
                  <div><strong>Trigger:</strong> School Zone Safety</div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {recentComplaints.slice(0, 2).map((c) => (
                  <div
                    key={c.id}
                    onClick={() => navigate(`/track/${c.id}`)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                      padding: '10px 12px',
                      borderRadius: 8,
                      border: '1px solid var(--color-border)',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.title}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--color-text-muted)' }}>{c.department} · {c.ward}</div>
                    </div>
                    <StatusBadge status={c.status} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About & Platform Stats */}
      <section id="about" style={{ padding: '56px 24px', borderBottom: '1px solid var(--color-border)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 20 }} className="grid-4">
          <div className="metric-card">
            <span className="metric-label">Total Complaints Reported</span>
            <span className="metric-value">{stats?.total_complaints ?? '0'}</span>
            <span className="metric-sub">{isOffline ? 'Backend Offline' : 'Live Backend Counter'}</span>
          </div>
          <div className="metric-card">
            <span className="metric-label">Active Resolutions</span>
            <span className="metric-value">{(stats?.assigned || 0) + (stats?.in_progress || 0) + (stats?.in_process || 0)}</span>
            <span className="metric-sub">Assigned &amp; in progress</span>
          </div>
          <div className="metric-card">
            <span className="metric-label">Verified Resolved</span>
            <span className="metric-value" style={{ color: 'var(--color-primary)' }}>{stats?.resolved ?? '0'}</span>
            <span className="metric-sub">Closed with feedback loop</span>
          </div>
          <div className="metric-card">
            <span className="metric-label">Municipal Departments</span>
            <span className="metric-value">{stats?.department_metrics?.length || 15}</span>
            <span className="metric-sub">Automated routing coverage</span>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" style={{ padding: '64px 24px', background: '#FFFFFF' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ maxWidth: 620, marginBottom: 36 }}>
            <h2 style={{ fontSize: 28, fontWeight: 800, marginBottom: 10 }}>How BharatCRS Works</h2>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: 15 }}>
              A structured five-stage civic resolution pipeline combining machine-assisted classification with auditable municipal rules.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: 16 }} className="how-grid">
            {HOW_IT_WORKS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div className="metric-icon" style={{ width: 38, height: 38 }}>
                      <Icon size={18} />
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--color-text-muted)' }}>STEP {item.step}</span>
                  </div>
                  <h3 style={{ fontSize: 15, fontWeight: 700 }}>{item.title}</h3>
                  <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', lineHeight: 1.55 }}>{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Issue Categories */}
      <section style={{ padding: '64px 24px', background: 'var(--color-surface)', borderTop: '1px solid var(--color-border)', borderBottom: '1px solid var(--color-border)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 32, gap: 16, flexWrap: 'wrap' }}>
            <div>
              <h2 style={{ fontSize: 28, fontWeight: 800, marginBottom: 8 }}>Civic Issue Categories</h2>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: 15 }}>
                Report grievances across six essential urban service domains.
              </p>
            </div>
            <button type="button" className="btn btn-primary" onClick={() => navigate('/login')}>
              Submit a Report
            </button>
          </div>

          <div className="grid-3">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              return (
                <div key={cat.name} className="card" style={{ padding: 22, display: 'flex', alignItems: 'flex-start', gap: 16 }}>
                  <div className="metric-icon" style={{ width: 44, height: 44 }}>
                    <Icon size={20} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>{cat.name}</h3>
                    <p style={{ fontSize: 13.5, color: 'var(--color-text-secondary)' }}>{cat.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Public Issue Map & Recent Complaints */}
      <section style={{ padding: '64px 24px', background: '#FFFFFF' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: 28 }} className="grid-2">
          <div className="card">
            <div className="card-header">
              <span className="card-title"><MapPin size={17} color="var(--color-primary)" /> Public Civic Issue Map</span>
              <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>Bangalore Ward View</span>
            </div>
            <MapComponent complaints={recentComplaints} height={360} onPinClick={(c) => navigate(`/track/${c.id}`)} />
          </div>

          <div className="card">
            <div className="card-header">
              <span className="card-title"><Clock size={17} color="var(--color-primary)" /> Recent Public Complaints</span>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => navigate('/track')}>
                Track Any ID
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {recentComplaints.slice(0, 5).map((c, idx) => (
                <div
                  key={c.id}
                  onClick={() => navigate(`/track/${c.id}`)}
                  style={{
                    padding: '14px 20px',
                    borderBottom: idx < 4 ? '1px solid var(--color-border)' : 'none',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <span style={{ fontFamily: 'monospace', fontSize: 11.5, fontWeight: 700, color: 'var(--color-primary)' }}>{c.id}</span>
                      <PriorityBadge priority={c.priority} />
                    </div>
                    <div style={{ fontSize: 13.5, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.title}</div>
                    <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>
                      {c.ward} · {c.department} · {timeAgo(c.submittedAt)}
                    </div>
                  </div>
                  <StatusBadge status={c.status} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ background: 'var(--color-primary-dark)', color: '#FFFFFF', padding: '44px 24px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'grid', gridTemplateColumns: '1.4fr 1fr 1fr', gap: 32 }} className="grid-3">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <img src="/logo.svg" alt="BharatCRS" style={{ width: 28, height: 28, borderRadius: 6 }} />
              <span style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 700, fontSize: 17 }}>BharatCRS</span>
            </div>
            <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.78)', lineHeight: 1.6, maxWidth: 360 }}>
              Civic Issue Resolution Platform built with neuro-symbolic classification and auditable municipal SLA tracking.
            </p>
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 10 }}>Platform Links</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13, color: 'rgba(255,255,255,0.8)' }}>
              <a href="#how-it-works">How It Works</a>
              <button type="button" onClick={() => navigate('/track')} style={{ background: 'none', border: 'none', color: 'inherit', textAlign: 'left', padding: 0 }}>Track Complaint</button>
              <button type="button" onClick={() => navigate('/login')} style={{ background: 'none', border: 'none', color: 'inherit', textAlign: 'left', padding: 0 }}>Citizen &amp; Officer Login</button>
            </div>
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 10 }}>Civic Support &amp; Disclaimer</div>
            <p style={{ fontSize: 12.5, color: 'rgba(255,255,255,0.78)', lineHeight: 1.6 }}>
              Helpline: 1913 (Municipal Grievance Desk)<br />
              Email: support@bharatcrs.civic.in<br />
              Disclaimer: For life-threatening emergencies, call 112 immediately.
            </p>
          </div>
        </div>
      </footer>

      <style>{`
        @media (max-width: 960px) {
          .landing-hero-grid { grid-template-columns: 1fr !important; }
          .how-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
        @media (max-width: 720px) {
          .landing-nav-links { display: none !important; }
          .landing-mobile-btn { display: inline-flex !important; }
          .how-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
