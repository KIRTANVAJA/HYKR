import React from 'react';
import './StatCard.css';

export default function StatCard({ Icon, value, label, color = 'var(--primary-green)', bgColor = 'var(--light-green)' }) {
  return (
    <div className="hykr-card stat-card">
      <div 
        className="stat-icon-wrapper" 
        style={{ backgroundColor: bgColor, color: color }}
      >
        <Icon size={24} />
      </div>
      <div className="stat-details">
        <span className="stat-value">{value}</span>
        <span className="stat-label">{label}</span>
      </div>
    </div>
  );
}
