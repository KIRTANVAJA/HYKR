import React from 'react';
import { Award, Compass, Activity, TrendingUp, CheckCircle, ShieldAlert } from 'lucide-react';
import './Achievements.css';

export default function Achievements({ user, completedHikes, badges }) {
  // Aggregate stats
  const totalTreks = completedHikes.length;
  const totalDistance = completedHikes.reduce((acc, h) => acc + h.distance, 0);
  const totalElevation = completedHikes.reduce((acc, h) => acc + h.elevationGain, 0);
  const unlockedBadges = badges.filter(b => b.unlocked);

  const xpPct = Math.min(100, Math.round((user.currentXp / user.nextXp) * 100));

  // Dynamic milestone checks based on stats or level
  const milestones = [
    { id: 'm1', name: 'Alpine Scout', requirement: 'Reach Level 2', completed: user.level >= 2, target: 'Level 2' },
    { id: 'm2', name: 'Mountain Scout', requirement: 'Reach Level 4', completed: user.level >= 4, target: 'Level 4' },
    { id: 'm3', name: 'Expedition Leader', requirement: 'Reach Level 7', completed: user.level >= 7, target: 'Level 7' },
    { id: 'm4', name: 'Elite Alpinist', requirement: 'Reach Level 10', completed: user.level >= 10, target: 'Level 10' },
    { id: 'm5', name: 'High Trailblazer', requirement: 'Conquer over 30 km of distance', completed: totalDistance >= 30, target: '30 km', current: `${totalDistance.toFixed(1)} km` },
    { id: 'm6', name: 'Peak Bagger', requirement: 'Conquer over 1500m of vertical ascent', completed: totalElevation >= 1500, target: '1500 m', current: `${totalElevation} m` },
  ];

  return (
    <div className="container achievements-page animate-fade-in">
      
      {/* Page Header */}
      <div className="achievements-header">
        <h1>Trophies & Milestones Vault</h1>
        <p>Survey your climbing ranks, level progression points, and outdoor achievement seals.</p>
      </div>

      {/* Rank Progression Overview */}
      <div className="hykr-card rank-progress-card">
        <div className="rank-details">
          <div className="rank-badge-large">
            <span>{user.level}</span>
          </div>
          <div>
            <h2>Rank: {user.rank}</h2>
            <p style={{ color: 'var(--text-muted)' }}>Level {user.level} Mountaineer &bull; Next tier: {user.level >= 10 ? 'Summit Champion' : 'Higher Alpine Ranks'}</p>
          </div>
          <div className="total-xp-score">
            <span>Cumulative XP</span>
            <strong>{user.currentXp + (user.level > 1 ? (user.level - 1) * 1000 : 0)} XP</strong>
          </div>
        </div>

        <div className="xp-bar-container">
          <div className="xp-labels">
            <span>XP score: <strong>{user.currentXp}</strong> / {user.nextXp}</span>
            <span>{xpPct}% completed</span>
          </div>
          <div className="xp-track">
            <div className="xp-fill" style={{ width: `${xpPct}%` }}></div>
          </div>
        </div>
      </div>

      {/* Stat progress bars grid */}
      <div className="achievements-grid-layout">
        
        {/* Left Column: Stat Progress Tracks */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
          
          <div className="hykr-card">
            <h3 className="widget-title">
              <Compass size={20} style={{ color: 'var(--primary-green)' }} />
              Expedition Metrics Goals
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '20px' }}>
              Scale your statistics toward locking in elite backcountry status tiers.
            </p>

            <div className="stat-tracker-list">
              {/* Stat 1: Treks Completed */}
              <div className="stat-track-item">
                <div className="stat-track-info">
                  <span>Trek Stamps Collected</span>
                  <strong>{totalTreks} / 10 stamps</strong>
                </div>
                <div className="stat-track-progress-bar">
                  <div className="stat-track-progress-fill" style={{ width: `${Math.min(100, (totalTreks / 10) * 100)}%`, backgroundColor: 'var(--primary-green)' }}></div>
                </div>
              </div>

              {/* Stat 2: Distance Conquered */}
              <div className="stat-track-item">
                <div className="stat-track-info">
                  <span>Distance Conquered</span>
                  <strong>{totalDistance.toFixed(1)} / 50.0 km</strong>
                </div>
                <div className="stat-track-progress-bar">
                  <div className="stat-track-progress-fill" style={{ width: `${Math.min(100, (totalDistance / 50) * 100)}%`, backgroundColor: '#1E88E5' }}></div>
                </div>
              </div>

              {/* Stat 3: Vertical Ascent */}
              <div className="stat-track-item">
                <div className="stat-track-info">
                  <span>Cumulative Vertical Ascent</span>
                  <strong>{totalElevation} / 3000 m</strong>
                </div>
                <div className="stat-track-progress-bar">
                  <div className="stat-track-progress-fill" style={{ width: `${Math.min(100, (totalElevation / 3000) * 100)}%`, backgroundColor: 'var(--warning-orange)' }}></div>
                </div>
              </div>
            </div>
          </div>

          {/* Timeline Milestones */}
          <div className="hykr-card">
            <h3 className="widget-title">
              <CheckCircle size={20} style={{ color: 'var(--accent-gold)' }} />
              Adventure Milestones
            </h3>
            
            <div className="milestones-list">
              {milestones.map((m) => (
                <div className={`milestone-row ${m.completed ? 'completed' : ''}`} key={m.id}>
                  <div className="milestone-status-box">
                    {m.completed ? (
                      <CheckCircle size={16} style={{ color: 'var(--white)' }} />
                    ) : (
                      <span className="milestone-dot"></span>
                    )}
                  </div>
                  <div className="milestone-details">
                    <span className="milestone-name">{m.name}</span>
                    <span className="milestone-req">{m.requirement}</span>
                  </div>
                  <span className="milestone-badge">
                    {m.completed ? 'COMPLETED' : 'LOCKED'}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Column: Badges Vault */}
        <div className="hykr-card">
          <h3 className="widget-title">
            <Award size={20} style={{ color: 'var(--accent-gold)' }} />
            Unlocked Badges Vault ({unlockedBadges.length}/{badges.length})
          </h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '20px' }}>
            Earn badges through tracking real hikes, booking wilderness Sherpas, and designing maps.
          </p>

          <div className="achievements-badges-directory">
            {badges.map((badge) => {
              const isUnlocked = badge.unlocked;
              return (
                <div className={`badge-detail-card ${isUnlocked ? 'unlocked' : ''}`} key={badge.id}>
                  <div className="badge-detail-icon">
                    {badge.icon}
                  </div>
                  <div style={{ flexGrow: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="badge-detail-name">{badge.name}</span>
                      <span className="badge-detail-xp">+{badge.xpValue} XP</span>
                    </div>
                    <p className="badge-detail-desc">{badge.desc}</p>
                    {isUnlocked ? (
                      <span className="badge-unlocked-tag">Unlocked on {badge.dateUnlocked}</span>
                    ) : (
                      <span className="badge-locked-tag">Locked</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

    </div>
  );
}
