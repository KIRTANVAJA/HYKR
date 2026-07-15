import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import logoImg from '../../assets/logo.png';
import './Login.css';

export default function Login({ onLogin }) {
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onLogin(name, password);
  };

  return (
    <div className="auth-page-wrapper animate-fade-in">
      <div className="hykr-card auth-card">
        
        {/* Brand header */}
        <div className="auth-header">
          <div className="auth-logo-box" style={{ background: 'none', boxShadow: 'none', width: '60px', height: '60px' }}>
            <img src={logoImg} alt="HYKR Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
          </div>
          <h2>Login to HYKR</h2>
          <p>Enter credentials to synchronize stamp passports.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Hiker Name / Email</label>
            <input 
              type="text" 
              className="form-control" 
              value={name} 
              onChange={(e) => setName(e.target.value)} 
              placeholder="e.g. Alex Thorne"
              required 
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input 
              type="password" 
              className="form-control" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              placeholder="••••••••"
              required 
            />
          </div>

          <button type="submit" className="btn btn-primary auth-submit-btn">
            Sign In
          </button>
        </form>

        <div className="auth-footer-text">
          Don't have a hiker profile? <Link to="/register">Register Now</Link>
        </div>

      </div>
    </div>
  );
}
