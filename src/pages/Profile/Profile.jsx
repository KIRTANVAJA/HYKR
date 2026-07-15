import React, { useState } from 'react';
import { User, ShieldAlert, Mail, Phone, Compass, TrendingUp, Award, Activity, Heart, Shield, Edit3, Settings } from 'lucide-react';
import './Profile.css';

export default function Profile({ 
  user, 
  onUpdateProfile, 
  completedHikes = [], 
  trails = [], 
  badges = [],
  settings
}) {
  const customTrails = trails.filter(t => t.id && t.id.toString().includes('custom'));
  const [activeSubTab, setActiveSubTab] = useState('summary'); // 'summary' | 'routes' | 'edit'
  
  // Edit Form state
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || 'alex.thorne@expedition.com');
  const [phone, setPhone] = useState(user?.phone || '');
  const [bloodType, setBloodType] = useState(user?.bloodType || 'O-Positive');
  const [medicalNotes, setMedicalNotes] = useState(user?.medicalNotes || '');
  const [avatar, setAvatar] = useState(user?.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80");

  // Load Preferences
  const isImperial = settings?.distanceUnit === 'mi';
  const isFeet = settings?.elevationUnit === 'ft';

  const getDistanceVal = (km) => isImperial ? km * 0.621371 : km;
  const getDistanceUnit = () => isImperial ? 'mi' : 'km';
  const getElevationVal = (m) => isFeet ? m * 3.28084 : m;
  const getElevationUnit = () => isFeet ? 'ft' : 'm';

  // Stats calculation
  const totalTreks = completedHikes.length;
  const totalDistance = completedHikes.reduce((acc, h) => acc + h.distance, 0);
  const totalElevation = completedHikes.reduce((acc, h) => acc + h.elevationGain, 0);

  // Filter unlocked badges for Passport summary
  const unlockedBadges = badges.filter(b => b.unlocked);

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setAvatar(event.target.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e) => {
    e.preventDefault();
    onUpdateProfile({
      ...user,
      name,
      email,
      phone,
      bloodType,
      medicalNotes,
      avatar
    });
    alert("🌲 Hiker Profile updated successfully!");
    setActiveSubTab('summary');
  };

  // Generate a unique 8-character HYKR ID based on name and level
  const hykrIdCode = `HKR-${(user?.name || "ALX").substring(0, 3).toUpperCase()}-${user?.level || 1}09`;

  return (
    <div className="container profile-page-layout animate-fade-in">
      
      {/* Grid: Left Column (ID Card & XP level) and Right Column (Content Panels) */}
      <div className="profile-grid">
        
        {/* LEFT COLUMN: HIKER DIGITAL ID CARD */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          <div className="hykr-card digital-id-widget">
            <div className="id-card-header">
              <div className="logo-box">⛰️</div>
              <div>
                <span className="card-brand">HYKR FIELD ID</span>
                <span className="card-status">ACTIVE EXPEDITIONER</span>
              </div>
            </div>

            <div className="id-card-body">
              <img src={avatar} alt="Profile Photo" className="hiker-photo" />
              <div className="hiker-card-details">
                <span className="hiker-card-name">{user?.name || 'Alex Thorne'}</span>
                <span className="hiker-card-rank">{user?.rank || 'Mountain Scout'}</span>
                <div style={{ display: 'flex', gap: '10px', marginTop: '6px', fontSize: '0.75rem', opacity: 0.85 }}>
                  <span>Blood Type: <strong>{bloodType}</strong></span>
                  <span>Lv: <strong>{user?.level || 1}</strong></span>
                </div>
              </div>
            </div>

            <div className="id-card-footer">
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span className="id-label">HYKR REGISTRY ID</span>
                <strong className="id-code" style={{ fontFamily: 'monospace' }}>{hykrIdCode}</strong>
              </div>
              
              {/* Simulated QR Code */}
              <div className="id-qr-box" title="Offline Medical ID Scan Code">
                <svg viewBox="0 0 100 100" width="100%" height="100%" fill="none" stroke="var(--text-dark)" strokeWidth="3">
                  <path d="M5 5h30v30H5zm60 0h30v30H65zM5 65h30v30H5zm75 10v10M75 75h10M85 85h10M65 65h10M85 65v10" />
                  <rect x="12" y="12" width="16" height="16" fill="var(--text-dark)" />
                  <rect x="72" y="12" width="16" height="16" fill="var(--text-dark)" />
                  <rect x="12" y="72" width="16" height="16" fill="var(--text-dark)" />
                </svg>
              </div>
            </div>
          </div>

          {/* Level Progress widget */}
          <div className="hykr-card" style={{ padding: '16px' }}>
            <h3 style={{ fontSize: '0.9rem', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Award size={16} style={{ color: 'var(--accent-gold)' }} /> Hiker Level {user?.level || 1}
            </h3>
            
            <div className="xp-slider-box">
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: 600 }}>
                <span>XP Score: {user?.currentXp || 0} / {user?.nextXp || 1000}</span>
                <span>{Math.min(100, Math.round(((user?.currentXp || 0) / (user?.nextXp || 1000)) * 100))}%</span>
              </div>
              <div className="xp-bar-outer" style={{ height: '8px', backgroundColor: 'var(--bg-light)', borderRadius: '4px', marginTop: '4px', overflow: 'hidden' }}>
                <div 
                  className="xp-bar-inner" 
                  style={{ 
                    width: `${Math.min(100, Math.round(((user?.currentXp || 0) / (user?.nextXp || 1000)) * 100))}%`,
                    height: '100%',
                    backgroundColor: 'var(--accent-gold)',
                    borderRadius: '4px'
                  }}
                ></div>
              </div>
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: WORKSPACE DATA PANELS */}
        <div className="profile-content-box">
          
          {/* Sub Navigation tabs */}
          <div className="profile-tabs">
            <button 
              className={`profile-tab-btn ${activeSubTab === 'summary' ? 'active' : ''}`}
              onClick={() => setActiveSubTab('summary')}
            >
              <Compass size={16} /> Expedition Summary
            </button>
            <button 
              className={`profile-tab-btn ${activeSubTab === 'routes' ? 'active' : ''}`}
              onClick={() => setActiveSubTab('routes')}
            >
              <Activity size={16} /> Saved Routes ({customTrails.length})
            </button>
            <button 
              className={`profile-tab-btn ${activeSubTab === 'edit' ? 'active' : ''}`}
              onClick={() => setActiveSubTab('edit')}
            >
              <Edit3 size={16} /> Edit Profile Info
            </button>
          </div>

          {/* TAB 1: Expedition Summary Dashboard */}
          {activeSubTab === 'summary' && (
            <div className="profile-tab-body animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              
              {/* Telemetry stats cards */}
              <div className="profile-stats-grid">
                <div className="p-stat-box">
                  <span className="p-stat-val">{totalTreks}</span>
                  <span className="p-stat-label">Conquered Treks</span>
                </div>
                <div className="p-stat-box">
                  <span className="p-stat-val">{getDistanceVal(totalDistance).toFixed(1)} {getDistanceUnit()}</span>
                  <span className="p-stat-label">Traversed Length</span>
                </div>
                <div className="p-stat-box">
                  <span className="p-stat-val">+{getElevationVal(totalElevation).toFixed(0)} {getElevationUnit()}</span>
                  <span className="p-stat-label">Vertical Climb</span>
                </div>
              </div>

              {/* Passport Stamps showcase */}
              <div className="hykr-card stamp-vault-widget">
                <h3 style={{ fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--primary-green)' }}>
                  <Award size={18} /> Digital Passport Stamps Showcase
                </h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '12px' }}>
                  A registry of unlocked adventure milestones and geographical achievements.
                </p>

                <div className="passport-stamps-grid">
                  {unlockedBadges.length === 0 ? (
                    <div style={{ gridColumn: 'span 4', textAlign: 'center', padding: '24px 0', fontSize: '0.8rem', color: 'var(--text-muted)', border: '1.5px dashed var(--border-color)', borderRadius: '10px' }}>
                      No stamps collected yet. Record a GPS trek to earn your first stamp!
                    </div>
                  ) : (
                    unlockedBadges.map((badge) => (
                      <div className="passport-stamp-item" key={badge.id} title={`${badge.name}: ${badge.desc}`}>
                        <div className="stamp-ring">
                          <span className="stamp-icon">{badge.icon}</span>
                        </div>
                        <span className="stamp-title">{badge.name}</span>
                        <span className="stamp-date">{badge.dateUnlocked}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Health and emergency card info */}
              <div className="hykr-card" style={{ borderColor: 'rgba(211, 47, 47, 0.15)', backgroundColor: 'rgba(211, 47, 47, 0.01)' }}>
                <h3 style={{ fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--danger-red)' }}>
                  <ShieldAlert size={16} /> Wilderness First Aid Registry
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginTop: '10px', fontSize: '0.82rem' }}>
                  <div>
                    <span>Hiker Blood Type:</span>
                    <strong style={{ display: 'block', fontSize: '1rem', color: 'var(--text-dark)', marginTop: '2px' }}>{bloodType}</strong>
                  </div>
                  <div>
                    <span>Emergency Responders Alert:</span>
                    <strong style={{ display: 'block', color: 'var(--text-dark)', marginTop: '2px' }}>
                      {phone || 'No emergency contact registered.'}
                    </strong>
                  </div>
                </div>
                <div style={{ marginTop: '10px', fontSize: '0.8rem', borderTop: '1px solid var(--border-color)', paddingTop: '8px' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Critical Medical Notes:</span>
                  <p style={{ fontWeight: '600', color: 'var(--text-dark)', marginTop: '2px' }}>
                    {medicalNotes || 'No allergies or conditions listed.'}
                  </p>
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: Saved planner routes */}
          {activeSubTab === 'routes' && (
            <div className="profile-tab-body animate-fade-in">
              <h3 style={{ fontSize: '1rem', color: 'var(--text-dark)', marginBottom: '4px' }}>Smart Plotted Paths</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '14px' }}>
                Your custom trail routes designed in the Smart Planner interface.
              </p>

              <div className="saved-routes-stack">
                {customTrails.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '30px', border: '1.5px dashed var(--border-color)', borderRadius: '12px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    No custom paths plotted yet. Visit the Route Planner to map out your next trek.
                  </div>
                ) : (
                  customTrails.map((trail, idx) => (
                    <div className="saved-route-row hykr-card" key={idx}>
                      <div className="route-row-details">
                        <span className="route-row-name">{trail.name}</span>
                        <span className="route-row-meta">
                          📏 {getDistanceVal(trail.distance).toFixed(1)} {getDistanceUnit()} | ⛰️ +{getElevationVal(trail.elevationGain).toFixed(0)} {getElevationUnit()}
                        </span>
                      </div>
                      <span className={`badge ${
                        trail.difficulty === 'Expert' ? 'badge-expert' : 
                        trail.difficulty === 'Challenging' ? 'badge-challenging' :
                        trail.difficulty === 'Moderate' ? 'badge-moderate' : 'badge-easy'
                      }`} style={{ fontSize: '0.65rem' }}>
                        {trail.difficulty || 'Easy'}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 3: Edit Profile form parameters */}
          {activeSubTab === 'edit' && (
            <div className="profile-tab-body animate-fade-in">
              <h3 style={{ fontSize: '1rem', color: 'var(--text-dark)', marginBottom: '4px' }}>Update Details</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
                Update your emergency rescue sheet details.
              </p>

              <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                
                {/* Photo uploader */}
                <div className="profile-avatar-editor">
                  <img src={avatar} alt="Avatar" className="profile-avatar-preview" />
                  <label className="profile-avatar-lbl" htmlFor="profile-avatar-uploader" style={{ padding: '6px 12px', fontSize: '0.75rem', fontWeight: 700, borderRadius: '20px', border: '1px solid var(--border-color)', cursor: 'pointer', backgroundColor: 'var(--bg-light)' }}>
                    Choose Image File
                  </label>
                  <input 
                    type="file" 
                    id="profile-avatar-uploader" 
                    className="profile-avatar-input" 
                    accept="image/*" 
                    onChange={handleAvatarChange} 
                    style={{ display: 'none' }}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input type="text" className="form-control" value={name} onChange={(e) => setName(e.target.value)} required />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div className="form-group">
                    <label className="form-label">Hiker Email Address</label>
                    <input type="email" className="form-control" value={email} onChange={(e) => setEmail(e.target.value)} required />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Emergency SOS Contact Phone</label>
                    <input type="text" className="form-control" value={phone} onChange={(e) => setPhone(e.target.value)} required />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Blood Group Type</label>
                  <select className="form-control" value={bloodType} onChange={(e) => setBloodType(e.target.value)}>
                    <option value="O-Positive">O-Positive (O+)</option>
                    <option value="O-Negative">O-Negative (O-)</option>
                    <option value="A-Positive">A-Positive (A+)</option>
                    <option value="A-Negative">A-Negative (A-)</option>
                    <option value="B-Positive">B-Positive (B+)</option>
                    <option value="B-Negative">B-Negative (B-)</option>
                    <option value="AB-Positive">AB-Positive (AB+)</option>
                    <option value="AB-Negative">AB-Negative (AB-)</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Critical Allergies / Notes</label>
                  <textarea 
                    className="form-control" 
                    rows="3" 
                    value={medicalNotes} 
                    onChange={(e) => setMedicalNotes(e.target.value)}
                    placeholder="e.g. Asthma, Penicillin allergy..."
                  ></textarea>
                </div>

                <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '12px', marginTop: '6px' }}>
                  Save Profile Settings
                </button>

              </form>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
