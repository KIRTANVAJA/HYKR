import React, { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { 
  Mountain, Menu, X, ChevronDown, Search, Compass, Activity, 
  Award, BookOpen, Users, LayoutDashboard, TrendingUp, Settings, 
  LogOut, AlertTriangle, Shield, Sun, Map, ShoppingBag, Calendar,
  Bell, User
} from 'lucide-react';
import { useCMS } from '../../context/CMSContext';
import logoImg from '../../assets/logo.png';
import './Navbar.css';

export default function Navbar({ user, onLogout, cart = [] }) {
  const { homepageContent, announcements = [] } = useCMS();
  const navbar = homepageContent?.navbar || { menuVisibility: {}, links: [] };
  const menuVisibility = navbar.menuVisibility || {};
  const customLinks = navbar.links || [];

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const navigate = useNavigate();

  const cartCount = cart ? cart.reduce((sum, item) => sum + item.quantity, 0) : 0;

  useEffect(() => {
    const handleKeyDown = (e) => {
      // Check for Ctrl + Shift + A
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        navigate('/admin-login');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [navigate]);

  const toggleDrawer = () => setIsDrawerOpen(!isDrawerOpen);
  const closeDrawer = () => setIsDrawerOpen(false);

  const handleLogoutClick = () => {
    closeDrawer();
    onLogout();
    navigate('/');
  };

  const handleSearchTrigger = (e) => {
    e.preventDefault();
    setIsSearchOpen(true);
  };

  return (
    <nav className="navbar">
      <div className="container navbar-container">
        
        {/* Left Side: Brand Logo */}
        <Link to="/" className="navbar-brand" onClick={closeDrawer}>
          <img src={logoImg} alt="HYKR Logo" className="navbar-brand-logo" />
          <span>HYKR</span>
        </Link>

        {/* Center: Desktop Navigation Links (Exactly 4 primary links) */}
        <div className="navbar-menu">
          {(menuVisibility.explore !== false) && (
            <NavLink to="/trails" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Compass size={16} />
              <span>Explore</span>
            </NavLink>
          )}
          {(menuVisibility.track !== false) && (
            <NavLink to="/gps-tracking" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Activity size={16} />
              <span>Track</span>
            </NavLink>
          )}
          {(menuVisibility.community !== false) && (
            <NavLink to="/community" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Users size={16} />
              <span>Community</span>
            </NavLink>
          )}
          {(menuVisibility.shop !== false) && (
            <NavLink to="/shop" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <ShoppingBag size={16} />
              <span>Shop</span>
            </NavLink>
          )}
        </div>

        {/* Right Side: Desktop Search, Notifications, Cart & Profile */}
        <div className="navbar-actions">
          
          {/* Search trigger */}
          <button 
            onClick={handleSearchTrigger}
            className="navbar-search-btn"
            title="Search Site"
          >
            <Search size={18} />
          </button>

          {/* Notifications / Alerts Popover */}
          <div className="nav-item-wrapper">
            <button className="navbar-search-btn" title="Announcements & Alerts" style={{ position: 'relative' }}>
              <Bell size={18} />
              {announcements && announcements.filter(a => a.active).length > 0 && (
                <span className="bell-badge"></span>
              )}
            </button>
            <div className="nav-dropdown nav-notifications-dropdown">
              <div className="notifications-header">
                <span>Alerts & Announcements</span>
              </div>
              <div className="notifications-list">
                {announcements && announcements.filter(a => a.active).length > 0 ? (
                  announcements.filter(a => a.active).map(ann => (
                    <div key={ann.id} className="notification-item">
                      <div className="notification-meta">
                        <span className={`notification-tag ${ann.type === 'Safety Alert' ? 'safety' : 'system'}`}>
                          {ann.type}
                        </span>
                        <span className="notification-date">{ann.dateBroadcast}</span>
                      </div>
                      <h4 className="notification-title">{ann.title}</h4>
                      <p className="notification-desc">{ann.content}</p>
                    </div>
                  ))
                ) : (
                  <div className="notification-empty">No active safety or system alerts.</div>
                )}
              </div>
            </div>
          </div>

          {/* Shopping Cart button link with live counter badge */}
          <Link 
            to="/shop/cart" 
            className="navbar-search-btn" 
            style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            title="View Shopping Cart"
          >
            <ShoppingBag size={18} />
            {cartCount > 0 && (
              <span className="cart-badge">
                {cartCount}
              </span>
            )}
          </Link>

          {/* Profile Avatar trigger */}
          {user ? (
            <div className="nav-item-wrapper">
              <img 
                src={user.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"} 
                alt="Profile Avatar" 
                className="nav-profile-trigger"
              />
              
              {/* Account Dropdown list */}
              <div className="nav-dropdown nav-profile-dropdown">
                <Link to="/profile" className="dropdown-item" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '10px', marginBottom: '4px', borderRadius: 0 }}>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontWeight: '700', fontSize: '0.85rem' }}>{user.name}</span>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Level {user.level} {user.rank}</span>
                  </div>
                </Link>

                <Link to="/profile" className="dropdown-item">
                  <User size={14} style={{ color: 'var(--primary-green)' }} />
                  <span>My Profile</span>
                </Link>

                <Link to="/digital-id" className="dropdown-item">
                  <Shield size={14} style={{ color: '#1E88E5' }} />
                  <span>Digital ID Card</span>
                </Link>

                <Link to="/settings" className="dropdown-item">
                  <Settings size={14} style={{ color: 'var(--text-muted)' }} />
                  <span>Preferences</span>
                </Link>

                <button 
                  onClick={handleLogoutClick} 
                  className="dropdown-item" 
                  style={{ width: '100%', border: 'none', background: 'none', borderTop: '1px solid var(--border-color)', paddingTop: '10px', marginTop: '4px', color: 'var(--danger-red)', borderRadius: 0 }}
                >
                  <LogOut size={14} />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          ) : (
            <Link to="/login" className="btn btn-secondary" style={{ padding: '8px 18px', fontSize: '0.85rem', borderRadius: '20px' }}>
              Sign In
            </Link>
          )}

        </div>

        {/* Mobile: Hamburger Drawer trigger (hidden via CSS) */}
        <button 
          className="hamburger" 
          onClick={toggleDrawer} 
          aria-label="Toggle Menu Drawer"
        >
          <Menu size={24} />
        </button>

      </div>

      {/* Mobile Drawer Slide-Out & Backdrop overlay */}
      {isDrawerOpen && (
        <div className="drawer-backdrop" onClick={closeDrawer}></div>
      )}
      
      <div className={`mobile-drawer ${isDrawerOpen ? 'open' : ''}`}>
        <div className="drawer-header">
          <div className="drawer-title">HYKR Explore</div>
          <button className="drawer-close-btn" onClick={closeDrawer}>
            <X size={24} />
          </button>
        </div>

        <div className="drawer-links-container">
          <span className="drawer-section-label">General Navigation</span>
          {customLinks.map((link, idx) => {
            const key = link.path === '/trails' ? 'explore' :
                        link.path === '/gps-tracking' ? 'track' :
                        link.path === '/community' ? 'community' :
                        link.path === '/shop' ? 'shop' :
                        link.path === '/trek-buddy' ? 'trekBuddy' : null;
            if (key && menuVisibility[key] === false) return null;

            const IconComponent = 
              link.icon === 'Compass' ? Compass :
              link.icon === 'Activity' ? Activity :
              link.icon === 'Users' ? Users :
              link.icon === 'ShoppingBag' ? ShoppingBag :
              link.icon === 'Calendar' ? Calendar : Compass;

            return (
              <NavLink 
                key={idx} 
                to={link.path} 
                className={({ isActive }) => `drawer-link ${isActive ? 'active' : ''}`} 
                onClick={closeDrawer}
              >
                <IconComponent size={16} /> {link.label}
              </NavLink>
            );
          })}

          <div className="drawer-divider"></div>
          
          <span className="drawer-section-label">Hiker Dashboard</span>
          <NavLink to="/dashboard" className={({ isActive }) => `drawer-link ${isActive ? 'active' : ''}`} onClick={closeDrawer}>
            <LayoutDashboard size={16} /> Dashboard
          </NavLink>

          <NavLink to="/passport" className={({ isActive }) => `drawer-link ${isActive ? 'active' : ''}`} onClick={closeDrawer}>
            <Award size={16} /> Trek Passport
          </NavLink>

          <NavLink to="/journal" className={({ isActive }) => `drawer-link ${isActive ? 'active' : ''}`} onClick={closeDrawer}>
            <BookOpen size={16} /> Journal Log
          </NavLink>

          <NavLink to="/analytics" className={({ isActive }) => `drawer-link ${isActive ? 'active' : ''}`} onClick={closeDrawer}>
            <TrendingUp size={16} /> Analytics
          </NavLink>

          <NavLink to="/achievements" className={({ isActive }) => `drawer-link ${isActive ? 'active' : ''}`} onClick={closeDrawer}>
            <Award size={16} /> Achievements
          </NavLink>

          <NavLink to="/weather" className={({ isActive }) => `drawer-link ${isActive ? 'active' : ''}`} onClick={closeDrawer}>
            <Sun size={16} /> Weather forecast
          </NavLink>

          <div className="drawer-divider"></div>
          
          <span className="drawer-section-label">Safety & Security</span>
          <NavLink to="/sos" className={({ isActive }) => `drawer-link ${isActive ? 'active' : ''}`} style={{ color: 'var(--danger-red)' }} onClick={closeDrawer}>
            <AlertTriangle size={16} /> SOS Emergency
          </NavLink>

          <NavLink to="/settings" className={({ isActive }) => `drawer-link ${isActive ? 'active' : ''}`} onClick={closeDrawer}>
            <Settings size={16} /> Settings
          </NavLink>

          <div className="drawer-divider"></div>
          
          {/* User Section */}
          {user ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '10px' }}>
              <Link to="/profile" className="drawer-link" onClick={closeDrawer} style={{ padding: '4px' }}>
                <img 
                  src={user.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"} 
                  alt="Avatar" 
                  className="nav-user-avatar" 
                  style={{ width: '32px', height: '32px', borderRadius: '50%', marginRight: '8px' }}
                />
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontWeight: '700', fontSize: '0.85rem' }}>{user.name}</span>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Level {user.level}</span>
                </div>
              </Link>
              

              <Link to="/digital-id" className="drawer-link" onClick={closeDrawer}>
                <Shield size={16} /> My Digital ID
              </Link>

              <button 
                onClick={handleLogoutClick} 
                className="btn btn-secondary" 
                style={{ width: '100%', gap: '8px', fontSize: '0.85rem', padding: '8px 12px', marginTop: '5px' }}
              >
                <LogOut size={16} /> Logout
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '10px' }}>
              <Link to="/login" className="btn btn-secondary" onClick={closeDrawer}>Sign In</Link>
              <Link to="/register" className="btn btn-primary" onClick={closeDrawer}>Register Profile</Link>
            </div>
          )}
        </div>
      </div>

      {/* Dynamic Search Overlay Modal */}
      {isSearchOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(38, 50, 56, 0.4)', backdropFilter: 'blur(8px)', zIndex: 2000, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '100px 20px', animation: 'fadeInEffect 0.25s ease' }}>
          <div style={{ backgroundColor: 'var(--white)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '20px', width: '100%', maxWidth: '500px', boxShadow: '0 10px 40px rgba(0,0,0,0.15)', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--primary-green)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Quick Navigation Search</span>
              <button 
                onClick={() => setIsSearchOpen(false)} 
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <X size={20} />
              </button>
            </div>
            
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <Search size={18} style={{ position: 'absolute', left: '12px', color: 'var(--text-muted)' }} />
              <input 
                type="text" 
                className="form-control" 
                style={{ paddingLeft: '38px', height: '44px' }}
                placeholder="Search trails, journals, dashboard..."
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    setIsSearchOpen(false);
                    navigate(`/trails?q=${encodeURIComponent(e.target.value)}`);
                  }
                }}
              />
            </div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Press Enter to search and discover matching trails.</span>
          </div>
        </div>
      )}

      {/* Floating Mobile Bottom Navigation Bar */}
      <div className="mobile-bottom-nav">
        <NavLink to="/trails" className={({ isActive }) => `mobile-bottom-tab ${isActive ? 'active' : ''}`}>
          <Compass size={20} />
          <span>Explore</span>
        </NavLink>
        <NavLink to="/gps-tracking" className={({ isActive }) => `mobile-bottom-tab ${isActive ? 'active' : ''}`}>
          <Activity size={20} />
          <span>Track</span>
        </NavLink>
        <NavLink to="/community" className={({ isActive }) => `mobile-bottom-tab ${isActive ? 'active' : ''}`}>
          <Users size={20} />
          <span>Community</span>
        </NavLink>
        <NavLink to="/shop" className={({ isActive }) => `mobile-bottom-tab ${isActive ? 'active' : ''}`}>
          <ShoppingBag size={20} />
          <span>Shop</span>
        </NavLink>
        <NavLink to={user ? "/profile" : "/login"} className={({ isActive }) => `mobile-bottom-tab ${isActive ? 'active' : ''}`}>
          <User size={20} />
          <span>Profile</span>
        </NavLink>
      </div>

    </nav>
  );
}
