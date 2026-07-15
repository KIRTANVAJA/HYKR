import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Key, Lock } from 'lucide-react';
import logoImg from '../../assets/logo.png';
import './Admin.css';

export default function AdminLogin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const navigate = useNavigate();

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    
    // Validate credentials against mock values
    if (username.trim() === 'admin' && password.trim() === 'admin123') {
      const adminSession = {
        username: 'admin',
        name: 'Sys Admin',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&auto=format&fit=crop&q=80',
        role: 'admin',
        loginTime: new Date().toISOString()
      };
      
      localStorage.setItem('admin_profile', JSON.stringify(adminSession));
      setErrorMsg('');
      navigate('/admin');
    } else {
      setErrorMsg('Invalid administrative credentials. Access Denied.');
    }
  };

  return (
    <div className="admin-login-wrapper">
      {/* Decorative grid pattern background */}
      <div className="admin-login-grid-bg"></div>

      <div className="admin-login-card animate-fade-in">
        
        <div className="admin-login-header">
          <div className="admin-login-logo">
            <img src={logoImg} alt="HYKR Logo" />
          </div>
          <h2>HYKR Security</h2>
          <p>Administrative Console Access Control</p>
        </div>

        {errorMsg && (
          <div style={{ 
            display: 'flex', 
            gap: '10px', 
            backgroundColor: 'rgba(239, 83, 80, 0.1)', 
            border: '1px solid rgba(239, 83, 80, 0.25)', 
            padding: '12px 16px', 
            borderRadius: '12px', 
            color: '#FF8A80', 
            fontSize: '0.82rem', 
            marginBottom: '20px', 
            alignItems: 'center' 
          }}>
            <AlertTriangle size={16} style={{ flexShrink: 0 }} />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column' }}>
          <div className="form-group">
            <label className="form-label">Admin Username</label>
            <input 
              type="text" 
              className="form-control" 
              placeholder="e.g. admin"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoFocus
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Secret Password</label>
            <input 
              type="password" 
              className="form-control" 
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button 
            type="submit" 
            className="admin-login-submit-btn"
          >
            <Key size={16} /> Authenticate Session
          </button>
        </form>

        <div className="admin-security-notice">
          <Lock size={12} />
          <span>Secured Administrative Access Point &bull; HYKR Ecosystem</span>
        </div>

      </div>
    </div>
  );
}

