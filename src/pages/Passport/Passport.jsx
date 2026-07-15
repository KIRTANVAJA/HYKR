import React from 'react';
import { Link } from 'react-router-dom';
import { Award, ShieldCheck, Clock, Bookmark, Calendar, ArrowRight } from 'lucide-react';
import { DEFAULT_TRAILS } from '../../data/mockData';
import './Passport.css';

export default function Passport({ user, completedHikes, badges }) {
  
  // Calculate stamp status
  const getStampStatus = (trailId) => {
    return completedHikes.find(h => h.trailId === trailId);
  };

  // Build a chronological timeline of achievements
  const timelineItems = [];
  
  completedHikes.forEach(h => {
    timelineItems.push({
      id: `hike-${h.trailId}-${h.dateCompleted}`,
      type: 'hike',
      date: h.dateCompleted,
      title: `Conquered ${h.trailName}`,
      desc: `Logged ${h.distance.toFixed(1)} km with a vertical gain of +${h.elevationGain}m.`
    });
  });

  badges.forEach(b => {
    if (b.unlocked) {
      timelineItems.push({
        id: `badge-${b.id}`,
        type: 'badge',
        date: b.dateUnlocked || new Date().toLocaleDateString(),
        title: `Earned Badge: ${b.name}`,
        desc: b.desc,
        icon: b.icon
      });
    }
  });

  // Sort timeline by date descending
  timelineItems.sort((a, b) => new Date(b.date) - new Date(a.date));

  // Progress metrics
  const totalStamps = completedHikes.length;
  const targetStamps = DEFAULT_TRAILS.length;
  const progressPct = Math.round((totalStamps / targetStamps) * 100);

  return (
    <div className="container passport-layout animate-fade-in">
      
      {/* Left Column: ID Preview & Progress Tracker */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        
        {/* ID Card preview pointing to Digital ID Page */}
        <div className="id-card-element" style={{ height: '360px' }}>
          <div className="id-card-header">
            <div>
              <h3>HYKR DIGITAL ID</h3>
              <p>Verified Outdoorsman</p>
            </div>
            <div style={{ fontFamily: 'monospace', opacity: 0.8 }}>#HK-9382-B</div>
          </div>

          <div style={{ margin: '20px 0', textAlign: 'center' }}>
            <div className="id-card-name" style={{ fontSize: '1.4rem' }}>{user?.name}</div>
            <div style={{ color: 'var(--accent-gold)', fontSize: '0.85rem', fontWeight: '700', marginTop: '4px' }}>
              RANK: {user?.rank.toUpperCase()}
            </div>
          </div>

          <div className="id-card-grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <div className="id-card-field">
              <span className="id-card-lbl">Blood Group</span>
              <span className="id-card-val">{user?.bloodType}</span>
            </div>
            <div className="id-card-field">
              <span className="id-card-val">{user?.phone}</span>
              <span className="id-card-lbl">Emergency SOS</span>
            </div>
          </div>

          <div style={{ borderTop: '1px solid rgba(255,255,255,0.15)', paddingTop: '14px', display: 'flex', justifyContent: 'center' }}>
            <Link 
              to="/digital-id" 
              className="btn btn-secondary" 
              style={{ width: '100%', fontSize: '0.8rem', padding: '8px 0', border: '1px solid #fff', color: '#fff', backgroundColor: 'transparent', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
            >
              Open Digital ID Portal <ArrowRight size={12} />
            </Link>
          </div>
        </div>

        {/* Progress Tracker Widget */}
        <div className="hykr-card" style={{ padding: '20px' }}>
          <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.95rem', color: 'var(--primary-green)', marginBottom: '14px' }}>
            <ShieldCheck size={18} />
            Passport Progress Tracker
          </h4>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '6px' }}>
            <span>Stamps Conquered:</span>
            <strong>{totalStamps} / {targetStamps} ({progressPct}%)</strong>
          </div>
          
          <div style={{ height: '8px', backgroundColor: 'var(--border-color)', borderRadius: '4px', overflow: 'hidden', marginBottom: '14px' }}>
            <div style={{ width: `${progressPct}%`, height: '100%', backgroundColor: 'var(--primary-green)', borderRadius: '4px' }}></div>
          </div>

          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: '1.4' }}>
            Explore trails in the discover index, launch the GPS tracking recording feed, and reach checkpoints to fill your stamps log.
          </p>
        </div>

      </div>

      {/* Right Column: Stamp Book & Achievement Timeline */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
        
        {/* Stamp Book Card */}
        <div className="hykr-card">
          <h3 className="widget-title">
            <Award size={20} style={{ color: 'var(--primary-green)' }} />
            Trek Passport Stamps
          </h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '10px' }}>
            Collect official stamps by completing mountain ascents. Click stamps to view dates and mileage coordinates.
          </p>

          <div className="stamps-grid">
            {DEFAULT_TRAILS.map((trail) => {
              const record = getStampStatus(trail.id);
              const isUnlocked = !!record;
              
              let stampEmoji = "🏔️";
              if (trail.difficulty === "Easy") stampEmoji = "🌲";
              else if (trail.difficulty === "Moderate") stampEmoji = "⛰️";
              else if (trail.difficulty === "Expert") stampEmoji = "🧗";

              return (
                <div 
                  className={`stamp-item ${isUnlocked ? 'unlocked' : ''}`}
                  key={trail.id}
                  onClick={() => {
                    if (isUnlocked) {
                      alert(`🎖️ Trail Stamp Unlocked!

Trail: ${trail.name}
Completed on: ${record.dateCompleted}
Distance: ${record.distance.toFixed(1)} km`);
                    } else {
                      alert(`🔒 Stamp Locked

Run the GPS tracker recording for "${trail.name}" to unlock this stamp.`);
                    }
                  }}
                >
                  <span className="stamp-item-icon">{isUnlocked ? stampEmoji : "🔒"}</span>
                  <span className="stamp-item-title">{trail.name.split(" ")[0]}</span>
                  {isUnlocked && <span className="stamp-item-date">{record.dateCompleted}</span>}
                </div>
              );
            })}
          </div>
        </div>

        {/* Chronological Achievement Timeline */}
        <div className="hykr-card" style={{ padding: '24px' }}>
          <h3 className="widget-title">
            <Clock size={20} style={{ color: 'var(--accent-gold)' }} />
            Achievement Timeline
          </h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '20px' }}>
            A chronological timeline of your backcountry achievements, treks, and trophies.
          </p>

          {timelineItems.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '30px 0', color: 'var(--text-muted)' }}>
              <Bookmark size={32} style={{ opacity: 0.3, marginBottom: '8px' }} />
              <p>No achievements logged in this timeline yet.</p>
              <Link to="/trails" style={{ color: 'var(--primary-green)', fontWeight: '700', fontSize: '0.85rem' }}>
                Go Explore Trails &rarr;
              </Link>
            </div>
          ) : (
            <div className="timeline-trail">
              {timelineItems.map((item, idx) => (
                <div className="timeline-node" key={item.id || idx}>
                  <div className="timeline-node-marker">
                    {item.type === 'badge' ? (
                      <span className="timeline-badge-marker">{item.icon || '🏆'}</span>
                    ) : (
                      <span className="timeline-hike-marker"><Calendar size={12} /></span>
                    )}
                  </div>
                  <div className="timeline-node-content">
                    <div className="timeline-node-header">
                      <span className="timeline-node-title">{item.title}</span>
                      <span className="timeline-node-date">{item.date}</span>
                    </div>
                    <p className="timeline-node-desc">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
