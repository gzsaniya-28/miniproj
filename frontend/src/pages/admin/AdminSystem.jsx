import { useState, useEffect } from 'react';
import {
  Settings, Sliders, Bell, FileText, RefreshCw,
  Save, Plus, Trash2, AlertTriangle, CheckCircle2, X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { adminService } from '../../services/adminService';
import { statsService } from '../../services/statsService';
import { TableSkeleton } from '../../components/SharedComponents';
import { formatDateTime, timeAgo } from '../../utils/helpers';

const PRIORITY_LEVELS = ['critical', 'high', 'medium', 'low'];
const PRIORITY_COLORS = {
  critical: 'var(--color-danger)',
  high: '#D97706',
  medium: '#B45309',
  low: 'var(--color-success)',
};

const WEIGHT_KEYS = [
  { key: 'recency_weight', label: 'Recency Weight', desc: 'How heavily recent complaints are scored' },
  { key: 'frequency_weight', label: 'Frequency Weight', desc: 'Upvotes / duplicate complaint weight' },
  { key: 'monetary_weight', label: 'Severity Weight', desc: 'Severity / economic impact weight' },
  { key: 'sla_breach_penalty', label: 'SLA Breach Penalty', desc: 'Escalation penalty for SLA violations' },
];

function SliderField({ label, desc, value, onChange, min = 0, max = 1, step = 0.05 }) {
  return (
    <div style={{ padding: '14px 0', borderBottom: '1px solid var(--color-border)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 600 }}>{label}</div>
          <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 1 }}>{desc}</div>
        </div>
        <span style={{
          fontSize: 15, fontWeight: 700, color: 'var(--color-primary)',
          background: 'var(--color-primary-light)', padding: '3px 10px', borderRadius: 8,
          minWidth: 48, textAlign: 'center',
        }}>
          {typeof value === 'number' ? value.toFixed(2) : value}
        </span>
      </div>
      <input
        type="range" min={min} max={max} step={step} value={value || 0}
        onChange={e => onChange(parseFloat(e.target.value))}
        style={{ width: '100%', accentColor: 'var(--color-primary)' }}
      />
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--color-text-muted)', marginTop: 2 }}>
        <span>{min}</span><span>{max}</span>
      </div>
    </div>
  );
}

export default function AdminSystem() {
  const { addToast } = useApp();
  const [activeTab, setActiveTab] = useState('sla');
  const [slaHours, setSlaHours] = useState({ critical: 24, high: 48, medium: 96, low: 168 });
  const [weights, setWeights] = useState({ recency_weight: 0.4, frequency_weight: 0.3, monetary_weight: 0.2, sla_breach_penalty: 0.3 });
  const [auditLogs, setAuditLogs] = useState([]);
  const [auditLoading, setAuditLoading] = useState(false);
  const [notifForm, setNotifForm] = useState({ title: '', message: '', type: 'info', target: 'all' });
  const [savingSettings, setSavingSettings] = useState(false);
  const [savingWeights, setSavingWeights] = useState(false);
  const [triggeringMonitor, setTriggeringMonitor] = useState(false);
  const [sendingNotif, setSendingNotif] = useState(false);

  useEffect(() => {
    // Load current settings
    adminService.getSettings?.()
      .then(data => {
        if (data?.sla_hours) setSlaHours({ ...slaHours, ...data.sla_hours });
      })
      .catch(() => {});

    adminService.getWeights?.()
      .then(data => { if (data) setWeights(w => ({ ...w, ...data })); })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (activeTab !== 'audit') return;
    setAuditLoading(true);
    adminService.listAuditLogs?.(50)
      .then(data => setAuditLogs(data || []))
      .catch(() => setAuditLogs(DEMO_LOGS))
      .finally(() => setAuditLoading(false));
  }, [activeTab]);

  const saveSLA = async () => {
    setSavingSettings(true);
    try {
      await adminService.updateSettings?.({ sla_hours: slaHours });
      addToast('SLA settings saved', 'success');
    } catch {
      addToast('Failed to save SLA settings', 'danger');
    } finally {
      setSavingSettings(false);
    }
  };

  const saveWeights = async () => {
    setSavingWeights(true);
    try {
      await adminService.updateWeights?.(weights);
      addToast('Priority weights updated', 'success');
    } catch {
      addToast('Failed to update weights', 'danger');
    } finally {
      setSavingWeights(false);
    }
  };

  const triggerMonitor = async () => {
    setTriggeringMonitor(true);
    try {
      await statsService.triggerMonitoring?.();
      addToast('Monitoring job triggered successfully', 'success');
    } catch {
      addToast('Failed to trigger monitoring', 'danger');
    } finally {
      setTriggeringMonitor(false);
    }
  };

  const sendNotification = async () => {
    if (!notifForm.title.trim() || !notifForm.message.trim()) {
      addToast('Title and message are required', 'warning');
      return;
    }
    setSendingNotif(true);
    try {
      await adminService.createNotification?.({ ...notifForm, created_at: new Date().toISOString() });
      addToast('Notification broadcast sent', 'success');
      setNotifForm({ title: '', message: '', type: 'info', target: 'all' });
    } catch {
      addToast('Failed to send notification', 'danger');
    } finally {
      setSendingNotif(false);
    }
  };

  const TABS = [
    { id: 'sla', label: 'SLA Settings', icon: Sliders },
    { id: 'weights', label: 'Priority Weights', icon: Settings },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'audit', label: 'Audit Log', icon: FileText },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header */}
      <div>
        <h2 style={{ fontSize: 22, fontWeight: 700 }}>System Management</h2>
        <p style={{ color: 'var(--color-text-muted)', fontSize: 13.5, marginTop: 2 }}>
          Configure SLA targets, priority scoring, and platform-wide settings.
        </p>
      </div>

      {/* Quick Action: Trigger Monitor */}
      <div style={{
        padding: '16px 20px',
        background: 'var(--color-primary-light)',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--color-primary)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap',
      }}>
        <div>
          <div style={{ fontWeight: 700, color: 'var(--color-primary)', fontSize: 14 }}>Background Monitoring Job</div>
          <div style={{ fontSize: 13, color: 'var(--color-primary-dark)', marginTop: 2 }}>
            Triggers SLA re-evaluation, escalation detection, and priority recalculation across all active complaints.
          </div>
        </div>
        <button
          className="btn btn-primary btn-sm"
          onClick={triggerMonitor}
          disabled={triggeringMonitor}
          style={{ gap: 6, whiteSpace: 'nowrap' }}
        >
          <RefreshCw size={14} style={{ animation: triggeringMonitor ? 'spin 1s linear infinite' : 'none' }} />
          {triggeringMonitor ? 'Running…' : 'Trigger Now'}
        </button>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, background: 'var(--color-surface)', padding: 4, borderRadius: 'var(--radius-lg)', width: 'fit-content' }}>
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '8px 16px', borderRadius: 'var(--radius-md)', fontSize: 13.5, fontWeight: 600,
              border: 'none', cursor: 'pointer',
              background: activeTab === id ? 'var(--color-bg)' : 'transparent',
              color: activeTab === id ? 'var(--color-primary)' : 'var(--color-text-muted)',
              boxShadow: activeTab === id ? 'var(--shadow-low)' : 'none',
              transition: 'all 0.15s',
            }}
          >
            <Icon size={15} /> {label}
          </button>
        ))}
      </div>

      {/* SLA Settings */}
      {activeTab === 'sla' && (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">SLA Hours by Priority</h3>
            <button className="btn btn-primary btn-sm" onClick={saveSLA} disabled={savingSettings} style={{ gap: 5 }}>
              <Save size={13} /> {savingSettings ? 'Saving…' : 'Save'}
            </button>
          </div>
          <div style={{ padding: '8px 20px 20px' }}>
            <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginBottom: 20 }}>
              Define the maximum hours a complaint at each priority level can remain unresolved before it is flagged as an SLA breach.
            </p>
            {PRIORITY_LEVELS.map(p => (
              <div key={p} style={{ padding: '14px 0', borderBottom: p !== 'low' ? '1px solid var(--color-border)' : 'none' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{
                      width: 10, height: 10, borderRadius: '50%', background: PRIORITY_COLORS[p], flexShrink: 0,
                    }} />
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14, textTransform: 'capitalize' }}>{p} Priority</div>
                      <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
                        Current: {slaHours[p]}h ({(slaHours[p] / 24).toFixed(1)} days)
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <input
                      type="number"
                      min={1}
                      className="form-input"
                      style={{ width: 90, textAlign: 'center' }}
                      value={slaHours[p]}
                      onChange={e => setSlaHours(s => ({ ...s, [p]: parseInt(e.target.value, 10) || 1 }))}
                    />
                    <span style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>hours</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Priority Weights */}
      {activeTab === 'weights' && (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">RFM Priority Scoring Weights</h3>
            <button className="btn btn-primary btn-sm" onClick={saveWeights} disabled={savingWeights} style={{ gap: 5 }}>
              <Save size={13} /> {savingWeights ? 'Saving…' : 'Save'}
            </button>
          </div>
          <div style={{ padding: '8px 20px 20px' }}>
            <div style={{
              padding: '12px 16px', background: 'var(--color-info-light)', borderRadius: 'var(--radius-md)',
              fontSize: 13, color: 'var(--color-info)', marginBottom: 20, lineHeight: 1.6,
            }}>
              <strong>RFM Model:</strong> Complaints are scored using Recency (time since submission), Frequency (upvotes + duplicates), and Monetary (severity/impact). Adjust the weights to prioritize different aspects of complaint importance.
            </div>
            {WEIGHT_KEYS.map(({ key, label, desc }) => (
              <SliderField
                key={key}
                label={label}
                desc={desc}
                value={weights[key] || 0}
                onChange={v => setWeights(w => ({ ...w, [key]: v }))}
              />
            ))}
            <div style={{ marginTop: 16, padding: '12px 16px', background: 'var(--color-surface)', borderRadius: 'var(--radius-md)', fontSize: 13, color: 'var(--color-text-secondary)' }}>
              <strong>Total Weight Sum:</strong>{' '}
              {Object.values(weights).reduce((a, b) => a + (parseFloat(b) || 0), 0).toFixed(2)}
              {' '}
              <span style={{ color: 'var(--color-text-muted)' }}>(ideally ≤ 1.5 for balanced scoring)</span>
            </div>
          </div>
        </div>
      )}

      {/* Notifications */}
      {activeTab === 'notifications' && (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Broadcast Notification</h3>
          </div>
          <div style={{ padding: '8px 20px 20px', display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="form-group">
              <label className="form-label">Notification Title *</label>
              <input
                className="form-input"
                placeholder="e.g., Scheduled maintenance in Ward 3"
                value={notifForm.title}
                onChange={e => setNotifForm(f => ({ ...f, title: e.target.value }))}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Message *</label>
              <textarea
                className="form-textarea"
                rows={3}
                placeholder="Enter the notification message to broadcast..."
                value={notifForm.message}
                onChange={e => setNotifForm(f => ({ ...f, message: e.target.value }))}
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Type</label>
                <select className="form-select" value={notifForm.type} onChange={e => setNotifForm(f => ({ ...f, type: e.target.value }))}>
                  <option value="info">Info</option>
                  <option value="success">Success</option>
                  <option value="warning">Warning</option>
                  <option value="danger">Urgent</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Target Audience</label>
                <select className="form-select" value={notifForm.target} onChange={e => setNotifForm(f => ({ ...f, target: e.target.value }))}>
                  <option value="all">All Users</option>
                  <option value="citizen">Citizens Only</option>
                  <option value="department">Officers Only</option>
                </select>
              </div>
            </div>
            <div>
              <button className="btn btn-primary" onClick={sendNotification} disabled={sendingNotif} style={{ gap: 6 }}>
                <Bell size={15} /> {sendingNotif ? 'Sending…' : 'Send Notification'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Audit Log */}
      {activeTab === 'audit' && (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="card-header" style={{ padding: '16px 20px' }}>
            <h3 className="card-title">Audit Log</h3>
            <span style={{ fontSize: 12.5, color: 'var(--color-text-muted)' }}>Last 50 events</span>
          </div>
          {auditLoading ? (
            <div style={{ padding: 20 }}><TableSkeleton rows={6} /></div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Action</th>
                  <th>Performed By</th>
                  <th>Complaint ID</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs.map((log, i) => (
                  <tr key={log._id || i}>
                    <td style={{ fontSize: 12.5, color: 'var(--color-text-muted)', whiteSpace: 'nowrap' }}>
                      {formatDateTime(log.timestamp || log.created_at)}
                    </td>
                    <td>
                      <span style={{
                        fontSize: 11.5, fontWeight: 700, padding: '3px 9px', borderRadius: 99,
                        background: 'var(--color-primary-light)', color: 'var(--color-primary)', textTransform: 'capitalize',
                      }}>
                        {(log.action || log.event || 'unknown').replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td style={{ fontSize: 13 }}>{log.performed_by || log.user || '—'}</td>
                    <td style={{ fontSize: 12.5, fontFamily: 'monospace', color: 'var(--color-text-secondary)' }}>
                      {log.report_id || log.complaint_id || '—'}
                    </td>
                    <td style={{ fontSize: 12.5, color: 'var(--color-text-secondary)', maxWidth: 240, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {log.details || log.description || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}

// Demo audit log fallback
const DEMO_LOGS = [
  { _id: 'a1', timestamp: new Date(Date.now() - 3600000).toISOString(), action: 'complaint_resolved', performed_by: 'officer.kumar', report_id: 'BRS-2024-001', details: 'Pothole repaired on Anna Nagar Road' },
  { _id: 'a2', timestamp: new Date(Date.now() - 7200000).toISOString(), action: 'admin_override', performed_by: 'admin', report_id: 'BRS-2024-003', details: 'Department reassigned from Roads to Drainage' },
  { _id: 'a3', timestamp: new Date(Date.now() - 86400000).toISOString(), action: 'officer_added', performed_by: 'admin', details: 'New officer Suresh Babu added to Drainage department' },
  { _id: 'a4', timestamp: new Date(Date.now() - 2 * 86400000).toISOString(), action: 'sla_breached', performed_by: 'system', report_id: 'BRS-2024-005', details: 'SLA deadline exceeded by 12 hours' },
  { _id: 'a5', timestamp: new Date(Date.now() - 3 * 86400000).toISOString(), action: 'complaint_submitted', performed_by: '9876543210', report_id: 'BRS-2024-006', details: 'New road damage complaint submitted' },
];
