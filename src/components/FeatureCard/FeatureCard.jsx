import React from 'react';
import './FeatureCard.css';

export default function FeatureCard({ Icon, title, description }) {
  return (
    <div className="hykr-card feature-card">
      <div className="feature-icon-wrapper">
        <Icon size={28} />
      </div>
      <h3 className="feature-title">{title}</h3>
      <p className="feature-desc">{description}</p>
    </div>
  );
}
