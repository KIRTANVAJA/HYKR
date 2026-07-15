import React, { useState, useEffect, useRef } from 'react';
import { ShieldAlert, Edit2, X, Download, ShieldCheck, Heart } from 'lucide-react';
import './DigitalID.css';

export default function DigitalID({ user, onUpdateProfile }) {
  const [isEditing, setIsEditing] = useState(false);
  const [qrLoaded, setQrLoaded] = useState(false);
  
  // Local edit states
  const [name, setName] = useState(user?.name || '');
  const [bloodType, setBloodType] = useState(user?.bloodType || 'O-Positive');
  const [phone, setPhone] = useState(user?.phone || '');
  const [medicalNotes, setMedicalNotes] = useState(user?.medicalNotes || '');

  const qrRef = useRef(null);
  const cardRef = useRef(null);

  // Load QRCode.js library dynamically
  useEffect(() => {
    if (!window.QRCode) {
      const script = document.createElement("script");
      script.src = "https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js";
      script.async = true;
      script.onload = () => setQrLoaded(true);
      document.body.appendChild(script);
    } else {
      setQrLoaded(true);
    }
  }, []);

  // Redraw QR code when user changes
  useEffect(() => {
    if (qrLoaded && qrRef.current && user) {
      qrRef.current.innerHTML = "";
      
      const qrData = {
        app: "HYKR SECURE MEDICAL",
        id: "HK-9382-B",
        name: user.name,
        blood: user.bloodType,
        emergency: user.phone,
        notes: user.medicalNotes || "None disclosed"
      };

      try {
        new window.QRCode(qrRef.current, {
          text: JSON.stringify(qrData),
          width: 140,
          height: 140,
          colorDark: "#1B5E20",
          colorLight: "#ffffff",
          correctLevel: window.QRCode.CorrectLevel.M
        });
      } catch (err) {
        console.error("QR Code generation failed:", err);
      }
    }
  }, [qrLoaded, user]);

  const handleEditSubmit = (e) => {
    e.preventDefault();
    onUpdateProfile({
      ...user,
      name,
      bloodType,
      phone,
      medicalNotes
    });
    setIsEditing(false);
  };

  // Canvas PNG downloader
  const handleDownload = () => {
    if (!user) return;

    const canvas = document.createElement("canvas");
    canvas.width = 400;
    canvas.height = 550;
    const ctx = canvas.getContext("2d");

    // 1. Draw Background Gradient
    const grad = ctx.createLinearGradient(0, 0, 400, 550);
    grad.addColorStop(0, "#0F3E12");
    grad.addColorStop(1, "#1B5E20");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 400, 550);

    // 2. Draw gold border
    ctx.strokeStyle = "#D4AF37";
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, 394, 544);

    // 3. Draw Header Texts
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 20px sans-serif";
    ctx.fillText("HYKR DIGITAL ID", 30, 45);

    ctx.fillStyle = "#D4AF37";
    ctx.font = "bold 11px sans-serif";
    ctx.fillText("VERIFIED OUTDOORSMAN", 30, 65);

    ctx.fillStyle = "rgba(255, 255, 255, 0.7)";
    ctx.font = "monospace 12px sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("#HK-9382-B", 370, 45);
    ctx.textAlign = "left"; // Reset

    // 4. White Divider line
    ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(30, 80);
    ctx.lineTo(370, 80);
    ctx.stroke();

    // 5. Draw QR code
    // Extract image inside qrRef
    const qrImage = qrRef.current ? qrRef.current.querySelector("img") : null;
    if (qrImage) {
      // Draw white background block for QR code
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.roundRect(120, 100, 160, 160, 12);
      ctx.fill();

      // Draw QR image
      ctx.drawImage(qrImage, 130, 110, 140, 140);
    } else {
      ctx.fillStyle = "rgba(255,255,255,0.1)";
      ctx.fillRect(130, 110, 140, 140);
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "12px sans-serif";
      ctx.fillText("[QR CODE MOCKED]", 145, 180);
    }

    // 6. Draw User Name
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 22px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(user.name.toUpperCase(), 200, 300);
    ctx.textAlign = "left"; // Reset

    // 7. Grid Divider line
    ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(30, 325);
    ctx.lineTo(370, 325);
    ctx.stroke();

    // 8. Draw Metadata Fields (2-column details)
    const drawField = (label, val, x, y) => {
      ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
      ctx.font = "bold 9px sans-serif";
      ctx.fillText(label.toUpperCase(), x, y);

      ctx.fillStyle = label === "Rank Level" ? "#D4AF37" : "#FFFFFF";
      ctx.font = "bold 13px sans-serif";
      ctx.fillText(val, x, y + 18);
    };

    drawField("Rank Level", user.rank.toUpperCase(), 35, 360);
    drawField("Blood Group", user.bloodType, 220, 360);
    drawField("Emergency SOS", user.phone, 35, 420);
    drawField("Permits Status", `${user.permitsApproved} APPROVED`, 220, 420);

    // 9. Footer Divider line
    ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(30, 470);
    ctx.lineTo(370, 470);
    ctx.stroke();

    // 10. Footer Security Seal
    ctx.fillStyle = "#D4AF37";
    ctx.font = "bold 11px sans-serif";
    ctx.fillText("OFFLINE EMERGENCY MEDICAL DATA RECORD", 35, 495);

    // Create virtual download element
    const dataUrl = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.download = `HYKR_ID_Card_${user.name.replace(/\s+/g, "_")}.png`;
    link.href = dataUrl;
    link.click();
  };

  return (
    <div className="container digital-id-page animate-fade-in">
      <div className="digital-id-header">
        <h1>HYKR Digital ID Portal</h1>
        <p className="subtitle">Secure, offline-enabled wilderness emergency medical credentials.</p>
      </div>

      <div className="digital-id-layout">
        
        {/* Card visualization */}
        <div className="digital-id-card-pane">
          <div className="id-card-element" ref={cardRef}>
            <div className="id-card-header">
              <div>
                <h3>HYKR ID CARD</h3>
                <p>Verified Outdoorsman</p>
              </div>
              <div style={{ fontFamily: 'monospace', opacity: 0.8 }}>#HK-9382-B</div>
            </div>

            {/* Offline scannable QR box */}
            <div className="id-card-qr-box" ref={qrRef}>
              <span style={{ fontSize: '9px', color: 'var(--text-muted)' }}>Loading...</span>
            </div>

            <div className="id-card-name">{user?.name}</div>

            <div className="id-card-grid">
              <div className="id-card-field">
                <span className="id-card-lbl">Rank Level</span>
                <span className="id-card-val" style={{ color: 'var(--accent-gold)' }}>{user?.rank.toUpperCase()}</span>
              </div>
              <div className="id-card-field">
                <span className="id-card-lbl">Blood Group</span>
                <span className="id-card-val">{user?.bloodType}</span>
              </div>
              <div className="id-card-field">
                <span className="id-card-lbl">Emergency SOS</span>
                <span className="id-card-val">{user?.phone}</span>
              </div>
              <div className="id-card-field">
                <span className="id-card-lbl">Permits Approval</span>
                <span className="id-card-val">{user?.permitsApproved} APPROVED</span>
              </div>
            </div>

            <div className="id-card-footer">
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem' }}>
                <ShieldCheck size={14} style={{ color: 'var(--accent-gold)' }} />
                <span>OFFLINE SECURE RECORD</span>
              </div>
              <button 
                onClick={() => setIsEditing(true)} 
                className="id-card-edit-btn"
              >
                <Edit2 size={10} /> Edit Info
              </button>
            </div>
          </div>

          <button 
            onClick={handleDownload} 
            className="btn btn-primary download-card-btn"
            style={{ width: '100%', maxWidth: '380px', marginTop: '16px', gap: '10px' }}
          >
            <Download size={18} /> Download Digital Card
          </button>
        </div>

        {/* Action Panel */}
        <div className="digital-id-actions-pane">
          {isEditing ? (
            <div className="hykr-card form-card-edit">
              <div className="form-card-title-row">
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <ShieldAlert size={20} style={{ color: 'var(--danger-red)' }} />
                  Update Emergency Data
                </h3>
                <button onClick={() => setIsEditing(false)} className="close-edit-btn">
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleEditSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input type="text" className="form-control" value={name} onChange={(e) => setName(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Blood Type</label>
                  <select className="form-control" value={bloodType} onChange={(e) => setBloodType(e.target.value)}>
                    <option value="O-Positive">O+</option>
                    <option value="O-Negative">O-</option>
                    <option value="A-Positive">A+</option>
                    <option value="A-Negative">A-</option>
                    <option value="B-Positive">B+</option>
                    <option value="B-Negative">B-</option>
                    <option value="AB-Positive">AB+</option>
                    <option value="AB-Negative">AB-</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Emergency Mobile Contact</label>
                  <input type="text" className="form-control" value={phone} onChange={(e) => setPhone(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Allergies & Medical Warnings</label>
                  <textarea 
                    className="form-control" 
                    rows="3" 
                    value={medicalNotes} 
                    onChange={(e) => setMedicalNotes(e.target.value)} 
                    placeholder="e.g. Chronic asthma, severe peanut allergy..."
                  ></textarea>
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '6px' }}>
                  Generate New QR Card
                </button>
              </form>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div className="hykr-card info-card-security">
                <h3 className="security-title">
                  <ShieldAlert size={20} style={{ color: 'var(--accent-gold)' }} />
                  Wilderness Security Protocol
                </h3>
                <p>
                  The QR code rendered on your HYKR Digital ID functions **entirely offline**. First responders or ranger stations can scan the QR code to read your vital details (Blood Type, allergies, and emergency phone) even in alpine zones completely devoid of network or cellular service.
                </p>
                <div className="med-details-list">
                  <div className="med-detail-item">
                    <span>Blood Profile:</span>
                    <strong>{user?.bloodType || "N/A"}</strong>
                  </div>
                  <div className="med-detail-item">
                    <span>Emergency Contact:</span>
                    <strong>{user?.phone || "N/A"}</strong>
                  </div>
                  <div className="med-detail-item">
                    <span>Critical Allergies:</span>
                    <strong>{user?.medicalNotes || "None declared"}</strong>
                  </div>
                </div>
              </div>

              <div className="hykr-card info-card-security" style={{ borderLeft: '4px solid var(--primary-green)' }}>
                <h3>Permits & Credentials</h3>
                <p>
                  This card serves as your proof of registration on the HYKR Alpine safety grid. Carry a printed copy or save the digital image to your camera roll for checkpoint clearance.
                </p>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
