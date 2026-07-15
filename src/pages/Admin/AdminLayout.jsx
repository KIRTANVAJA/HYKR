import React, { useState } from 'react';
import { Link, NavLink, Outlet, Navigate, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, Users, Map, MessageSquare, Calendar,
  AlertTriangle, BarChart2, Bell, Menu, LogOut,
  Settings, ShieldAlert, ShoppingBag, FileText
} from 'lucide-react';
import logoImg from '../../assets/logo.png';
import './Admin.css';

export default function AdminLayout() {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [showBellDropdown, setShowBellDropdown] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const navigate = useNavigate();

  // 1. Session Redirect Guard
  const adminProfileStr = localStorage.getItem('admin_profile');
  if (!adminProfileStr) {
    return <Navigate to="/admin-login" replace />;
  }

  const adminProfile = JSON.parse(adminProfileStr);

  // Pull active SOS beacons to show warning indicator in header
  const rawSos = localStorage.getItem('global_sos_requests');
  const sosRequests = rawSos ? JSON.parse(rawSos) : [];
  const activeSosCount = sosRequests.filter(s => s.status === 'active').length;

  const handleAdminLogout = () => {
    localStorage.removeItem('admin_profile');
    navigate('/admin-login');
  };

  const sidebarLinks = [
    { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
    { to: "/admin/users", label: "Users", icon: Users },
    { to: "/admin/products", label: "Products", icon: ShoppingBag },
    { to: "/admin/trails", label: "Trails", icon: Map },
    { to: "/admin/community", label: "Community", icon: MessageSquare },
    { to: "/admin/events", label: "Events", icon: Calendar },
    { to: "/admin/sos", label: "SOS Center", icon: AlertTriangle, badge: activeSosCount > 0 ? activeSosCount : null },
    { to: "/admin/analytics", label: "Analytics", icon: BarChart2 },
    { to: "/admin/cms", label: "Website CMS", icon: FileText },
    { to: "/admin/settings", label: "Settings", icon: Settings }
  ];

  return (
    <div className="admin-layout-container">
      
      {/* 1. Left Collapsible Sidebar */}
      <aside className={`admin-sidebar ${isSidebarCollapsed ? 'collapsed' : ''}`}>
        
        {/* Brand */}
        <div className="admin-sidebar-brand">
          <img src={logoImg} alt="HYKR Logo" style={{ width: '30px', height: '30px', objectFit: 'contain' }} />
          {!isSidebarCollapsed && <span style={{ marginLeft: '8px' }}>HYKR Console</span>}
        </div>

        {/* Menu Links */}
        <div className="admin-sidebar-menu">
          {sidebarLinks.map((link) => {
            const IconComponent = link.icon;
            return (
              <NavLink 
                key={link.to} 
                to={link.to} 
                end={link.end}
                className={({ isActive }) => `admin-menu-link ${isActive ? 'active' : ''}`}
                title={link.label}
              >
                <IconComponent size={18} style={{ flexShrink: 0 }} />
                {!isSidebarCollapsed && (
                  <span style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                    {link.label}
                    {link.badge && (
                      <span className="badge badge-expert" style={{ fontSize: '0.65rem', padding: '2px 6px', borderRadius: '10px' }}>
                        {link.badge}
                      </span>
                    )}
                  </span>
                )}
              </NavLink>
            );
          })}
        </div>

        {/* Footer Logout */}
        <div className="admin-sidebar-footer">
          <button 
            onClick={handleAdminLogout}
            className="btn btn-secondary"
            style={{ 
              width: '100%', 
              backgroundColor: 'rgba(255, 255, 255, 0.05)', 
              border: 'none', 
              color: 'rgba(255,255,255,0.7)',
              padding: '10px 0',
              display: 'flex',
              gap: '8px',
              justifyContent: 'center'
            }}
          >
            <LogOut size={16} />
            {!isSidebarCollapsed && <span>Sign Out</span>}
          </button>
        </div>

      </aside>

      {/* 2. Right Side Content Panel */}
      <main className="admin-main-viewport">
        
        {/* Top Header */}
        <header className="admin-header-toolbar">
          
          <div className="admin-header-left">
            <button 
              onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
              className="admin-sidebar-toggle-btn"
              title="Toggle Sidebar"
            >
              <Menu size={20} />
            </button>
            <h2 className="admin-header-title">HYKR Hiker Control Center</h2>
          </div>

          <div className="admin-header-right">
            
            {/* SOS Active Red Indicator */}
            {activeSosCount > 0 && (
              <Link 
                to="/admin/sos" 
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '6px', 
                  backgroundColor: '#FFEBEE', 
                  color: 'var(--danger-red)', 
                  padding: '4px 10px', 
                  borderRadius: '20px', 
                  fontSize: '0.75rem', 
                  fontWeight: '700' 
                }}
                className="pulse-sos-active"
              >
                <ShieldAlert size={14} />
                <span>{activeSosCount} Active SOS Alert(s)</span>
              </Link>
            )}

            {/* Notification Bell */}
            <div style={{ position: 'relative' }}>
              <button 
                className="admin-bell-btn" 
                onClick={() => setShowBellDropdown(!showBellDropdown)}
                title="Notifications"
              >
                <Bell size={20} />
                {activeSosCount > 0 && <span className="admin-bell-badge"></span>}
              </button>
              
              {showBellDropdown && (
                <div style={{ position: 'absolute', top: '100%', right: 0, width: '260px', backgroundColor: 'var(--white)', border: '1px solid var(--border-color)', borderRadius: '12px', boxShadow: '0 8px 25px rgba(0,0,0,0.1)', padding: '10px', zIndex: 1020, display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.8rem', marginTop: '8px' }}>
                  <div style={{ fontWeight: '700', borderBottom: '1px solid var(--border-color)', paddingBottom: '6px' }}>System Logs Notifications</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '180px', overflowY: 'auto' }}>
                    {activeSosCount > 0 ? (
                      <Link to="/admin/sos" onClick={() => setShowBellDropdown(false)} style={{ display: 'flex', gap: '8px', color: 'var(--danger-red)', padding: '6px', backgroundColor: '#FFEBEE', borderRadius: '6px' }}>
                        <AlertTriangle size={14} style={{ flexShrink: 0 }} />
                        <span>Critical GPS SOS request triggered. View Center.</span>
                      </Link>
                    ) : (
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', padding: '10px 0', textAlign: 'center' }}>No urgent alerts. System stable.</span>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Avatar Dropdown */}
            <div style={{ position: 'relative' }}>
              <div 
                className="admin-profile-badge" 
                onClick={() => setShowProfileDropdown(!showProfileDropdown)}
              >
                <img src={adminProfile.avatar} alt="Admin Avatar" />
                <span>{adminProfile.name}</span>
              </div>

              {showProfileDropdown && (
                <div style={{ position: 'absolute', top: '100%', right: 0, width: '160px', backgroundColor: 'var(--white)', border: '1px solid var(--border-color)', borderRadius: '10px', boxShadow: '0 8px 25px rgba(0,0,0,0.1)', padding: '8px', zIndex: 1020, display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.8rem', marginTop: '8px' }}>
                  <div style={{ fontWeight: '700', padding: '4px var(--space-xs)', color: 'var(--text-muted)', fontSize: '0.7rem', borderBottom: '1px solid var(--border-color)', marginBottom: '4px' }}>ROLE: {adminProfile.role.toUpperCase()}</div>
                  <Link to="/" onClick={() => setShowProfileDropdown(false)} style={{ padding: '6px var(--space-xs)', display: 'block', borderRadius: '6px' }} onMouseEnter={(e) => e.target.style.backgroundColor = 'var(--bg-light)'} onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}>Go to Homepage</Link>
                  <button onClick={handleAdminLogout} style={{ width: '100%', border: 'none', background: 'none', textAlign: 'left', padding: '6px var(--space-xs)', color: 'var(--danger-red)', borderRadius: '6px', cursor: 'pointer' }} onMouseEnter={(e) => e.target.style.backgroundColor = 'var(--bg-light)'} onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}>Sign Out</button>
                </div>
              )}
            </div>

          </div>

        </header>

        {/* Body Viewport */}
        <div className="admin-page-body">
          <Outlet />
        </div>

      </main>

    </div>
  );
}
