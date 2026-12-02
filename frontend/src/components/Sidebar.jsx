import { useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  PlusCircle,
  ListChecks,
  Map,
  Bell,
  User,
  HelpCircle,
  FileText,
  BarChart3,
  Building2,
  Users,
  Settings,
  TrendingUp,
  LogOut,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const NAV_CONFIG = {
  citizen: [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/citizen/home' },
    { label: 'Report an Issue', icon: PlusCircle, path: '/citizen/submit' },
    { label: 'My Complaints', icon: ListChecks, path: '/citizen/tracking' },
    { label: 'Issue Map', icon: Map, path: '/citizen/heatmap' },
    { label: 'Notifications', icon: Bell, path: '/citizen/notifications' },
    { label: 'Profile & Settings', icon: User, path: '/citizen/profile' },
    { label: 'Help & Support', icon: HelpCircle, path: '/citizen/help' },
  ],
  department: [
    { label: 'Overview', icon: LayoutDashboard, path: '/department/dashboard' },
    { label: 'Complaints', icon: FileText, path: '/department/issues' },
    { label: 'Map View', icon: Map, path: '/department/live' },
    { label: 'Analytics', icon: BarChart3, path: '/department/analytics' },
  ],
  admin: [
    { label: 'Overview', icon: LayoutDashboard, path: '/admin/dashboard' },
    { label: 'Complaints', icon: FileText, path: '/admin/issues' },
    { label: 'Departments', icon: Building2, path: '/admin/departments' },
    { label: 'Officers', icon: Users, path: '/admin/officers' },
    { label: 'Live Map', icon: Map, path: '/admin/live-map' },
    { label: 'Analytics & Reports', icon: BarChart3, path: '/admin/analytics' },
    { label: 'Hotspot Forecast', icon: TrendingUp, path: '/admin/predictions' },
    { label: 'System Management', icon: Settings, path: '/admin/system' },
  ],
};

const ROLE_LABELS = {
  citizen: 'Citizen Portal',
  department: 'Officer Workspace',
  admin: 'Admin Console',
};

export default function Sidebar() {
  const {
    role,
    user,
    sidebarCollapsed,
    setSidebarCollapsed,
    mobileSidebarOpen,
    setMobileSidebarOpen,
    logout,
  } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const items = NAV_CONFIG[role] || [];
  const collapsed = sidebarCollapsed;

  const handleNav = (path) => {
    navigate(path);
    setMobileSidebarOpen(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      {mobileSidebarOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(18, 30, 24, 0.45)',
            zIndex: 99,
          }}
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      <aside className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileSidebarOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-logo" onClick={() => handleNav(items[0]?.path || '/')}>
          <img src="/logo.svg" alt="BharatCRS" className="sidebar-logo-icon" />
          {!collapsed && (
            <div style={{ minWidth: 0 }}>
              <div className="sidebar-logo-text">BharatCRS</div>
              <div className="sidebar-logo-sub">{ROLE_LABELS[role] || 'Civic Platform'}</div>
            </div>
          )}
        </div>

        <nav className="sidebar-nav">
          {!collapsed && <div className="nav-section-label">Navigation</div>}
          {items.map(({ label, icon: Icon, path }) => {
            const isActive = location.pathname === path || location.pathname.startsWith(path + '/');
            return (
              <button
                key={path}
                type="button"
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => handleNav(path)}
                title={collapsed ? label : undefined}
              >
                <Icon className="nav-icon" size={18} />
                {!collapsed && <span>{label}</span>}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          {!collapsed && user && (
            <div className="user-info">
              <div className="user-avatar">{user.initials || 'BC'}</div>
              <div style={{ minWidth: 0 }}>
                <div className="user-name">{user.fullName || user.name}</div>
                <div className="user-role">
                  {role === 'department' ? user.department || 'All Departments' : ROLE_LABELS[role]}
                </div>
              </div>
            </div>
          )}

          <button
            type="button"
            className="nav-item"
            onClick={() => setSidebarCollapsed(!collapsed)}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight size={18} className="nav-icon" /> : <ChevronLeft size={18} className="nav-icon" />}
            {!collapsed && <span>Collapse</span>}
          </button>

          <button type="button" className="nav-item" onClick={handleLogout} title="Sign Out" style={{ color: 'var(--color-danger)' }}>
            <LogOut size={18} className="nav-icon" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
