import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin } from 'lucide-react';
import { useCMS } from '../../context/CMSContext';
import './Hero.css';

export default function Hero() {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const { homepageContent } = useCMS();
  const hero = homepageContent?.hero || {};

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const query = searchQuery.trim();
    if (query) {
      navigate(`/trails?q=${encodeURIComponent(query)}`);
    } else {
      navigate('/trails');
    }
  };

  const handleLocateUser = () => {
    setSearchQuery('Locating...');
    setTimeout(() => {
      setSearchQuery('Yosemite Valley, CA (Current Location)');
    }, 700);
  };

  return (
    <section 
      className="hero-section"
      style={{ backgroundImage: `linear-gradient(rgba(27, 94, 32, 0.45), rgba(18, 18, 18, 0.75)), url('${hero.backgroundImage || "https://images.unsplash.com/photo-1454496522488-7a8e488e8606?w=1600&auto=format&fit=crop&q=80"}')` }}
    >
      <div className="container hero-content animate-fade-in">
        
        <span className="hero-subtitle">{hero.subtitle || "Conquer the Outdoors"}</span>
        <h1 className="hero-title">{hero.title || "Your Next Epic Hiking Adventure Awaits"}</h1>
        <p className="hero-desc">
          {hero.description || "Discover thousands of scenic trails, track live GPS hiking metrics, collect digital trekking stamps, and coordinate expeditions in one premium hiking platform."}
        </p>

        {/* Home Search Input Box */}
        <form className="hero-search-box-wrapper" onSubmit={handleSearchSubmit}>
          <div className="hero-search-bar">
            <input 
              type="text" 
              placeholder="Search trails, peaks, national parks (e.g., Half Dome)..." 
              className="hero-search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button 
              type="button" 
              className="hero-locate-btn"
              onClick={handleLocateUser}
              title="Use Current Location"
            >
              <MapPin size={18} />
            </button>
          </div>
          
          <div className="hero-buttons-row">
            <button type="submit" className="btn btn-primary" style={{ gap: '8px', padding: '12px 28px' }}>
              <Search size={18} />
              <span>Discover</span>
            </button>
            <button 
              type="button" 
              className="btn btn-secondary hero-explore-btn" 
              onClick={() => navigate('/trails')}
              style={{ gap: '8px', padding: '12px 28px' }}
            >
              <span>Explore Scenic Trails</span>
            </button>
          </div>
        </form>

      </div>
    </section>
  );
}
