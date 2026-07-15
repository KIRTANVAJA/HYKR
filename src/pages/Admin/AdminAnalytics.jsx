import React, { useState, useEffect } from 'react';
import { BarChart2, TrendingUp, ShieldAlert, Award, Clock, Users, Navigation, Map } from 'lucide-react';
import './Admin.css';

export default function AdminAnalytics() {
  const [stats, setStats] = useState({
    userCount: 0,
    trailCount: 0,
    trekCount: 0,
    sosCount: 0,
    difficultyBreakdown: { Easy: 0, Moderate: 0, Challenging: 0, Expert: 0 },
    averageDistance: 0.0,
    averageXp: 0,
    safetyCheckinRatio: 99.8,
    activeBeacons: 0
  });

  useEffect(() => {
    // Retrieve users
    const users = JSON.parse(localStorage.getItem('global_users') || '[]');
    // Retrieve trails
    const trails = JSON.parse(localStorage.getItem('global_trails') || '[]');
    // Retrieve treks
    const treks = JSON.parse(localStorage.getItem('completed_hikes') || '[]');
    // Retrieve SOS requests
    const sos = JSON.parse(localStorage.getItem('global_sos_requests') || '[]');

    // Calculate difficulty breakdown
    const diffs = { Easy: 0, Moderate: 0, Challenging: 0, Expert: 0 };
    trails.forEach(t => {
      if (diffs[t.difficulty] !== undefined) {
        diffs[t.difficulty] += 1;
      } else {
        diffs['Moderate'] += 1; // fallback
      }
    });

    // Calculate average hike distance
    const totalDist = treks.reduce((sum, t) => sum + (parseFloat(t.distance) || 0.0), 0.0);
    const avgDist = treks.length > 0 ? (totalDist / treks.length).toFixed(1) : 0.0;

    // Calculate average hiker levels
    const totalXp = users.reduce((sum, u) => sum + (u.level || 1), 0);
    const avgLevel = users.length > 0 ? (totalXp / users.length).toFixed(1) : 1;

    setStats({
      userCount: users.length,
      trailCount: trails.length,
      trekCount: treks.length,
      sosCount: sos.length,
      difficultyBreakdown: diffs,
      averageDistance: avgDist,
      averageLevel: avgLevel,
      safetyCheckinRatio: treks.length > 0 ? (100 - (sos.length / treks.length) * 100).toFixed(2) : 99.8,
      activeBeacons: sos.filter(s => s.status === 'active').length
    });
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Title */}
      <div>
        <h1 style={{ fontSize: '1.6rem', fontFamily: 'var(--font-display)', color: 'var(--text-dark)' }}>Platform Analytics & Metrics</h1>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Analyze hiker level distributions, safety beacons, trail difficulty ratios, and platform growth.</p>
      </div>

      {/* Main Grid widgets */}
      <div className="admin-metrics-grid">
        
        <div className="admin-metric-card">
          <div className="admin-metric-info">
            <span>Avg Trek Distance</span>
            <h3>{stats.averageDistance} km</h3>
          </div>
          <div className="admin-metric-icon-box" style={{ backgroundColor: 'rgba(30, 136, 229, 0.1)', color: '#1E88E5' }}>
            <Navigation size={20} />
          </div>
        </div>

        <div className="admin-metric-card">
          <div className="admin-metric-info">
            <span>Avg Hiker Level</span>
            <h3>Lvl {stats.averageLevel}</h3>
          </div>
          <div className="admin-metric-icon-box" style={{ backgroundColor: 'rgba(212, 175, 55, 0.1)', color: 'var(--accent-gold)' }}>
            <Award size={20} />
          </div>
        </div>

        <div className="admin-metric-card">
          <div className="admin-metric-info">
            <span>Safety Checkin Ratio</span>
            <h3>{stats.safetyCheckinRatio}%</h3>
          </div>
          <div className="admin-metric-icon-box" style={{ backgroundColor: 'rgba(76, 175, 80, 0.1)', color: 'var(--secondary-green)' }}>
            <TrendingUp size={20} />
          </div>
        </div>

        <div className="admin-metric-card">
          <div className="admin-metric-info">
            <span>Active SOS alerts</span>
            <h3 style={{ color: stats.activeBeacons > 0 ? 'var(--danger-red)' : 'inherit' }}>{stats.activeBeacons}</h3>
          </div>
          <div className="admin-metric-icon-box" style={{ backgroundColor: 'rgba(211, 47, 47, 0.1)', color: 'var(--danger-red)' }}>
            <ShieldAlert size={20} />
          </div>
        </div>

      </div>

      {/* Double Column Graphs */}
      <div className="admin-double-layout">
        
        {/* Left Column: Trail Difficulty Distribution & Level Caps */}
        <div className="admin-card-table-wrapper" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ fontSize: '1.05rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Map size={16} />
            <span>Global Trail Difficulty Distribution</span>
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {Object.entries(stats.difficultyBreakdown).map(([difficulty, count]) => {
              const maxVal = Math.max(...Object.values(stats.difficultyBreakdown), 1);
              const percentage = ((count / maxVal) * 100).toFixed(0);
              return (
                <div key={difficulty} style={{ fontSize: '0.85rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', fontWeight: '600' }}>
                    <span>{difficulty} Trails</span>
                    <span>{count} curated ({percentage}%)</span>
                  </div>
                  <div style={{ height: '8px', backgroundColor: 'var(--bg-light)', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{
                      height: '100%',
                      width: `${percentage}%`,
                      borderRadius: '4px',
                      backgroundColor: 
                        difficulty === 'Easy' ? 'var(--secondary-green)' : 
                        difficulty === 'Moderate' ? '#1E88E5' : 
                        difficulty === 'Challenging' ? 'var(--warning-orange)' : 'var(--danger-red)'
                    }}></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Platform Incident Rates & Telemetry summary */}
        <div className="admin-card-table-wrapper" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ fontSize: '1.05rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <BarChart2 size={16} />
            <span>Platform Resource Telemetry</span>
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.85rem' }}>
            <div style={{ padding: '10px', backgroundColor: 'var(--bg-light)', borderRadius: '8px', display: 'flex', justifyContent: 'space-between' }}>
              <div>
                <strong>Total User Registrations</strong>
                <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-muted)' }}>Registered hiking enthusiasts</span>
              </div>
              <span style={{ fontSize: '1.25rem', fontWeight: '800' }}>{stats.userCount}</span>
            </div>

            <div style={{ padding: '10px', backgroundColor: 'var(--bg-light)', borderRadius: '8px', display: 'flex', justifyContent: 'space-between' }}>
              <div>
                <strong>Total Completed Treks Logged</strong>
                <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-muted)' }}>Successful geotagged activities</span>
              </div>
              <span style={{ fontSize: '1.25rem', fontWeight: '800' }}>{stats.trekCount}</span>
            </div>

            <div style={{ padding: '10px', backgroundColor: 'var(--bg-light)', borderRadius: '8px', display: 'flex', justifyContent: 'space-between' }}>
              <div>
                <strong>Total Curated System Trails</strong>
                <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-muted)' }}>Active trail courses available</span>
              </div>
              <span style={{ fontSize: '1.25rem', fontWeight: '800' }}>{stats.trailCount}</span>
            </div>

            <div style={{ padding: '10px', backgroundColor: 'var(--bg-light)', borderRadius: '8px', display: 'flex', justifyContent: 'space-between' }}>
              <div>
                <strong>Emergency Beacons Raised</strong>
                <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-muted)' }}>Active and resolved safety incidents</span>
              </div>
              <span style={{ fontSize: '1.25rem', fontWeight: '800' }}>{stats.sosCount}</span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
