import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Compass } from 'lucide-react';
import './NotFound.css';

export default function NotFound() {
  return (
    <div className="notfound-container animate-fade-in">
      <div className="hykr-card notfound-card">
        
        <div className="notfound-icon-box">
          <AlertTriangle size={48} />
        </div>

        <h2>404 - Path Blocked</h2>
        <p>
          This trailhead does not exist or has been closed due to weather conditions. You appear to have wandered off the marked trail map.
        </p>

        <Link to="/" className="btn btn-primary notfound-btn">
          <Compass size={18} />
          Return to Trailhead Home
        </Link>

      </div>
    </div>
  );
}
