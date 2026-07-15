import React, { useState, useEffect } from 'react';
import { AlertTriangle, ShieldCheck, X, BellRing, PhoneCall } from 'lucide-react';
import './SOS.css';

let alarmAudioCtx = null;

export default function SOS({ user, badges, onSaveBadges }) {
  // Automated Check-in States
  const [checkinInterval, setCheckinInterval] = useState(0); // in seconds
  const [checkinSeconds, setCheckinSeconds] = useState(0);
  const [isCheckinRunning, setIsCheckinRunning] = useState(false);

  // Hard SOS Alert States
  const [sosActive, setSosActive] = useState(false);
  const [sosCountdown, setSosCountdown] = useState(5);
  const [sosTransmitted, setSosTransmitted] = useState(false);
  const [gpsCoords, setGpsCoords] = useState({ lat: 48.7767, lng: -121.8144, alt: 980 });

  // Load Geolocation coordinates on mount/SOS
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setGpsCoords({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            alt: Math.floor(pos.coords.altitude || 320)
          });
        },
        (err) => console.log("Geolocation permission not allowed, using default hub.")
      );
    }
  }, [sosActive]);

  // Automated Check-in Countdown Timer
  useEffect(() => {
    let timer = null;
    if (isCheckinRunning && checkinSeconds > 0) {
      timer = setInterval(() => {
        setCheckinSeconds(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            triggerSOSAlert();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isCheckinRunning, checkinSeconds]);

  // SOS Countdown Timer
  useEffect(() => {
    let timer = null;
    if (sosActive && !sosTransmitted && sosCountdown > 0) {
      timer = setInterval(() => {
        setSosCountdown(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            transmitSOS();
            return 0;
          }
          // Alarm beep sound
          playBeep(880, 250);
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [sosActive, sosTransmitted, sosCountdown]);

  const handleStartCheckin = (e) => {
    e.preventDefault();
    if (checkinInterval === 0) {
      setIsCheckinRunning(false);
      setCheckinSeconds(0);
      return;
    }
    setCheckinSeconds(checkinInterval);
    setIsCheckinRunning(true);
    playBeep(520, 150);
    alert(`🌲 Safety Check-in active! Check in before the timer reaches 0 to avoid triggering automated SOS alerts.`);
  };

  const handlePerformCheckIn = () => {
    if (isCheckinRunning) {
      setCheckinSeconds(checkinInterval);
      playBeep(660, 200);
      
      // Safety Guru Badge Unlock (if timer set)
      if (checkinInterval >= 15) {
        const updated = badges.map(b => {
          if (b.id === 'badge-safety-guru' && !b.unlocked) {
            return { ...b, unlocked: true, dateUnlocked: new Date().toLocaleDateString() };
          }
          return b;
        });
        onSaveBadges(updated);
      }
    }
  };

  const triggerSOSAlert = () => {
    setSosCountdown(5);
    setSosTransmitted(false);
    setSosActive(true);
    playBeep(880, 500);
  };

  const transmitSOS = () => {
    setSosTransmitted(true);
    playBeep(1200, 1000);

    const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const dateStr = new Date().toLocaleString();
    const newBeacon = {
      id: `sos-${Date.now()}`,
      userName: user?.name || 'Alex Thorne',
      userPhone: user?.phone || '+1 (555) 392-0192',
      bloodType: user?.bloodType || 'O-Positive',
      medicalNotes: user?.medicalNotes || 'No major allergies listed.',
      coords: [gpsCoords.lat, gpsCoords.lng],
      dateTriggered: dateStr,
      status: 'active',
      timeline: [
        { time: nowStr, note: "Emergency SOS broadcast triggered from mobile app." },
        { time: nowStr, note: "Satellite telemetry pinged. Beacon signal confirmed strong." }
      ]
    };

    const rawSos = localStorage.getItem('global_sos_requests');
    const sosList = rawSos ? JSON.parse(rawSos) : [];
    localStorage.setItem('global_sos_requests', JSON.stringify([...sosList, newBeacon]));
    window.dispatchEvent(new Event('storage'));

    alert("🛰️ SATELLITE EMERGENCY BEACON TRANSMITTED!\nLocal Search & Rescue teams have been dispatched to your active coordinates.");
  };

  const cancelSOS = () => {
    setSosActive(false);
    setSosTransmitted(false);
    setSosCountdown(5);
    playBeep(440, 200);
    
    // Resume check-in timer if it was running
    if (isCheckinRunning) {
      setCheckinSeconds(checkinInterval);
    }
  };

  // Synthesize beep warning sounds
  const playBeep = (freq, duration) => {
    try {
      if (!alarmAudioCtx) {
        alarmAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (alarmAudioCtx.state === "suspended") {
        alarmAudioCtx.resume();
      }

      const osc = alarmAudioCtx.createOscillator();
      const gain = alarmAudioCtx.createGain();

      osc.type = "sine";
      osc.frequency.value = freq;
      
      gain.gain.setValueAtTime(0.3, alarmAudioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, alarmAudioCtx.currentTime + duration / 1000);

      osc.connect(gain);
      gain.connect(alarmAudioCtx.destination);

      osc.start();
      osc.stop(alarmAudioCtx.currentTime + duration / 1000);
    } catch (err) {
      console.warn("AudioContext blocked by browser policy:", err);
    }
  };

  // Format MM:SS helper
  const formatSeconds = (totalSec) => {
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="container sos-page-layout animate-fade-in">
      
      {/* 1. Automated Safety Check-in */}
      <div className="hykr-card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.5rem', color: 'var(--primary-green)' }}>
          <ShieldCheck size={26} />
          Automated Hiker Check-in
        </h2>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: '1.5' }}>
          Avoid climbing dangers. Configure a safety interval. If you fail to press the Check In button before the countdown reaches zero, HYKR will broadcast your GPS coordinates to search operators.
        </p>

        {isCheckinRunning ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', margin: '20px 0' }}>
            <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Safety Countdown Limit</span>
            <div className="checkin-circle-timer">
              {formatSeconds(checkinSeconds)}
            </div>
            
            <button 
              onClick={handlePerformCheckIn} 
              className="btn btn-primary" 
              style={{ width: '80%', padding: '14px', fontSize: '1rem', marginTop: '10px' }}
            >
              Check In Now
            </button>
            <button 
              onClick={() => {
                setIsCheckinRunning(false);
                setCheckinInterval(0);
              }} 
              className="btn btn-secondary" 
              style={{ width: '80%', padding: '10px', fontSize: '0.85rem', marginTop: '10px' }}
            >
              Deactivate Plan
            </button>
          </div>
        ) : (
          <form onSubmit={handleStartCheckin} style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '10px' }}>
            <div className="form-group">
              <label className="form-label">Check-in Interval</label>
              <select 
                className="form-control" 
                value={checkinInterval} 
                onChange={(e) => setCheckinInterval(parseInt(e.target.value))}
              >
                <option value="0">Off (Disable timers)</option>
                <option value="15">15 Seconds (Demo purpose)</option>
                <option value="60">1 Minute (Demo purpose)</option>
                <option value="1800">30 Minutes</option>
                <option value="3600">1 Hour</option>
              </select>
            </div>
            <button type="submit" className="btn btn-primary" style={{ padding: '14px' }}>
              Set Safety Countdown
            </button>
          </form>
        )}
      </div>

      {/* 2. Emergency SOS Button Panel */}
      <div className="hykr-card sos-card-danger">
        <h2 style={{ color: 'var(--danger-red)', fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <AlertTriangle size={26} />
          Emergency Satellite SOS
        </h2>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', maxWidth: '400px', marginTop: '8px' }}>
          Tap the emergency beacon below to activate satellite response grids. Only use this button in critical survival distress conditions.
        </p>

        <button className="sos-trigger-circle pulse-sos-active" onClick={triggerSOSAlert}>
          <BellRing size={36} style={{ marginBottom: '8px' }} />
          <span>TRIGGER SOS</span>
        </button>

        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', maxWidth: '300px' }}>
          Once triggered, a 5-second countdown will start allowing you to override or cancel accidental presses.
        </span>
      </div>

      {/* FULLSCREEN OVERLAY MODAL: Hard SOS trigger active */}
      {sosActive && (
        <div className="sos-overlay-modal">
          <div className="sos-modal-content">
            <h2 style={{ color: '#fff', fontSize: '1.8rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <AlertTriangle size={32} className="pulse-sos-active" style={{ color: 'var(--accent-gold)' }} />
              SOS EMERGENCY SIGNAL ACTIVE
            </h2>
            
            <p style={{ color: '#FFCDD2', fontSize: '0.9rem' }}>
              {sosTransmitted 
                ? "SATELLITE BEACON TRANSMITTING CONTINUOUSLY" 
                : "Broadcasting emergency coordinates in:"}
            </p>

            {!sosTransmitted ? (
              <div className="sos-modal-timer">{sosCountdown}</div>
            ) : (
              <div className="sos-modal-timer" style={{ fontSize: '2rem', padding: '20px 0', color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <PhoneCall size={28} className="pulse-sos-active" /> DISPATCHED
              </div>
            )}

            {/* GPS coordinates & Hiker Med profile log */}
            <div className="sos-modal-log">
              <div><strong>GPS Coords:</strong> {gpsCoords.lat.toFixed(5)}° N, {gpsCoords.lng.toFixed(5)}° E</div>
              <div><strong>Altitude:</strong> {gpsCoords.alt} meters</div>
              <div><strong>Medical ID:</strong> {user?.name} | Blood: {user?.bloodType}</div>
              <div><strong>Allergies:</strong> {user?.medicalNotes || "None"}</div>
            </div>

            <button onClick={cancelSOS} className="btn btn-secondary" style={{ width: '100%', border: 'none', backgroundColor: '#fff', color: 'var(--danger-red)', padding: '14px', fontSize: '1rem' }}>
              Cancel SOS Broadcast
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
