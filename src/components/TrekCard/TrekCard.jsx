import React from 'react';
import { Star } from 'lucide-react';
import { getDifficultyClass } from '../../utils/helpers';
import './TrekCard.css';

export default function TrekCard({ trail, onClick }) {
  const difficultyClass = getDifficultyClass(trail.difficulty);

  return (
    <div className="hykr-card trek-card" onClick={onClick}>
      
      {/* Cover image area */}
      <div className="trek-card-img-box">
        <span className={`badge ${difficultyClass} trek-card-badge`}>
          {trail.difficulty}
        </span>
        <img 
          src={trail.imageUrl || "https://images.unsplash.com/photo-1501555088652-021faa106b9b?w=600&auto=format&fit=crop&q=80"} 
          alt={trail.name} 
          className="trek-card-img" 
        />
      </div>

      {/* Info context */}
      <div className="trek-card-info">
        <div className="trek-card-meta">
          <span style={{ fontWeight: '500' }}>{trail.region}</span>
          <div className="trek-card-rating">
            <Star size={12} fill="currentColor" />
            <span>{trail.rating ? trail.rating.toFixed(1) : '5.0'}</span>
          </div>
        </div>

        <h3 className="trek-card-title">{trail.name}</h3>
        <p className="trek-card-desc">{trail.description}</p>

        {/* Trail stats layout */}
        <div className="trek-card-details-grid">
          <div className="trek-card-stat">
            <span className="trek-card-stat-val">{trail.distance} km</span>
            <span className="trek-card-stat-lbl">Distance</span>
          </div>

          <div className="trek-card-stat">
            <span className="trek-card-stat-val">+{trail.elevationGain}m</span>
            <span className="trek-card-stat-lbl">Elevation</span>
          </div>

          <div className="trek-card-stat">
            <span className="trek-card-stat-val">{trail.estDuration} hrs</span>
            <span className="trek-card-stat-lbl">Duration</span>
          </div>
        </div>
      </div>

    </div>
  );
}
