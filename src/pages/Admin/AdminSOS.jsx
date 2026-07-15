import React, { useState, useEffect } from 'react';
import { ShieldAlert, AlertTriangle, CheckCircle, Navigation, Clock, User, Phone, FileText, Plus, X } from 'lucide-react';
import './Admin.css';

export default function AdminSOS() {
  const [sosRequests, setSosRequests] = useState([]);
  const [selectedSOS, setSelectedSOS] = useState(null);
  const [newLogText, setNewLogText] = useState('');

  useEffect(() => {
    const rawSos = localStorage.getItem('global_sos_requests');
    if (!rawSos) {
      const seedSOS = [
        {
          id: "sos-1",
          userName: "Marcus Miller",
          userPhone: "+1 (555) 892-0192",
          bloodType: "B-Positive",
          medicalNotes: "Severe bee sting allergy. Carries EpiPen.",
          coords: [48.7901, -121.7924], // Cascade ridge summit area
          dateTriggered: "June 03, 2026, 14:15",
          status: "active",
          timeline: [
            { time: "14:15", note: "Emergency SOS broadcast triggered via Hiker Dashboard." },
            { time: "14:18", note: "Satellite telemetry pinged. Beacon signal confirmed strong." },
            { time: "14:25", note: "Wilderness rescue team at Mt. Baker notified of coordinates." }
          ]
        },
        {
          id: "sos-2",
          userName: "Alex Thorne",
          userPhone: "+1 (555) 392-0192",
          bloodType: "O-Positive",
          medicalNotes: "Penicillin allergy. Carries asthma inhaler.",
          coords: [47.8568, -123.8655], // Emerald forest loop camp
          dateTriggered: "May 28, 2026, 09:30",
          status: "resolved",
          timeline: [
            { time: "09:30", note: "Emergency SOS broadcast triggered from mobile app." },
            { time: "09:40", note: "Dispatch contacted Sol Duc Ranger Station. Ground sweep initiated." },
            { time: "11:15", note: "Hiker located. Confirmed minor asthma flare-up, treated with inhaler." },
            { time: "12:00", note: "Hiker escorted back to trailhead. Beacon deactivated by admin." }
          ]
        }
      ];
      localStorage.setItem('global_sos_requests', JSON.stringify(seedSOS));
      setSosRequests(seedSOS);
      setSelectedSOS(seedSOS[0]);
    } else {
      const parsed = JSON.parse(rawSos);
      setSosRequests(parsed);
      if (parsed.length > 0) {
        setSelectedSOS(parsed[0]);
      }
    }
  }, []);

  const saveSOSList = (updatedList) => {
    localStorage.setItem('global_sos_requests', JSON.stringify(updatedList));
    setSosRequests(updatedList);
    
    // Update selected ref
    if (selectedSOS) {
      const current = updatedList.find(s => s.id === selectedSOS.id);
      setSelectedSOS(current || null);
    }
  };

  // 1. Resolve Beacon
  const handleResolveBeacon = (sosId) => {
    if (window.confirm("Mark this emergency request as RESOLVED? This disables active blinking system indicators.")) {
      const updated = sosRequests.map(s => {
        if (s.id === sosId) {
          const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          const newTimeline = [...s.timeline, { time: nowStr, note: "Incident marked as RESOLVED by control console." }];
          return { ...s, status: 'resolved', timeline: newTimeline };
        }
        return s;
      });
      saveSOSList(updated);
    }
  };

  // 2. Add Dispatch Log
  const handleAddTimelineLog = (e) => {
    e.preventDefault();
    if (!newLogText.trim() || !selectedSOS) return;

    const updated = sosRequests.map(s => {
      if (s.id === selectedSOS.id) {
        const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const newTimeline = [...s.timeline, { time: nowStr, note: newLogText }];
        return { ...s, timeline: newTimeline };
      }
      return s;
    });

    saveSOSList(updated);
    setNewLogText('');
  };

  // Delete Beacon (for testing/cleanup)
  const handleDeleteBeacon = (sosId) => {
    if (window.confirm("⚠️ Delete this SOS incident from the logs database?")) {
      const updated = sosRequests.filter(s => s.id !== sosId);
      saveSOSList(updated);
      if (selectedSOS && selectedSOS.id === sosId) {
        setSelectedSOS(updated[0] || null);
      }
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Title */}
      <div>
        <h1 style={{ fontSize: '1.6rem', fontFamily: 'var(--font-display)', color: 'var(--text-dark)' }}>Emergency SOS Command Center</h1>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Track real-time GPS emergency distress beacons, coordinate dispatchers, and record rescue telemetry.</p>
      </div>

      {/* Grid Layout: Active feeds on left, selected details on right */}
      <div className="admin-double-layout">
        
        {/* LEFT COLUMN: List of Active / Resolved incidents */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          <div className="admin-card-table-wrapper" style={{ padding: '16px' }}>
            <h3 style={{ fontSize: '1.05rem', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Clock size={16} />
              <span>SOS Dispatch Registry</span>
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {sosRequests.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                  No emergency beacons registered in local logs.
                </div>
              ) : (
                sosRequests.map((sos) => (
                  <div 
                    key={sos.id}
                    onClick={() => setSelectedSOS(sos)}
                    style={{
                      padding: '14px',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      border: selectedSOS?.id === sos.id ? '2px solid var(--primary-green)' : '1px solid var(--border-color)',
                      backgroundColor: sos.status === 'active' ? '#FFF8F8' : 'var(--white)',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span className={`admin-status-badge ${sos.status === 'active' ? 'badge-active-alert' : 'badge-resolved'}`} style={{ fontSize: '0.62rem' }}>
                          {sos.status}
                        </span>
                        <strong style={{ fontSize: '0.9rem' }}>{sos.userName}</strong>
                      </div>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{sos.dateTriggered.split(',')[0]}</span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      <span>📍 {sos.coords[0].toFixed(4)}, {sos.coords[1].toFixed(4)}</span>
                      <span style={{ color: 'var(--danger-red)', fontWeight: '600' }}>Call: {sos.userPhone}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Interactive Command Board for Selected Beacon */}
        <div>
          {selectedSOS ? (
            <div className="admin-card-table-wrapper" style={{ borderTop: selectedSOS.status === 'active' ? '5px solid var(--danger-red)' : '5px solid var(--secondary-green)', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              
              {/* Header Details */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
                <div>
                  <h3 style={{ fontSize: '1.2rem', margin: '0 0 4px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <ShieldAlert size={18} style={{ color: selectedSOS.status === 'active' ? 'var(--danger-red)' : 'var(--secondary-green)' }} />
                    <span>Rescue Log: {selectedSOS.userName}</span>
                  </h3>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Triggered: {selectedSOS.dateTriggered}</span>
                </div>
                
                <div style={{ display: 'flex', gap: '6px' }}>
                  {selectedSOS.status === 'active' && (
                    <button 
                      onClick={() => handleResolveBeacon(selectedSOS.id)}
                      className="btn btn-primary"
                      style={{ padding: '6px 12px', fontSize: '0.78rem', backgroundColor: 'var(--secondary-green)', borderColor: 'var(--secondary-green)' }}
                    >
                      Resolve Incident
                    </button>
                  )}
                  <button 
                    onClick={() => handleDeleteBeacon(selectedSOS.id)}
                    className="btn btn-secondary btn-icon"
                    style={{ width: '32px', height: '32px' }}
                    title="Delete Incident Record"
                  >
                    <X size={14} style={{ color: 'var(--danger-red)' }} />
                  </button>
                </div>
              </div>

              {/* Physical/Medical Specs */}
              <div style={{ backgroundColor: 'var(--bg-light)', padding: '14px', borderRadius: '8px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.82rem' }}>
                <div style={{ display: 'flex', gap: '12px', borderBottom: '1px solid var(--border-color)', paddingBottom: '6px' }}>
                  <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <User size={14} style={{ color: 'var(--text-muted)' }} />
                    <span><strong>Hiker Name:</strong> {selectedSOS.userName}</span>
                  </div>
                  <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Phone size={14} style={{ color: 'var(--text-muted)' }} />
                    <span><strong>SOS Call:</strong> {selectedSOS.userPhone}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '12px', borderBottom: '1px solid var(--border-color)', paddingBottom: '6px' }}>
                  <div style={{ flex: 1 }}>
                    <strong>Blood Group:</strong> <span style={{ color: 'var(--danger-red)', fontWeight: '700' }}>{selectedSOS.bloodType}</span>
                  </div>
                  <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Navigation size={14} style={{ color: 'var(--text-muted)' }} />
                    <span><strong>Coords:</strong> <a href={`https://www.openstreetmap.org/#map=17/${selectedSOS.coords[0]}/${selectedSOS.coords[1]}`} target="_blank" rel="noreferrer" style={{ textDecoration: 'underline', color: 'var(--primary-green)' }}>{selectedSOS.coords[0].toFixed(5)}, {selectedSOS.coords[1].toFixed(5)}</a></span>
                  </div>
                </div>

                <div>
                  <FileText size={14} style={{ color: 'var(--text-muted)', display: 'inline', marginRight: '4px', verticalAlign: 'middle' }} />
                  <strong>Medical Alerts / Critical Notes:</strong>
                  <p style={{ margin: '4px 0 0 0', padding: '6px', backgroundColor: '#FFF3E0', color: 'var(--text-dark)', borderRadius: '4px', borderLeft: '3px solid var(--warning-orange)' }}>
                    {selectedSOS.medicalNotes}
                  </p>
                </div>
              </div>

              {/* Chronological Rescue Timeline */}
              <div>
                <h4 style={{ fontSize: '0.9rem', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Clock size={14} />
                  <span>Rescue Action Timeline</span>
                </h4>
                
                <div style={{ borderLeft: '2px solid var(--border-color)', marginLeft: '8px', paddingLeft: '14px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {selectedSOS.timeline.map((log, index) => (
                    <div key={index} style={{ position: 'relative', fontSize: '0.8rem' }}>
                      <div style={{
                        position: 'absolute',
                        left: '-20px',
                        top: '4px',
                        width: '10px',
                        height: '10px',
                        borderRadius: '50%',
                        backgroundColor: index === selectedSOS.timeline.length - 1 ? 'var(--primary-green)' : 'var(--text-muted)'
                      }}></div>
                      <span style={{ fontWeight: '700', color: 'var(--primary-green)' }}>[{log.time}]</span>
                      <span style={{ marginLeft: '8px', color: 'var(--text-dark)' }}>{log.note}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Form to Append Timeline Updates */}
              {selectedSOS.status === 'active' && (
                <form onSubmit={handleAddTimelineLog} style={{ display: 'flex', gap: '8px', borderTop: '1px solid var(--border-color)', paddingTop: '12px' }}>
                  <input 
                    type="text" 
                    className="form-control" 
                    placeholder="Enter dispatch notes (e.g. Helicopter dispatched...)"
                    value={newLogText}
                    onChange={(e) => setNewLogText(e.target.value)}
                    required
                  />
                  <button type="submit" className="btn btn-primary" style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                    <Plus size={16} />
                    <span>Log Dispatch</span>
                  </button>
                </form>
              )}

            </div>
          ) : (
            <div className="admin-card-table-wrapper" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
              No rescue log is selected. Select an incident from the registry to view actions.
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
