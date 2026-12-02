import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  Menu,
  X,
  Check,
  LogOut,
  User,
  ChevronDown,
  Wifi,
  WifiOff,
  ExternalLink,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { adminService } from '../services/adminService';
import { DEPARTMENTS, timeAgo } from '../utils/helpers';

export default function TopBar({ title }) {
  const {
    role,
    user,
    setUser,
    logout,
    isOffline,
    mobileSidebarOpen,
    setMobileSidebarOpen,
  } = useApp();
  const navigate = useNavigate();

  const [notifOpen, setNotifOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [notifs, setNotifs] = useState([]);
  const notifRef = useRef(null);
  const userRef = useRef(null);

  useEffect(() => {
    adminService
      .listNotifications(role, user?.name)
      .then((list) => setNotifs(Array.isArray(list) ? list : []))
      .catch(() => {});
  }, [role, user?.name]);

  useEffect(() => {
    const handler = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (userRef.current && !userRef.current.contains(e.target)) setUserOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const unread = notifs.filter((n) => !n.read).length;

  const markRead = async (id) => {
    setNotifs((prev) => prev.map((n) => (n._id === id || n.id === id ? { ...n, read: true } : n)));
    try {
      await adminService.markNotificationRead(id);
    } catch {
      // ignore
    }
  };

  const markAllRead = async () => {
    const unreadIds = notifs.filter((n) => !n.read).map((n) => n._id || n.id);
    setNotifs((prev) => prev.map((n) => ({ ...n, read: true })));
    await Promise.allSettled(unreadIds.map((id) => adminService.markNotificationRead(id)));
  };

  const dotColor = {
    info: '#0F766E',
    danger: '#B91C1C',
    success: '#176B45',
    warning: '#B45309',
  };

  return (
    <header className="top-bar">
      <div className="top-bar-left">
        <button
          type="button"
          className="icon-btn"
          aria-label="Toggle Menu"
          onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
          style={{ display: 'inline-flex' }}
        >
          {mobileSidebarOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
        <h1 className="page-title">{title}</h1>
      </div>

      <div className="top-bar-right">
        {role === 'department' && (
          <select
            aria-label="Active Department"
            className="form-select"
            value={user?.department || ''}
            onChange={(e) => setUser((prev) => ({ ...prev, department: e.target.value }))}
            style={{ width: 'auto', minWidth: 185, padding: '6px 10px', fontSize: 13 }}
          >
            <option value="">All Departments</option>
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        )}

        <div
          title={isOffline ? 'Backend API unreachable — check FastAPI server' : 'Connected to BharatCRS FastAPI backend'}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '5px 10px',
            borderRadius: 999,
            fontSize: 12,
            fontWeight: 600,
            background: isOffline ? '#FEE2E2' : '#E9F3EE',
            color: isOffline ? '#991B1B' : '#176B45',
            border: `1px solid ${isOffline ? '#FECACA' : '#CBE4D6'}`,
          }}
        >
          {isOffline ? <WifiOff size={13} /> : <Wifi size={13} />}
          <span>{isOffline ? 'API Offline' : 'API Connected'}</span>
        </div>

        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => navigate('/track')}
          style={{ gap: 6 }}
        >
          <ExternalLink size={14} />
          <span style={{ display: 'inline' }}>Public Tracker</span>
        </button>

        {/* Notifications Popover */}
        <div ref={notifRef} style={{ position: 'relative' }}>
          <button
            type="button"
            className="icon-btn"
            aria-label="Notifications"
            onClick={() => {
              setNotifOpen((o) => !o);
              setUserOpen(false);
            }}
          >
            <Bell size={18} />
            {unread > 0 && (
              <span
                style={{
                  position: 'absolute',
                  top: -4,
                  right: -4,
                  minWidth: 17,
                  height: 17,
                  padding: '0 4px',
                  borderRadius: 999,
                  background: '#B91C1C',
                  color: '#FFFFFF',
                  fontSize: 10,
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '2px solid #FFFFFF',
                }}
              >
                {unread}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="notif-panel">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 16px',
                  borderBottom: '1px solid var(--color-border)',
                }}
              >
                <span style={{ fontWeight: 700, fontSize: 14 }}>Notifications</span>
                {unread > 0 && (
                  <button
                    type="button"
                    onClick={markAllRead}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--color-primary)',
                      fontSize: 12,
                      fontWeight: 600,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4,
                    }}
                  >
                    <Check size={12} /> Mark all read
                  </button>
                )}
              </div>
              <div style={{ maxHeight: 320, overflowY: 'auto' }}>
                {notifs.length === 0 ? (
                  <div style={{ padding: 24, textAlign: 'center', fontSize: 13, color: 'var(--color-text-muted)' }}>
                    No notifications yet.
                  </div>
                ) : (
                  notifs.slice(0, 8).map((n) => {
                    const nid = n._id || n.id;
                    return (
                      <div
                        key={nid}
                        className={`notif-item ${!n.read ? 'unread' : ''}`}
                        onClick={() => markRead(nid)}
                        style={{ cursor: 'pointer' }}
                      >
                        <div
                          style={{
                            width: 8,
                            height: 8,
                            borderRadius: '50%',
                            background: n.read ? 'transparent' : dotColor[n.type] || '#176B45',
                            flexShrink: 0,
                            marginTop: 6,
                          }}
                        />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: 13, fontWeight: n.read ? 500 : 700 }}>{n.title}</div>
                          <div style={{ fontSize: 12.5, color: 'var(--color-text-secondary)', marginTop: 2 }}>{n.message}</div>
                          <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 4 }}>{timeAgo(n.created_at)}</div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
              {role === 'citizen' && (
                <div style={{ padding: '10px 16px', borderTop: '1px solid var(--color-border)', textAlign: 'center' }}>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm btn-full"
                    onClick={() => {
                      setNotifOpen(false);
                      navigate('/citizen/notifications');
                    }}
                  >
                    View all notifications
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* User Menu */}
        <div ref={userRef} style={{ position: 'relative' }}>
          <button
            type="button"
            onClick={() => {
              setUserOpen((o) => !o);
              setNotifOpen(false);
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '4px 10px 4px 5px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--color-border)',
              background: '#FFFFFF',
            }}
          >
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: 6,
                background: 'var(--color-primary)',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 11,
                fontWeight: 700,
              }}
            >
              {user?.initials || 'U'}
            </div>
            <span style={{ fontSize: 13, fontWeight: 600, maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user?.name || 'User'}
            </span>
            <ChevronDown size={14} color="var(--color-text-muted)" />
          </button>

          {userOpen && (
            <div className="notif-panel" style={{ width: 220 }}>
              <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--color-border)' }}>
                <div style={{ fontSize: 13.5, fontWeight: 700 }}>{user?.fullName || user?.name}</div>
                <div style={{ fontSize: 12, color: 'var(--color-text-muted)', textTransform: 'capitalize' }}>
                  {role === 'department' ? user?.department || 'Municipal Officer' : role}
                </div>
              </div>
              {role === 'citizen' && (
                <button
                  type="button"
                  className="nav-item"
                  style={{ borderRadius: 0, padding: '10px 16px' }}
                  onClick={() => {
                    setUserOpen(false);
                    navigate('/citizen/profile');
                  }}
                >
                  <User size={15} /> Profile & Settings
                </button>
              )}
              <button
                type="button"
                className="nav-item"
                style={{ borderRadius: 0, padding: '10px 16px', color: 'var(--color-danger)' }}
                onClick={() => {
                  logout();
                  navigate('/login');
                }}
              >
                <LogOut size={15} /> Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
