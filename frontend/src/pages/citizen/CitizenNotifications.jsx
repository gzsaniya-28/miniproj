import { useState, useEffect } from 'react';
import { Bell, CheckCheck, Info, AlertTriangle, CheckCircle2, XCircle, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { adminService } from '../../services/adminService';
import { timeAgo } from '../../utils/helpers';
import { EmptyState, SkeletonCard } from '../../components/SharedComponents';

const TYPE_META = {
  info:    { icon: Info,          bg: 'var(--color-info-light)',    color: 'var(--color-info)',    label: 'Info' },
  success: { icon: CheckCircle2,  bg: 'var(--color-success-light)', color: 'var(--color-success)', label: 'Update' },
  warning: { icon: AlertTriangle, bg: 'var(--color-warning-light)', color: 'var(--color-warning)', label: 'Alert' },
  danger:  { icon: XCircle,       bg: 'var(--color-danger-light)',  color: 'var(--color-danger)',  label: 'Urgent' },
};

export default function CitizenNotifications() {
  const { user } = useApp();
  const [notifs, setNotifs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    adminService.listNotifications?.('citizen', user?.name)
      .then(data => setNotifs(data || []))
      .catch(() => setNotifs(DEMO_NOTIFS))
      .finally(() => setLoading(false));
  }, [user?.name]);

  const markAllRead = () =>
    setNotifs(prev => prev.map(n => ({ ...n, read: true })));

  const markRead = (id) =>
    setNotifs(prev => prev.map(n => n._id === id || n.id === id ? { ...n, read: true } : n));

  const dismiss = (id) =>
    setNotifs(prev => prev.filter(n => n._id !== id && n.id !== id));

  const filtered = filter === 'unread'
    ? notifs.filter(n => !n.read)
    : notifs;

  const unreadCount = notifs.filter(n => !n.read).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ fontSize: 22, fontWeight: 700 }}>Notifications</h2>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 13.5, marginTop: 2 }}>
            {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}` : 'All caught up!'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <select
            className="form-select"
            style={{ width: 'auto' }}
            value={filter}
            onChange={e => setFilter(e.target.value)}
          >
            <option value="all">All</option>
            <option value="unread">Unread only</option>
          </select>
          {unreadCount > 0 && (
            <button className="btn btn-secondary btn-sm" onClick={markAllRead} style={{ gap: 6 }}>
              <CheckCheck size={14} /> Mark all read
            </button>
          )}
        </div>
      </div>

      {/* Notification list */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 20 }}>
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            title="No notifications"
            desc={filter === 'unread' ? 'No unread notifications.' : "You're all caught up! Notifications about your complaints will appear here."}
          />
        ) : (
          filtered.map((n, i) => {
            const nid = n._id || n.id;
            const meta = TYPE_META[n.type] || TYPE_META.info;
            const Icon = meta.icon;
            return (
              <div
                key={nid}
                onClick={() => markRead(nid)}
                style={{
                  display: 'flex',
                  gap: 14,
                  padding: '16px 20px',
                  borderBottom: i < filtered.length - 1 ? '1px solid var(--color-border)' : 'none',
                  background: !n.read ? 'var(--color-primary-soft)' : 'var(--color-bg)',
                  cursor: !n.read ? 'pointer' : 'default',
                  transition: 'background 0.15s',
                  alignItems: 'flex-start',
                }}
                onMouseEnter={e => { if (!n.read) e.currentTarget.style.background = 'var(--color-primary-light)'; }}
                onMouseLeave={e => { if (!n.read) e.currentTarget.style.background = 'var(--color-primary-soft)'; }}
              >
                {/* Icon */}
                <div style={{
                  width: 38, height: 38, borderRadius: '50%',
                  background: meta.bg, color: meta.color,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}>
                  <Icon size={18} />
                </div>

                {/* Content */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                    <span style={{
                      fontSize: 10.5, fontWeight: 700, letterSpacing: '0.06em',
                      color: meta.color, textTransform: 'uppercase',
                      background: meta.bg, padding: '1px 7px', borderRadius: 99,
                    }}>
                      {meta.label}
                    </span>
                    {!n.read && (
                      <span style={{
                        width: 7, height: 7, borderRadius: '50%',
                        background: 'var(--color-primary)', flexShrink: 0,
                      }} />
                    )}
                  </div>
                  <div style={{ fontSize: 14, fontWeight: n.read ? 500 : 700, color: 'var(--color-text)', marginBottom: 3 }}>
                    {n.title}
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
                    {n.message}
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--color-text-muted)', marginTop: 6 }}>
                    {timeAgo(n.created_at)}
                  </div>
                </div>

                {/* Dismiss */}
                <button
                  onClick={e => { e.stopPropagation(); dismiss(nid); }}
                  style={{
                    background: 'none', border: 'none', cursor: 'pointer',
                    color: 'var(--color-text-muted)', padding: 4, borderRadius: 6,
                    flexShrink: 0,
                  }}
                  title="Dismiss"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* Footer note */}
      <p style={{ fontSize: 12.5, color: 'var(--color-text-muted)', textAlign: 'center' }}>
        Notifications are sent when your complaint status changes or when the municipality has an update for your area.
      </p>
    </div>
  );
}

// Demo data fallback
const DEMO_NOTIFS = [
  {
    id: 'n1', type: 'success', read: false, title: 'Complaint Assigned',
    message: 'Your complaint BRS-2024-001 has been assigned to the Roads Department.',
    created_at: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: 'n2', type: 'info', read: false, title: 'Status Update',
    message: 'Your complaint BRS-2024-002 is now In Progress. Expected resolution: 3 days.',
    created_at: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'n3', type: 'success', read: true, title: 'Complaint Resolved',
    message: 'Your water supply complaint has been resolved. Please verify and provide feedback.',
    created_at: new Date(Date.now() - 2 * 86400000).toISOString(),
  },
  {
    id: 'n4', type: 'warning', read: true, title: 'SLA Reminder',
    message: 'Your complaint BRS-2024-003 is approaching its resolution deadline.',
    created_at: new Date(Date.now() - 4 * 86400000).toISOString(),
  },
];
