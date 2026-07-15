import React from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, Camera, Globe, Heart, Mail } from 'lucide-react';
import { useCMS } from '../../context/CMSContext';
import logoImg from '../../assets/logo.png';
import './Footer.css';

export default function Footer() {
  const { homepageContent } = useCMS();
  const footer = homepageContent?.footer || {};

  const handleSubscribe = (e) => {
    e.preventDefault();
    alert("🌲 Thank you for subscribing to HYKR Trail Notes! Updates will be sent to your inbox.");
    e.target.reset();
  };

  return (
    <footer className="footer">
      <div className="container">
        
        {/* Foot Grid Columns */}
        <div className="footer-grid">
          
          {/* Brand Info */}
          <div className="footer-col">
            <div className="footer-brand">
              <div className="footer-logo-box" style={{ background: 'none', width: 'auto', height: 'auto' }}>
                <img src={logoImg} alt="HYKR Logo" style={{ width: '32px', height: '32px', objectFit: 'contain' }} />
              </div>
              <span>HYKR</span>
            </div>
            <p className="footer-desc">
              {footer.description || "HYKR is a modern digital ecosystem combining trail discovery, GPS tracker metrics, safety beacons, and a digital trekking passport stamp book into one unified platform."}
            </p>
            <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)', marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <span>✉ {footer.contactEmail || "safety@hykr.org"}</span>
              <span>📞 {footer.contactPhone || "+1 (555) 723-3897"}</span>
              <span>📍 {footer.contactAddress || "100 Cascade Lodge Way, Aspen, CO"}</span>
            </div>
          </div>

          {/* Quick Sitemap Links */}
          <div className="footer-col">
            <h4 className="footer-title">Explore Hub</h4>
            <div className="footer-links">
              <Link to="/" className="footer-link">Home Portal</Link>
              <Link to="/trails" className="footer-link">Find Trails</Link>
              <Link to="/passport" className="footer-link">Trek Passport</Link>
              <Link to="/journal" className="footer-link">Trek Journals</Link>
              <Link to="/community" className="footer-link">Outdoor Feed</Link>
              <Link to="/events" className="footer-link">Group Events</Link>
            </div>
          </div>

          {/* Safety Resources */}
          <div className="footer-col">
            <h4 className="footer-title">Safety & Booking</h4>
            <div className="footer-links">
              <Link to="/sos" className="footer-link" style={{ color: 'var(--danger-red)' }}>Emergency SOS Panel</Link>
              <Link to="/community" className="footer-link">Verified GuideSherpas</Link>
              <Link to="/community" className="footer-link">Campsites Directory</Link>
              <Link to="/dashboard" className="footer-link">Adventure Analytics</Link>
            </div>
          </div>

          {/* Newsletter subscription */}
          <div className="footer-col">
            <h4 className="footer-title">Trail Notes</h4>
            <p className="footer-desc">Subscribe to obtain seasonal routes alerts and safety guidelines.</p>
            <form className="footer-form" onSubmit={handleSubscribe}>
              <input type="email" placeholder="Enter hiker email..." className="footer-input" required />
              <button type="submit" className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '0.85rem', gap: '6px' }}>
                <Mail size={14} /> Subscribe
              </button>
            </form>
          </div>

        </div>

        <div className="footer-divider"></div>

        {/* Footer bottom bar */}
        <div className="footer-bottom">
          <div>
            {footer.footerText || `© ${new Date().getFullYear()} HYKR Platform. Conquered with heart for premium adventurers.`}
          </div>
          
          <div className="footer-socials">
            {(footer.socialLinks || []).map((soc, idx) => {
              let Icon = MessageSquare;
              if (soc.icon === 'Camera') Icon = Camera;
              if (soc.icon === 'Globe') Icon = Globe;
              if (soc.icon === 'Mail') Icon = Mail;
              return (
                <a 
                  key={idx} 
                  href={soc.url} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="social-icon" 
                  aria-label={soc.platform}
                >
                  <Icon size={18} />
                </a>
              );
            })}
          </div>
        </div>

      </div>
    </footer>
  );
}
