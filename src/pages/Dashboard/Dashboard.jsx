import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Activity, Award, TrendingUp, Plus, Calendar, AlertTriangle, Users } from 'lucide-react';
import StatCard from '../../components/StatCard/StatCard';
import { useCMS } from '../../context/CMSContext';
import './Dashboard.css';

export default function Dashboard({ 
  user, 
  completedHikes, 
  badges, 
  bookings, 
  settings,
  tripRooms = [],
  joinRequests = [],
  adventurers = [],
  onAcceptRequest,
  onDeclineRequest
}) {
  const { announcements } = useCMS();
  const activeAnnouncements = announcements?.filter(a => a.active) || [];

  const isImperial = settings?.distanceUnit === 'mi';
  const isFeet = settings?.elevationUnit === 'ft';

  // Aggregate stats
  const totalTreks = completedHikes.length;
  const rawDistance = completedHikes.reduce((acc, h) => acc + h.distance, 0);
  const rawElevation = completedHikes.reduce((acc, h) => acc + h.elevationGain, 0);

  const totalDistance = isImperial ? rawDistance * 0.621371 : rawDistance;
  const totalElevation = isFeet ? rawElevation * 3.28084 : rawElevation;

  const distanceUnit = isImperial ? 'mi' : 'km';
  const elevationUnit = isFeet ? 'ft' : 'm';
  
  // XP Calculations
  const xpPct = Math.min(100, Math.round((user.currentXp / user.nextXp) * 100));

  // Determine unlocked badges count
  const unlockedBadgesCount = badges.filter(b => b.unlocked).length;

  return (
    <div className="container dashboard-container animate-fade-in">
      
      {/* Dashboard Welcome Header */}
      <div className="dashboard-header">
        <div className="dashboard-welcome">
          <h1>Welcome Back, {user.name}</h1>
          <p>Verified Rank: <strong style={{ color: 'var(--primary-green)' }}>{user.rank}</strong></p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <Link to="/trails" className="btn btn-primary" style={{ gap: '8px' }}>
            <Plus size={16} /> New Hike
          </Link>
          <Link to="/sos" className="btn btn-danger" style={{ gap: '8px' }}>
            <AlertTriangle size={16} /> SOS Help
          </Link>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="dashboard-metrics-grid">
        <StatCard 
          Icon={Compass} 
          value={totalTreks} 
          label="Total Treks" 
          color="var(--primary-green)" 
          bgColor="var(--light-green)" 
        />
        <StatCard 
          Icon={Activity} 
          value={`${totalDistance.toFixed(1)} ${distanceUnit}`} 
          label="Total Distance" 
          color="#1E88E5" 
          bgColor="#E3F2FD" 
        />
        <StatCard 
          Icon={TrendingUp} 
          value={`${totalElevation.toLocaleString(undefined, { maximumFractionDigits: 0 })} ${elevationUnit}`} 
          label="Vertical Ascent" 
          color="var(--warning-orange)" 
          bgColor="#FFF3E0" 
        />
        <StatCard 
          Icon={Award} 
          value={`${unlockedBadgesCount}/${badges.length}`} 
          label="Badges Unlocked" 
          color="var(--accent-gold)" 
          bgColor="var(--accent-gold-glow)" 
        />
      </div>

      {/* Content Layout */}
      <div className="dashboard-content-layout">
        
        {/* Left Column: Recent Activity & Badges */}
        <div className="dashboard-col">
          
          {/* XP Level Progression widget */}
          <div className="hykr-card">
            <h3 className="widget-title">
              <Award size={20} style={{ color: 'var(--accent-gold)' }} />
              Level {user.level} Progression
            </h3>
            
            <div className="dashboard-xp-wrapper">
              <div className="dashboard-xp-labels">
                <span>XP Score: <strong>{user.currentXp}</strong> / {user.nextXp}</span>
                <span>{xpPct}% to next rank</span>
              </div>
              <div className="dashboard-xp-bar-outer">
                <div className="dashboard-xp-bar-inner" style={{ width: `${xpPct}%` }}></div>
              </div>
            </div>
          </div>

          {/* Recent Activity Card */}
          <div className="hykr-card">
            <h3 className="widget-title">
              <Activity size={20} style={{ color: 'var(--primary-green)' }} />
              Recent Trail Logbook
            </h3>

            {completedHikes.length === 0 ? (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '30px 0' }}>
                <p>No logged trails detected yet.</p>
                <Link to="/trails" style={{ color: 'var(--primary-green)', fontWeight: '600', display: 'block', marginTop: '10px' }}>
                  Explore Trails Now &rarr;
                </Link>
              </div>
            ) : (
              <div className="activity-list">
                {completedHikes.slice().reverse().map((hike, idx) => (
                  <div className="activity-item" key={idx}>
                    <div className="activity-details">
                      <span className="activity-name">{hike.trailName}</span>
                      <span className="activity-meta">
                        📏 {(hike.distance * (isImperial ? 0.621371 : 1)).toFixed(1)} {distanceUnit} | ⛰️ +{(hike.elevationGain * (isFeet ? 3.28084 : 1)).toFixed(0)}{elevationUnit} | ⏱️ {Math.floor(hike.duration / 60)} mins
                      </span>
                    </div>
                    <span className="activity-xp">+{Math.floor(350 + hike.elevationGain * 0.2)} XP</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Badges Vault Card */}
          <div className="hykr-card">
            <h3 className="widget-title">
              <Award size={20} style={{ color: 'var(--accent-gold)' }} />
              Unlocked Explorer Badges
            </h3>
            
            <div className="dashboard-badges-grid">
              {badges.map((badge) => {
                const isUnlocked = badge.unlocked;
                return (
                  <div 
                    className={`dashboard-badge-card ${isUnlocked ? 'unlocked' : ''}`} 
                    key={badge.id}
                    title={`${badge.name}: ${badge.desc}`}
                  >
                    <span className="dashboard-badge-icon" style={{ filter: isUnlocked ? 'none' : 'grayscale(1)', opacity: isUnlocked ? 1 : 0.25 }}>
                      {badge.icon}
                    </span>
                    <span className="dashboard-badge-name" style={{ color: isUnlocked ? 'var(--accent-gold)' : 'var(--text-muted)' }}>
                      {badge.name}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

        {/* Right Column: Upcoming Bookings & Profile shortcut */}
        <div className="dashboard-col">
          
          {/* Upcoming Expeditions Card */}
          <div className="hykr-card">
            <h3 className="widget-title">
              <Calendar size={20} style={{ color: '#1E88E5' }} />
              Active Expedition Bookings
            </h3>

            {bookings.length === 0 ? (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '24px 0' }}>
                <p>No upcoming guide bookings scheduled.</p>
                <Link to="/community" style={{ color: 'var(--primary-green)', fontWeight: '600', display: 'block', marginTop: '10px' }}>
                  Secure a GuideSherpa &rarr;
                </Link>
              </div>
            ) : (
              <div className="booking-list">
                {bookings.map((booking) => (
                  <div className="booking-card" key={booking.id}>
                    <div className="booking-header">
                      <span className="booking-guide">Guide: {booking.guideName}</span>
                      <span className="badge badge-easy" style={{ fontSize: '0.7rem' }}>CONFIRMED</span>
                    </div>
                    <div className="booking-details">
                      <p>📍 Destination: <strong>{booking.trailName}</strong></p>
                      <p>📅 Departure: {booking.departureDate}</p>
                      <p>⏱️ Duration: {booking.durationDays} Days</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Park Advisories & Alerts Card */}
          <div className="hykr-card" style={{ borderColor: 'rgba(230, 81, 0, 0.2)' }}>
            <h3 className="widget-title" style={{ color: 'var(--warning-orange)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertTriangle size={20} />
              Park Advisories & Alerts
            </h3>
            
            {activeAnnouncements.length === 0 ? (
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', textAlign: 'center', padding: '16px 0', margin: 0 }}>
                All clear! No active park alerts or trail advisories.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '10px' }}>
                {activeAnnouncements.map((ann) => (
                  <div key={ann.id} style={{
                    backgroundColor: ann.type === 'Safety Alert' ? 'rgba(211, 47, 47, 0.03)' : 'rgba(30, 136, 229, 0.03)',
                    borderLeft: `3px solid ${ann.type === 'Safety Alert' ? 'var(--danger-red)' : '#1E88E5'}`,
                    padding: '8px 10px',
                    borderRadius: '0 8px 8px 0',
                    fontSize: '0.8rem'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                      <strong style={{ color: ann.type === 'Safety Alert' ? 'var(--danger-red)' : '#1E88E5', fontSize: '0.72rem', textTransform: 'uppercase' }}>{ann.type}</strong>
                      <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>{ann.dateBroadcast}</span>
                    </div>
                    <strong style={{ display: 'block', fontSize: '0.82rem', marginBottom: '2px', color: 'var(--text-dark)' }}>{ann.title}</strong>
                    <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--text-muted)', lineHeight: '1.4' }}>{ann.content}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Safety check card */}
          <div className="hykr-card" style={{ borderColor: 'rgba(211, 47, 47, 0.2)', backgroundColor: 'rgba(211, 47, 47, 0.02)' }}>
            <h3 className="widget-title" style={{ color: 'var(--danger-red)' }}>
              <AlertTriangle size={20} />
              Emergency Safety Card
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '14px', lineHeight: '1.5' }}>
              Your emergency contacts and health blood profile are loaded inside your Digital Hykr ID QR code, scannable by rescue agents offline.
            </p>
            <Link to="/passport" className="btn btn-danger" style={{ width: '100%', fontSize: '0.85rem', padding: '10px' }}>
              View QR Medical ID
            </Link>
          </div>

        </div>

      </div>

      {/* Trek Buddy Console Integration Row */}
      <div className="hykr-card" style={{ marginTop: '24px', padding: '20px' }}>
        <h2 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-display)', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px' }}>
          <Users size={22} style={{ color: 'var(--primary-green)' }} /> Trek Buddy Social Planner
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
          
          {/* Segment 1: Upcoming trips Alex belongs to */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <h4 style={{ fontSize: '0.88rem', borderBottom: '1px dashed var(--border-color)', paddingBottom: '6px' }}>Upcoming Group Trips</h4>
            
            {tripRooms.filter(r => r.members.includes('adv-alex') && r.ownerId !== 'adv-alex').length === 0 ? (
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontStyle: 'italic', display: 'block', padding: '10px 0' }}>
                Not joined in any group expeditions yet.
              </span>
            ) : (
              tripRooms
                .filter(r => r.members.includes('adv-alex') && r.ownerId !== 'adv-alex')
                .map((room, idx) => (
                  <div key={idx} style={{ backgroundColor: 'var(--bg-light)', border: '1px solid var(--border-color)', padding: '10px', borderRadius: '8px', fontSize: '0.78rem' }}>
                    <strong style={{ display: 'block' }}>{room.trekName}</strong>
                    <span style={{ color: 'var(--text-muted)' }}>📅 Starts: {room.date} | Lead: {room.ownerName}</span>
                    <Link to="/trek-buddy" style={{ display: 'block', color: 'var(--primary-green)', fontWeight: '700', marginTop: '6px', textAlign: 'right' }}>Open Room &rarr;</Link>
                  </div>
                ))
            )}
          </div>

          {/* Segment 2: Join Requests received by Alex Thorne */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <h4 style={{ fontSize: '0.88rem', borderBottom: '1px dashed var(--border-color)', paddingBottom: '6px' }}>Join Requests Received</h4>
            
            {joinRequests.filter(req => req.ownerId === 'adv-alex' && req.status === 'pending').length === 0 ? (
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontStyle: 'italic', display: 'block', padding: '10px 0' }}>
                No pending request flags.
              </span>
            ) : (
              joinRequests
                .filter(req => req.ownerId === 'adv-alex' && req.status === 'pending')
                .map((req, idx) => (
                  <div key={idx} style={{ backgroundColor: 'var(--bg-light)', border: '1px solid var(--border-color)', padding: '10px', borderRadius: '8px', fontSize: '0.78rem', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div>
                      <strong>Hiker: {req.requesterName}</strong>
                      <span style={{ display: 'block', color: 'var(--text-muted)', fontSize: '0.7rem' }}>Exp: {req.requesterExperience} | Fit: {req.requesterFitness}</span>
                      <span style={{ display: 'block', color: 'var(--text-muted)', fontSize: '0.7rem' }}>Wants to join: {req.trekName}</span>
                    </div>

                    <div style={{ display: 'flex', gap: '6px', marginTop: '4px' }}>
                      <button 
                        className="btn btn-primary" 
                        style={{ padding: '3px 8px', fontSize: '0.68rem', flexGrow: 1 }}
                        onClick={() => onAcceptRequest(req.id)}
                      >
                        Accept
                      </button>
                      
                      <button 
                        className="btn btn-secondary" 
                        style={{ padding: '3px 8px', fontSize: '0.68rem', color: 'var(--danger-red)', borderColor: 'var(--danger-red)', flexGrow: 1 }}
                        onClick={() => onDeclineRequest(req.id)}
                      >
                        Decline
                      </button>
                    </div>
                  </div>
                ))
            )}
          </div>

          {/* Segment 3: Suggested buddies */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <h4 style={{ fontSize: '0.88rem', borderBottom: '1px dashed var(--border-color)', paddingBottom: '6px' }}>Suggested Trek Buddies</h4>
            
            {adventurers
              .filter(a => a.id !== 'adv-alex')
              .slice(0, 2)
              .map((hiker, idx) => {
                const matchPct = hiker.name === 'Sarah Jenkins' ? 95 : 88;
                const matchReason = hiker.name === 'Sarah Jenkins' ? "Matches Intermediate preference" : "Matches Elite fitness scale";
                return (
                  <div key={idx} style={{ backgroundColor: 'var(--bg-light)', border: '1px solid var(--border-color)', padding: '10px', borderRadius: '8px', fontSize: '0.78rem', display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <img src={hiker.avatar} alt={hiker.name} style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }} />
                    <div style={{ minWidth: 0, flexGrow: 1 }}>
                      <strong style={{ display: 'block', textOverflow: 'ellipsis', whiteSpace: 'nowrap', overflow: 'hidden' }}>{hiker.name} ({matchPct}% Match)</strong>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.7rem', display: 'block', textOverflow: 'ellipsis', whiteSpace: 'nowrap', overflow: 'hidden' }}>{matchReason}</span>
                    </div>
                    <Link to="/trek-buddy" style={{ fontSize: '0.7rem', color: 'var(--primary-green)', fontWeight: '700' }}>View</Link>
                  </div>
                );
              })
            }
          </div>

        </div>
      </div>

    </div>
  );
}
