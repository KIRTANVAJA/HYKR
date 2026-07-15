import React, { useState, useEffect } from 'react';
import { Save, ShieldAlert, Check, Settings, Info, CloudLightning } from 'lucide-react';
import './Admin.css';

export default function AdminSettings() {
  const [appSettings, setAppSettings] = useState({
    siteName: 'HYKR Backcountry Portal',
    logoSubtitle: 'Outdoor GPS & Safe Navigations',
    supportEmail: 'emergency@hykr-adventure.com',
    maintenanceMode: false,
    allowPublicRegistrations: true,
    safetyCheckinInterval: 60, // mins
    distanceUnit: 'km',
    elevationUnit: 'm'
  });

  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    const rawSettings = localStorage.getItem('global_app_settings');
    if (rawSettings) {
      setAppSettings(JSON.parse(rawSettings));
    }
  }, []);

  const handleSave = (e) => {
    e.preventDefault();
    localStorage.setItem('global_app_settings', JSON.stringify(appSettings));
    
    // Propagate unit choices into standard hiker profile settings
    const currentHikerSettings = JSON.parse(localStorage.getItem('settings') || '{}');
    localStorage.setItem('settings', JSON.stringify({
      ...currentHikerSettings,
      distanceUnit: appSettings.distanceUnit,
      elevationUnit: appSettings.elevationUnit
    }));

    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Title */}
      <div>
        <h1 style={{ fontSize: '1.6rem', fontFamily: 'var(--font-display)', color: 'var(--text-dark)' }}>Platform Control Configurations</h1>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Configure site-wide preferences, customize hiker units, set emergency check-in schedules, and toggle maintenance mode.</p>
      </div>

      <div className="admin-card-table-wrapper" style={{ maxWidth: '640px' }}>
        <h3 style={{ fontSize: '1.05rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Settings size={18} style={{ color: 'var(--primary-green)' }} />
          <span>Core System Parameters</span>
        </h3>

        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          
          <div className="form-group">
            <label className="form-label">Application Branding Title</label>
            <input 
              type="text" 
              className="form-control" 
              value={appSettings.siteName}
              onChange={(e) => setAppSettings({ ...appSettings, siteName: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Logo / Header Tagline</label>
            <input 
              type="text" 
              className="form-control" 
              value={appSettings.logoSubtitle}
              onChange={(e) => setAppSettings({ ...appSettings, logoSubtitle: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Wilderness Emergency Support Email</label>
            <input 
              type="email" 
              className="form-control" 
              value={appSettings.supportEmail}
              onChange={(e) => setAppSettings({ ...appSettings, supportEmail: e.target.value })}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label className="form-label">Preferred Distance Unit</label>
              <select 
                className="form-control"
                value={appSettings.distanceUnit}
                onChange={(e) => setAppSettings({ ...appSettings, distanceUnit: e.target.value })}
              >
                <option value="km">Kilometers (Metric)</option>
                <option value="miles">Miles (Imperial)</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Preferred Elevation Unit</label>
              <select 
                className="form-control"
                value={appSettings.elevationUnit}
                onChange={(e) => setAppSettings({ ...appSettings, elevationUnit: e.target.value })}
              >
                <option value="m">Meters (Metric)</option>
                <option value="ft">Feet (Imperial)</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">GPS Smart Safety Check-in Interval (minutes)</label>
            <input 
              type="number" 
              className="form-control" 
              value={appSettings.safetyCheckinInterval}
              onChange={(e) => setAppSettings({ ...appSettings, safetyCheckinInterval: parseInt(e.target.value) || 60 })}
              required
            />
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
              <Info size={12} />
              <span>Interval before the hiking dashboard prompts users to submit a safety check-in confirmation.</span>
            </span>
          </div>

          {/* Toggle Switches */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', padding: '10px 0', borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)' }}>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <strong style={{ fontSize: '0.85rem', display: 'block' }}>Allow Hiker Account Registrations</strong>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>If turned off, signups are temporarily locked.</span>
              </div>
              <input 
                type="checkbox" 
                checked={appSettings.allowPublicRegistrations}
                onChange={(e) => setAppSettings({ ...appSettings, allowPublicRegistrations: e.target.checked })}
                style={{ width: '18px', height: '18px', cursor: 'pointer' }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <strong style={{ fontSize: '0.85rem', display: 'block', color: 'var(--danger-red)' }}>Emergency Maintenance Lockdown</strong>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Force redirects all hikers to a system-wide maintenance warning page.</span>
              </div>
              <input 
                type="checkbox" 
                checked={appSettings.maintenanceMode}
                onChange={(e) => setAppSettings({ ...appSettings, maintenanceMode: e.target.checked })}
                style={{ width: '18px', height: '18px', cursor: 'pointer' }}
              />
            </div>

          </div>

          {/* Submit */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px' }}>
            <div>
              {saveSuccess && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--primary-green)', fontSize: '0.82rem', fontWeight: '700' }}>
                  <Check size={16} />
                  <span>Platform configurations updated successfully!</span>
                </div>
              )}
            </div>

            <button type="submit" className="btn btn-primary" style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
              <Save size={16} />
              <span>Apply Config Changes</span>
            </button>
          </div>

        </form>
      </div>

    </div>
  );
}
