import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, Map, BookOpen, MessageSquare, AlertTriangle, Calendar, 
  TrendingUp, Activity, ShieldAlert, Award, ShoppingBag, Receipt, ShieldAlert as GroupIcon
} from 'lucide-react';
import { useCMS } from '../../context/CMSContext';
import './Admin.css';

export default function AdminDashboard() {
  const { 
    users, trails, products, events, orders, posts, buddyTripRooms, journals, sosRequests 
  } = useCMS();

  // Calculate Metrics based on current real-time CMS context state (ignoring soft deleted items)
  const totalUsers = users.length;
  const totalProducts = products.filter(p => !p.isDeleted).length;
  const totalTrails = trails.filter(t => !t.isDeleted).length;
  const totalEvents = events.filter(e => !e.isDeleted).length;
  const totalOrders = orders.length;
  const totalPosts = posts.filter(p => !p.isDeleted).length;
  const totalBuddyGroups = buddyTripRooms.length;
  const totalJournals = journals.filter(j => !j.isDeleted).length;

  const recentUsers = users.slice(-4).reverse();
  const popularTrails = trails.filter(t => !t.isDeleted).slice(0, 3);
  const sosAlerts = sosRequests.filter(s => s.status === 'active').slice(0, 3);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Page Title */}
      <div>
        <h1 style={{ fontSize: '1.6rem', fontFamily: 'var(--font-display)', color: 'var(--text-dark)' }}>Admin Console Overview</h1>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Real-time telemetry and management controls for the HYKR ecosystem.</p>
      </div>

      {/* Metrics Widgets Grid - Showing exactly the 8 required CMS Counters */}
      <div className="admin-metrics-grid">
        {/* 1. Total Users */}
        <div className="admin-metric-card">
          <div className="admin-metric-info">
            <span>Total Hikers</span>
            <h3>{totalUsers}</h3>
          </div>
          <div className="admin-metric-icon-box" style={{ backgroundColor: 'rgba(76, 175, 80, 0.1)', color: 'var(--secondary-green)' }}>
            <Users size={20} />
          </div>
        </div>

        {/* 2. Total Products */}
        <div className="admin-metric-card">
          <div className="admin-metric-info">
            <span>Total Products</span>
            <h3>{totalProducts}</h3>
          </div>
          <div className="admin-metric-icon-box" style={{ backgroundColor: 'rgba(27, 94, 32, 0.1)', color: 'var(--primary-green)' }}>
            <ShoppingBag size={20} />
          </div>
        </div>

        {/* 3. Total Trails */}
        <div className="admin-metric-card">
          <div className="admin-metric-info">
            <span>Global Trails</span>
            <h3>{totalTrails}</h3>
          </div>
          <div className="admin-metric-icon-box" style={{ backgroundColor: 'rgba(30, 136, 229, 0.1)', color: '#1E88E5' }}>
            <Map size={20} />
          </div>
        </div>

        {/* 4. Total Events */}
        <div className="admin-metric-card">
          <div className="admin-metric-info">
            <span>Trek Events</span>
            <h3>{totalEvents}</h3>
          </div>
          <div className="admin-metric-icon-box" style={{ backgroundColor: 'rgba(239, 108, 0, 0.1)', color: 'var(--warning-orange)' }}>
            <Calendar size={20} />
          </div>
        </div>

        {/* 5. Total Orders */}
        <div className="admin-metric-card">
          <div className="admin-metric-info">
            <span>Shop Orders</span>
            <h3>{totalOrders}</h3>
          </div>
          <div className="admin-metric-icon-box" style={{ backgroundColor: 'rgba(212, 175, 55, 0.1)', color: 'var(--accent-gold)' }}>
            <Receipt size={20} />
          </div>
        </div>

        {/* 6. Total Posts */}
        <div className="admin-metric-card">
          <div className="admin-metric-info">
            <span>Forum Posts</span>
            <h3>{totalPosts}</h3>
          </div>
          <div className="admin-metric-icon-box" style={{ backgroundColor: 'rgba(38, 50, 56, 0.1)', color: 'var(--text-dark)' }}>
            <MessageSquare size={20} />
          </div>
        </div>

        {/* 7. Total Trek Buddy Groups */}
        <div className="admin-metric-card">
          <div className="admin-metric-info">
            <span>Buddy Groups</span>
            <h3>{totalBuddyGroups}</h3>
          </div>
          <div className="admin-metric-icon-box" style={{ backgroundColor: 'rgba(30, 136, 229, 0.1)', color: '#1E88E5' }}>
            <GroupIcon size={20} />
          </div>
        </div>

        {/* 8. Total Journals */}
        <div className="admin-metric-card">
          <div className="admin-metric-info">
            <span>Trek Journals</span>
            <h3>{totalJournals}</h3>
          </div>
          <div className="admin-metric-icon-box" style={{ backgroundColor: 'rgba(76, 175, 80, 0.1)', color: 'var(--secondary-green)' }}>
            <BookOpen size={20} />
          </div>
        </div>
      </div>

      {/* Double Layout Grid - Recent Registrations, SOS status, Popular trails */}
      <div className="admin-double-layout">
        
        {/* Left Side: Recent Registrations & Active SOS */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Active SOS Panel */}
          {sosAlerts.length > 0 && (
            <div className="admin-card-table-wrapper" style={{ borderLeft: '5px solid var(--danger-red)', backgroundColor: '#FFF8F8' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--danger-red)', marginBottom: '12px' }}>
                <ShieldAlert size={20} className="pulse-sos-active" />
                <h3 style={{ fontSize: '1.05rem', margin: 0 }}>CRITICAL: Active SOS Rescue Request Beacons</h3>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {sosAlerts.map(alert => (
                  <div key={alert.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(211,47,47,0.1)', paddingBottom: '8px', fontSize: '0.82rem' }}>
                    <div>
                      <strong>Hiker: {alert.userName}</strong>
                      <span style={{ color: 'var(--text-muted)', marginLeft: '10px' }}>📍 Coordinates: {alert.coords[0].toFixed(4)}, {alert.coords[1].toFixed(4)}</span>
                    </div>
                    <Link to="/admin/sos" className="btn btn-danger" style={{ padding: '4px 10px', fontSize: '0.75rem' }}>Open SOS timeline</Link>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recent registrations table */}
          <div className="admin-card-table-wrapper">
            <h3 style={{ fontSize: '1.05rem', marginBottom: '12px', fontFamily: 'var(--font-display)' }}>Latest Hiker Registrations</h3>
            <div className="admin-responsive-table">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Hiker Name</th>
                    <th>Email Address</th>
                    <th>Rank / Level</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentUsers.map(u => (
                    <tr key={u.id}>
                      <td style={{ fontWeight: '700' }}>{u.name}</td>
                      <td>{u.email}</td>
                      <td>Level {u.level} {u.rank}</td>
                      <td>
                        <span className={`admin-status-badge ${u.status === 'active' ? 'badge-active' : 'badge-suspended'}`}>
                          {u.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Side: Popular Trails & System Logs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Popular Trails */}
          <div className="admin-card-table-wrapper">
            <h3 style={{ fontSize: '1.05rem', marginBottom: '12px', fontFamily: 'var(--font-display)' }}>Most Traveled Trails</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {popularTrails.map(t => (
                <div key={t.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', paddingBottom: '8px', borderBottom: '1px solid var(--border-color)' }}>
                  <img src={t.imageUrl} alt={t.name} style={{ width: '48px', height: '48px', borderRadius: '8px', objectFit: 'cover' }} />
                  <div style={{ flexGrow: 1, minWidth: 0 }}>
                    <strong style={{ fontSize: '0.85rem', display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t.name}</strong>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{t.distance} km | {t.difficulty}</span>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--primary-green)' }}>★ {t.rating}</div>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{t.reviews} reviews</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* System statistics card */}
          <div className="admin-card-table-wrapper" style={{ backgroundColor: 'var(--text-dark)', color: 'var(--white)' }}>
            <h3 style={{ fontSize: '1.05rem', marginBottom: '12px', color: 'var(--white)', fontFamily: 'var(--font-display)' }}>System Statistics</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.82rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '6px' }}>
                <span style={{ color: 'rgba(255,255,255,0.7)' }}>Platform Health:</span>
                <strong style={{ color: 'var(--secondary-green)' }}>100% ONLINE</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '6px' }}>
                <span style={{ color: 'rgba(255,255,255,0.7)' }}>Average Trek Duration:</span>
                <strong>4.2 hours</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '6px' }}>
                <span style={{ color: 'rgba(255,255,255,0.7)' }}>Safety Check-in Ratio:</span>
                <strong style={{ color: 'var(--accent-gold)' }}>99.7% OK</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'rgba(255,255,255,0.7)' }}>Local Storage Usage:</span>
                <strong>16.8 KB / 5 MB</strong>
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
