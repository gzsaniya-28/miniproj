import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import ToastContainer from './components/ToastContainer';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';

// Public pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import TrackComplaintPage from './pages/TrackComplaintPage';

// Citizen pages
import CitizenHome from './pages/citizen/CitizenHome';
import CitizenSubmit from './pages/citizen/CitizenSubmit';
import CitizenSubmitSuccess from './pages/citizen/CitizenSubmitSuccess';
import CitizenHeatmap from './pages/citizen/CitizenHeatmap';
import CitizenTracking from './pages/citizen/CitizenTracking';
import CitizenTrackingDetail from './pages/citizen/CitizenTrackingDetail';
import CitizenProfile from './pages/citizen/CitizenProfile';
import CitizenNotifications from './pages/citizen/CitizenNotifications';
import CitizenHelp from './pages/citizen/CitizenHelp';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminIssues from './pages/admin/AdminIssues';
import AdminLiveMap from './pages/admin/AdminLiveMap';
import AdminAnalytics from './pages/admin/AdminAnalytics';
import AdminPredictions from './pages/admin/AdminPredictions';
import AdminDepartments from './pages/admin/AdminDepartments';
import AdminOfficers from './pages/admin/AdminOfficers';
import AdminSystem from './pages/admin/AdminSystem';

// Department pages
import DeptDashboard from './pages/department/DeptDashboard';
import DeptIssues from './pages/department/DeptIssues';
import DeptLive from './pages/department/DeptLive';
import DeptAnalytics from './pages/department/DeptAnalytics';
import DeptPredictions from './pages/department/DeptPredictions';

const PAGE_TITLES = {
  '/citizen/home': 'Dashboard',
  '/citizen/submit': 'Report an Issue',
  '/citizen/submit/success': 'Submission Complete',
  '/citizen/heatmap': 'Issue Map',
  '/citizen/tracking': 'My Complaints',
  '/citizen/notifications': 'Notifications',
  '/citizen/profile': 'Profile & Settings',
  '/citizen/help': 'Help & Support',
  '/admin/dashboard': 'Overview',
  '/admin/issues': 'Complaint Management',
  '/admin/live-map': 'Live Map',
  '/admin/analytics': 'Analytics & Reports',
  '/admin/predictions': 'Hotspot Forecast',
  '/admin/departments': 'Department Management',
  '/admin/officers': 'Officer Management',
  '/admin/system': 'System Management',
  '/department/dashboard': 'Department Overview',
  '/department/issues': 'Complaint Queue',
  '/department/live': 'Map View',
  '/department/analytics': 'Performance Analytics',
  '/department/predictions': 'Hotspot Forecast',
};

/** Protected portal shell: Sidebar + TopBar + scrollable body */
function PortalShell({ children }) {
  const { sidebarCollapsed } = useApp();
  const location = useLocation();
  const title = PAGE_TITLES[location.pathname] || 'BharatCRS';

  return (
    <div className="portal-shell">
      <Sidebar />
      <div className={`portal-main ${sidebarCollapsed ? 'collapsed' : ''}`}>
        <TopBar title={title} />
        <main className="portal-body">
          {children}
        </main>
      </div>
    </div>
  );
}

function ProtectedRoute({ children, roles }) {
  const { role } = useApp();
  if (!role) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(role)) return <Navigate to="/login" replace />;
  return children;
}

function CitizenPortal({ El }) {
  return (
    <ProtectedRoute roles={['citizen']}>
      <PortalShell><El /></PortalShell>
    </ProtectedRoute>
  );
}

function AdminPortal({ El }) {
  return (
    <ProtectedRoute roles={['admin']}>
      <PortalShell><El /></PortalShell>
    </ProtectedRoute>
  );
}

function DeptPortal({ El }) {
  return (
    <ProtectedRoute roles={['department']}>
      <PortalShell><El /></PortalShell>
    </ProtectedRoute>
  );
}

function AppRoutes() {
  const { role } = useApp();

  const defaultPath = role === 'admin'
    ? '/admin/dashboard'
    : role === 'department'
      ? '/department/dashboard'
      : role === 'citizen'
        ? '/citizen/home'
        : null;

  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/track" element={<TrackComplaintPage />} />
      <Route path="/track/:id" element={<TrackComplaintPage />} />
      <Route
        path="/"
        element={defaultPath ? <Navigate to={defaultPath} replace /> : <LandingPage />}
      />

      {/* Citizen routes */}
      <Route path="/citizen/home" element={<CitizenPortal El={CitizenHome} />} />
      <Route path="/citizen/submit" element={<CitizenPortal El={CitizenSubmit} />} />
      <Route path="/citizen/submit/success" element={<CitizenPortal El={CitizenSubmitSuccess} />} />
      <Route path="/citizen/heatmap" element={<CitizenPortal El={CitizenHeatmap} />} />
      <Route path="/citizen/tracking" element={<CitizenPortal El={CitizenTracking} />} />
      <Route path="/citizen/tracking/:id" element={<CitizenPortal El={CitizenTrackingDetail} />} />
      <Route path="/citizen/notifications" element={<CitizenPortal El={CitizenNotifications} />} />
      <Route path="/citizen/profile" element={<CitizenPortal El={CitizenProfile} />} />
      <Route path="/citizen/help" element={<CitizenPortal El={CitizenHelp} />} />

      {/* Admin routes */}
      <Route path="/admin/dashboard" element={<AdminPortal El={AdminDashboard} />} />
      <Route path="/admin/issues" element={<AdminPortal El={AdminIssues} />} />
      <Route path="/admin/live-map" element={<AdminPortal El={AdminLiveMap} />} />
      <Route path="/admin/analytics" element={<AdminPortal El={AdminAnalytics} />} />
      <Route path="/admin/predictions" element={<AdminPortal El={AdminPredictions} />} />
      <Route path="/admin/departments" element={<AdminPortal El={AdminDepartments} />} />
      <Route path="/admin/officers" element={<AdminPortal El={AdminOfficers} />} />
      <Route path="/admin/system" element={<AdminPortal El={AdminSystem} />} />

      {/* Department routes */}
      <Route path="/department/dashboard" element={<DeptPortal El={DeptDashboard} />} />
      <Route path="/department/issues" element={<DeptPortal El={DeptIssues} />} />
      <Route path="/department/live" element={<DeptPortal El={DeptLive} />} />
      <Route path="/department/analytics" element={<DeptPortal El={DeptAnalytics} />} />
      <Route path="/department/predictions" element={<DeptPortal El={DeptPredictions} />} />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <AppRoutes />
        <ToastContainer />
      </AppProvider>
    </BrowserRouter>
  );
}
