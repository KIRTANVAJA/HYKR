import React, { useState } from 'react';
import { Settings as SettingsIcon, Shield, Sliders, Database, Info, RefreshCw, Trash2 } from 'lucide-react';
import './Settings.css';

export default function Settings({ settings, onUpdateSettings }) {
  const [distanceUnit, setDistanceUnit] = useState(settings?.distanceUnit || 'km');
  const [elevationUnit, setElevationUnit] = useState(settings?.elevationUnit || 'm');
  const [profilePrivacy, setProfilePrivacy] = useState(settings?.profilePrivacy || 'public');
  const [cacheSize, setCacheSize] = useState(142); // simulated megabytes
  const [showFeedActivity, setShowFeedActivity] = useState(settings?.showFeedActivity !== false);
  const [allowNotifications, setAllowNotifications] = useState(true);

  const handleSavePreferences = (e) => {
    e.preventDefault();
    onUpdateSettings({
      distanceUnit,
      elevationUnit,
      profilePrivacy,
      showFeedActivity,
      allowNotifications
    });
    alert("🌲 Preference settings stored and updated successfully!");
  };

  const handleClearCache = () => {
    setCacheSize(0);
    alert("🗺️ Map tiles cache deleted successfully! 0 MB stored.");
  };

  const handleHardReset = () => {
    const doubleCheck = window.confirm(
      "⚠️ WARNING: This will permanently delete all your tracked hikes, saved custom planner routes, journal entries, achievements, and restore the default demo datasets.\n\nAre you sure you want to reset HYKR?"
    );
    if (doubleCheck) {
      localStorage.clear();
      alert("♻️ Local storage databases deleted. Reloading application defaults...");
      window.location.href = "/";
    }
  };

  return (
    <div className="settings-page container animate-fade-in">
      
      {/* Page Header */}
      <div className="settings-header">
        <h1 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <SettingsIcon size={28} style={{ color: 'var(--primary-green)' }} /> App Preferences & Settings
        </h1>
        <p className="subtitle">Configure layout units, offline navigation maps caching, and user privacy states.</p>
      </div>

      {/* Main Form configuration layout */}
      <form onSubmit={handleSavePreferences} className="settings-form-layout">
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Section 1: Measurement Systems */}
          <div className="hykr-card settings-section">
            <h2 className="section-title">
              <Sliders size={18} /> Telemetry Unit Systems
            </h2>
            <p className="section-desc">Select your preferred system of units for trail mapping and tracker dashboards.</p>
            
            <div className="settings-control-grid">
              
              <div className="form-group">
                <label className="form-label">Distance Units</label>
                <div style={{ display: 'flex', gap: '6px', marginTop: '4px' }}>
                  <button 
                    type="button"
                    onClick={() => setDistanceUnit('km')}
                    className={`btn ${distanceUnit === 'km' ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ flex: 1, padding: '8px 0', fontSize: '0.85rem' }}
                  >
                    Metric (Kilometers)
                  </button>
                  <button 
                    type="button"
                    onClick={() => setDistanceUnit('mi')}
                    className={`btn ${distanceUnit === 'mi' ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ flex: 1, padding: '8px 0', fontSize: '0.85rem' }}
                  >
                    Imperial (Miles)
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Elevation Units</label>
                <div style={{ display: 'flex', gap: '6px', marginTop: '4px' }}>
                  <button 
                    type="button"
                    onClick={() => setElevationUnit('m')}
                    className={`btn ${elevationUnit === 'm' ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ flex: 1, padding: '8px 0', fontSize: '0.85rem' }}
                  >
                    Metric (Meters)
                  </button>
                  <button 
                    type="button"
                    onClick={() => setElevationUnit('ft')}
                    className={`btn ${elevationUnit === 'ft' ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ flex: 1, padding: '8px 0', fontSize: '0.85rem' }}
                  >
                    Imperial (Feet)
                  </button>
                </div>
              </div>

            </div>
          </div>

          {/* Section 2: Privacy Controls */}
          <div className="hykr-card settings-section">
            <h2 className="section-title">
              <Shield size={18} /> Safety & Community Privacy
            </h2>
            <p className="section-desc">Manage who sees your expedition plans, gps recordings, and community profile details.</p>

            <div className="settings-control-list">
              
              <div className="settings-toggle-row">
                <div>
                  <span className="toggle-lbl">Hiker Profile Visibility</span>
                  <p className="toggle-desc">Private profiles do not display on search listings or guides registry directories.</p>
                </div>
                <select 
                  className="form-control" 
                  style={{ width: '130px', fontSize: '0.82rem', height: '36px', padding: '6px 10px' }}
                  value={profilePrivacy}
                  onChange={(e) => setProfilePrivacy(e.target.value)}
                >
                  <option value="public">🌍 Public</option>
                  <option value="private">🔒 Private</option>
                </select>
              </div>

              <div className="settings-toggle-row">
                <div>
                  <span className="toggle-lbl">Share Trek Logs to Community Feed</span>
                  <p className="toggle-desc">Automatically upload completed tracker hikes and simulation paths to the activity wall.</p>
                </div>
                <input 
                  type="checkbox" 
                  className="custom-toggle"
                  checked={showFeedActivity}
                  onChange={(e) => setShowFeedActivity(e.target.checked)}
                />
              </div>

              <div className="settings-toggle-row">
                <div>
                  <span className="toggle-lbl">Allow Safety Alert Notifications</span>
                  <p className="toggle-desc">Trigger emergency alert popups on weather status updates or delayed check-in timers.</p>
                </div>
                <input 
                  type="checkbox" 
                  className="custom-toggle"
                  checked={allowNotifications}
                  onChange={(e) => setAllowNotifications(e.target.checked)}
                />
              </div>

            </div>
          </div>

        </div>

        {/* Right column: Storage Management & App Info */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Section 3: Cache Storage */}
          <div className="hykr-card settings-section">
            <h2 className="section-title">
              <Database size={18} /> Offline Map Cache
            </h2>
            <p className="section-desc">HYKR caches terrain tiles locally in your browser memory for offline wilderness mapping.</p>
            
            <div style={{ marginTop: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: '4px' }}>
                <span>Storage Occupied:</span>
                <strong>{cacheSize} MB</strong>
              </div>
              <div style={{ width: '100%', height: '8px', backgroundColor: 'var(--bg-light)', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ width: `${Math.min(100, (cacheSize/300)*100)}%`, height: '100%', backgroundColor: 'var(--primary-green)' }}></div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '6px', marginTop: '14px' }}>
              <button 
                type="button" 
                onClick={handleClearCache}
                className="btn btn-secondary" 
                style={{ flex: 1, padding: '8px 12px', fontSize: '0.8rem', gap: '6px' }}
                disabled={cacheSize === 0}
              >
                <RefreshCw size={14} /> Clear Cache
              </button>
            </div>
          </div>

          {/* Section 4: Version Specs */}
          <div className="hykr-card settings-section">
            <h2 className="section-title">
              <Info size={18} /> System Specifications
            </h2>
            
            <div className="system-specs-box" style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.8rem', marginTop: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Product Edition:</span>
                <strong>HYKR Core Stable</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Platform Framework:</span>
                <strong>React JS v19.2</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Local DB Engine:</span>
                <strong>localStorage Registry</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Build Version:</span>
                <strong>v1.0.0-PROD</strong>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: 'auto' }}>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '12px' }}>
              Save App Preferences
            </button>
            
            <button 
              type="button" 
              onClick={handleHardReset} 
              className="btn btn-danger" 
              style={{ width: '100%', padding: '12px', gap: '8px', border: '1.5px solid transparent' }}
            >
              <Trash2 size={16} /> Hard Reset App Databases
            </button>
          </div>

        </div>

      </form>

    </div>
  );
}
