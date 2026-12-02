import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Search, MapPin, Building2, Calendar, Clock, ShieldCheck } from 'lucide-react';
import { complaintService } from '../services/complaintService';
import { formatDateTime, getSlaCountdown, mapComplaint } from '../utils/helpers';
import { ComplaintTimeline, PriorityBadge, StatusBadge, EmptyState } from '../components/SharedComponents';
import MapComponent from '../components/MapComponent';
import { useApp } from '../context/AppContext';

export default function TrackComplaintPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isOffline } = useApp();
  const [queryId, setQueryId] = useState(id || '');
  const [complaint, setComplaint] = useState(null);
  const [recentIds, setRecentIds] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    complaintService
      .listComplaints({ limit: 5 })
      .then((list) => setRecentIds((list || []).map(mapComplaint)))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError('');
    complaintService
      .getComplaint(id)
      .then((doc) => setComplaint(mapComplaint(doc)))
      .catch((err) => {
        setComplaint(null);
        setError(err.message || 'Complaint not found');
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!queryId.trim()) return;
    navigate(`/track/${encodeURIComponent(queryId.trim())}`);
  };

  const sla = complaint ? getSlaCountdown(complaint.slaDeadline, complaint.status) : null;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-surface)' }}>
      <header style={{ background: '#FFFFFF', borderBottom: '1px solid var(--color-border)', padding: '0 24px', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => navigate('/')}>
            <ArrowLeft size={15} /> Home
          </button>
          <span style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 700, fontSize: 16, color: 'var(--color-primary-dark)' }}>
            Track Public Complaint
          </span>
        </div>
        <button type="button" className="btn btn-primary btn-sm" onClick={() => navigate('/login')}>
          Portal Login
        </button>
      </header>

      <main style={{ maxWidth: 960, margin: '0 auto', padding: '32px 20px', display: 'flex', flexDirection: 'column', gap: 24 }}>
        {isOffline && (
          <div style={{ background: '#FEE2E2', border: '1px solid #FECACA', color: '#991B1B', padding: '10px 14px', borderRadius: 8, fontSize: 13 }}>
            Backend Offline: Unable to reach the FastAPI server. Start the backend to track live complaints.
          </div>
        )}

        <div className="card">
          <div className="card-body">
            <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: 6 }}>Track Grievance Status</h1>
            <p style={{ fontSize: 13.5, color: 'var(--color-text-secondary)', marginBottom: 16 }}>
              Enter your BharatCRS complaint ID to inspect real-time department routing, SLA deadline, and resolution updates.
            </p>
            <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <div style={{ position: 'relative', flex: 1, minWidth: 240 }}>
                <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
                <input
                  type="text"
                  className="form-input"
                  style={{ paddingLeft: 36 }}
                  placeholder="e.g. bcrs-2026-CHN-104821"
                  value={queryId}
                  onChange={(e) => setQueryId(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-primary">Search Complaint</button>
            </form>

            {recentIds.length > 0 && (
              <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>Sample IDs:</span>
                {recentIds.slice(0, 4).map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    className="btn btn-secondary btn-sm"
                    style={{ fontFamily: 'monospace', fontSize: 11.5, padding: '4px 10px' }}
                    onClick={() => {
                      setQueryId(r.id);
                      navigate(`/track/${r.id}`);
                    }}
                  >
                    {r.id}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {loading && <div className="card"><div className="card-body">Searching civic registry...</div></div>}
        {error && !loading && (
          <div className="card">
            <EmptyState title="Complaint Not Found" desc={error} />
          </div>
        )}

        {complaint && !loading && (
          <>
            <div className="card">
              <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
                  <div>
                    <div style={{ fontFamily: 'monospace', fontSize: 12.5, fontWeight: 700, color: 'var(--color-primary)' }}>
                      {complaint.id}
                    </div>
                    <h2 style={{ fontSize: 20, fontWeight: 700, marginTop: 4 }}>{complaint.title}</h2>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <StatusBadge status={complaint.status} />
                    <PriorityBadge priority={complaint.priority} />
                  </div>
                </div>

                <p style={{ fontSize: 14, color: 'var(--color-text-secondary)', background: 'var(--color-surface)', padding: 14, borderRadius: 8, border: '1px solid var(--color-border)' }}>
                  {complaint.description}
                </p>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 12 }} className="grid-4">
                  <div style={{ fontSize: 13 }}>
                    <div style={{ color: 'var(--color-text-muted)', fontSize: 11.5 }}>Department</div>
                    <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 5, marginTop: 2 }}>
                      <Building2 size={14} color="var(--color-primary)" /> {complaint.department}
                    </div>
                  </div>
                  <div style={{ fontSize: 13 }}>
                    <div style={{ color: 'var(--color-text-muted)', fontSize: 11.5 }}>Location</div>
                    <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 5, marginTop: 2 }}>
                      <MapPin size={14} color="var(--color-primary)" /> {complaint.ward}
                    </div>
                  </div>
                  <div style={{ fontSize: 13 }}>
                    <div style={{ color: 'var(--color-text-muted)', fontSize: 11.5 }}>Submitted</div>
                    <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 5, marginTop: 2 }}>
                      <Calendar size={14} color="var(--color-primary)" /> {formatDateTime(complaint.submittedAt)}
                    </div>
                  </div>
                  <div style={{ fontSize: 13 }}>
                    <div style={{ color: 'var(--color-text-muted)', fontSize: 11.5 }}>SLA Status</div>
                    <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 5, marginTop: 2, color: sla?.overdue ? 'var(--color-danger)' : 'var(--color-primary)' }}>
                      <Clock size={14} /> {sla?.text} ({complaint.slaHours}h)
                    </div>
                  </div>
                </div>

                {complaint.reasoning && (
                  <div style={{ padding: '10px 14px', borderRadius: 8, background: 'var(--color-primary-soft)', border: '1px solid var(--color-border)', fontSize: 13, display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                    <ShieldCheck size={16} color="var(--color-primary)" style={{ marginTop: 2, flexShrink: 0 }} />
                    <div>
                      <strong>Classification &amp; Prioritization Reason:</strong> {complaint.reasoning}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="grid-2">
              <div className="card">
                <div className="card-header"><span className="card-title">Resolution Timeline</span></div>
                <div className="card-body">
                  <ComplaintTimeline
                    status={complaint.status}
                    submittedAt={complaint.submittedAt}
                    resolvedAt={complaint.resolvedAt}
                    officerRemarks={complaint.officerRemarks}
                  />
                </div>
              </div>

              <div className="card">
                <div className="card-header"><span className="card-title">Reported Location</span></div>
                {complaint.lat && complaint.lon ? (
                  <MapComponent complaints={[complaint]} height={300} center={[complaint.lat, complaint.lon]} zoom={15} />
                ) : (
                  <div style={{ padding: 32, textAlign: 'center', color: 'var(--color-text-muted)' }}>No coordinates recorded</div>
                )}
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
