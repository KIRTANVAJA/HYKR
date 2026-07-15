import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import logoImg from '../../assets/logo.png';
import './Register.css';

export default function Register({ onRegister }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || !email || !phone || !password) return;
    onRegister(name, email, phone, password);
  };

  return (
    <div className="auth-page-wrapper animate-fade-in">
      <div className="hykr-card auth-card">
        
        {/* Brand header */}
        <div className="auth-header">
          <div className="auth-logo-box" style={{ background: 'none', boxShadow: 'none', width: '60px', height: '60px' }}>
            <img src={logoImg} alt="HYKR Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
          </div>
          <h2>Create Hiker Profile</h2>
          <p>Setup credentials to record trail analytics.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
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
            <label className="form-label">Hiker Email</label>
            <input 
              type="email" 
              className="form-control" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              placeholder="alex.thorne@gmail.com"
              required 
            />
          </div>

          <div className="form-group">
            <label className="form-label">Emergency Phone Number</label>
            <input 
              type="text" 
              className="form-control" 
              value={phone} 
              onChange={(e) => setPhone(e.target.value)} 
              placeholder="+1 (555) 389-0291"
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
            Create Profile & Log In
          </button>
        </form>

        <div className="auth-footer-text">
          Already have a hiker profile? <Link to="/login">Login Here</Link>
        </div>

      </div>
    </div>
  );
}
