import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import L from 'leaflet';
import { 
  Compass, Map, Search, Star, Trash2, Save, X, 
  MapPin, AlertOctagon, ZoomIn, ZoomOut, ChevronDown, ChevronUp
} from 'lucide-react';
import { DEFAULT_TRAILS, DEFAULT_CAMPSITES } from '../../data/mockData';
import { calculateGeodesicDistance } from '../../utils/helpers';
import { useCMS } from '../../context/CMSContext';
import './Trails.css';

// SVG Icon definitions for Leaflet Map
const markerIcons = {
  start: L.divIcon({
    html: `<div style="background:#ACFF2F; width:14px; height:14px; border:2px solid #0A0D0B; border-radius:50%; box-shadow:0 0 10px rgba(172,255,47,0.8);"></div>`,
    className: '',
    iconSize: [14, 14],
    iconAnchor: [7, 7]
  }),
  end: L.divIcon({
    html: `<div style="background:#FF3B30; width:14px; height:14px; border:2px solid #0A0D0B; border-radius:50%; box-shadow:0 0 10px rgba(255,59,48,0.8);"></div>`,
    className: '',
    iconSize: [14, 14],
    iconAnchor: [7, 7]
  }),
  campsite: L.divIcon({
    html: `<div style="background:#007AFF; padding:4px; border-radius:50%; display:flex; justify-content:center; align-items:center; border:1.5px solid #0A0D0B; box-shadow:0 0 10px rgba(0,122,255,0.5);"><svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5"><path d="M19 22V11c0-1.7-1.3-3-3-3H8c-1.7 0-3 1.3-3 3v11"/><path d="m12 2-8 6h16z"/></svg></div>`,
    className: '',
    iconSize: [20, 20],
    iconAnchor: [10, 10]
  })
};

const gearToCategory = (gear) => {
  const lower = gear.toLowerCase();
  if (lower.includes('shoe') || lower.includes('boot')) return 'Hiking Shoes';
  if (lower.includes('jacket') || lower.includes('coat')) return 'Jackets';
  if (lower.includes('pack') || (lower.includes('bag') && !lower.includes('sleeping'))) return 'Backpacks';
  if (lower.includes('sleeping')) return 'Sleeping Bags';
  if (lower.includes('pole')) return 'Trekking Poles';
  if (lower.includes('tent')) return 'Tents';
  if (lower.includes('bottle') || lower.includes('flask')) return 'Water Bottles';
  if (lower.includes('lamp') || lower.includes('flashlight')) return 'Headlamps';
  if (lower.includes('gps') || lower.includes('nav')) return 'GPS Devices';
  if (lower.includes('first aid') || lower.includes('medical') || lower.includes('kit')) return 'First Aid Kits';
  if (lower.includes('stove') || lower.includes('cook') || lower.includes('camp')) return 'Camping Equipment';
  if (lower.includes('snack') || lower.includes('bar') || lower.includes('nutrition')) return 'Nutrition & Energy Snacks';
  if (lower.includes('rain')) return 'Rain Gear';
  return 'Outdoor Accessories';
};

const getGearEmoji = (gear) => {
  const cat = gearToCategory(gear);
  if (cat === 'Hiking Shoes') return '🥾';
  if (cat === 'Jackets') return '🧥';
  if (cat === 'Backpacks') return '🎒';
  if (cat === 'Sleeping Bags') return '🛌';
  if (cat === 'Trekking Poles') return '🦯';
  if (cat === 'Tents') return '⛺';
  if (cat === 'Water Bottles') return '🧪';
  if (cat === 'Headlamps') return '🔦';
  if (cat === 'GPS Devices') return '🛰️';
  if (cat === 'First Aid Kits') return '🩹';
  if (cat === 'Camping Equipment') return '🔥';
  if (cat === 'Nutrition & Energy Snacks') return '🍫';
  if (cat === 'Rain Gear') return '☔';
  return '🧭';
};

const getRecommendedGearForTrail = (id, name) => {
  if (name.toLowerCase().includes('kedarkantha')) {
    return ["Trekking Shoes", "Winter Jacket", "Backpack", "Water Bottle", "Headlamp"];
  }
  const list = {
    "trail-1": ["Backpack", "Hiking Shoes", "Water Bottle", "First Aid Kit"],
    "trail-2": ["Backpack", "Hiking Shoes", "Trekking Poles", "Winter Jacket", "Water Bottle", "Headlamp"],
    "trail-3": ["Backpack", "Hiking Shoes", "Water Bottle", "Headlamp", "GPS Device", "Energy Snacks"],
    "trail-4": ["Backpack", "Hiking Shoes", "Trekking Poles", "Tents", "Sleeping Bags", "Winter Jacket", "Rain Gear", "Headlamp", "GPS Device", "First Aid Kit", "Camp Stove", "Energy Snacks"]
  };
  return list[id] || ["Backpack", "Hiking Shoes", "Water Bottle", "First Aid Kit", "Outdoor Accessories"];
};

export default function Trails({ 
  user, 
  trails = [], 
  onSaveTrail, 
  onAwardXP,
  badges,
  onSaveBadges
}) {
  const { permits } = useCMS();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const initialTab = searchParams.get('tab') || 'discover';
  const initialQuery = searchParams.get('q') || '';
  const initialId = searchParams.get('id') || '';

  const [activeTab, setActiveTab] = useState(initialTab);
  
  // 1. Trail Discovery States
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [sortBy, setSortBy] = useState('none');
  const [selectedTrail, setSelectedTrail] = useState(null);
  const selectedTrailPermit = selectedTrail ? permits?.find(p => p.trailId === selectedTrail.id) : null;
  const [isFilterExpanded, setIsFilterExpanded] = useState(false);
  const [sosActive, setSosActive] = useState(false);
  
  // 2. Smart Planner States
  const [waypoints, setWaypoints] = useState([]);
  const [isElevationExpanded, setIsElevationExpanded] = useState(true);

  // Map refs
  const discoverMapRef = useRef(null);
  const plannerMapRef = useRef(null);

  // Canvas ref for elevation profile
  const elevationCanvasRef = useRef(null);

  // Merge default curated and custom user trails
  const allTrails = trails;

  // ==========================================
  // MAP LIFECYCLE 1: Trail Discovery Map
  // ==========================================
  useEffect(() => {
    if (activeTab === 'discover' && !discoverMapRef.current) {
      setTimeout(() => {
        const discoverMap = L.map("discover-map-container", { zoomControl: false })
          .setView([37.7326, -119.5587], 9); // Yosemite Center

        L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
          attribution: '&copy; OpenStreetMap &copy; CartoDB'
        }).addTo(discoverMap);

        discoverMapRef.current = discoverMap;

        // Render current selected trail if any
        if (selectedTrail) {
          drawDiscoverTrailPath(selectedTrail);
        }
      }, 100);
    }
  }, [activeTab]);

  useEffect(() => {
    return () => {
      if (discoverMapRef.current) {
        discoverMapRef.current.remove();
        discoverMapRef.current = null;
      }
      if (plannerMapRef.current) {
        plannerMapRef.current.remove();
        plannerMapRef.current = null;
      }
    };
  }, [activeTab]);

  // Redraw path when selected trail changes
  useEffect(() => {
    if (activeTab === 'discover' && discoverMapRef.current && selectedTrail) {
      drawDiscoverTrailPath(selectedTrail);
    }
  }, [selectedTrail, activeTab]);

  // Draw trail helper
  const discoverLinesRef = useRef([]);
  const discoverMarkersRef = useRef([]);

  const drawDiscoverTrailPath = (trail) => {
    const map = discoverMapRef.current;
    if (!map) return;

    // Clear old lines & markers
    discoverLinesRef.current.forEach(l => map.removeLayer(l));
    discoverMarkersRef.current.forEach(m => map.removeLayer(m));
    discoverLinesRef.current = [];
    discoverMarkersRef.current = [];

    // Draw line
    const line = L.polyline(trail.trackCoords, {
      color: 'var(--primary-green)',
      weight: 5,
      opacity: 0.8
    }).addTo(map);
    discoverLinesRef.current.push(line);

    // Markers
    const startM = L.marker(trail.trackCoords[0], { icon: markerIcons.start }).addTo(map);
    const endM = L.marker(trail.trackCoords[trail.trackCoords.length - 1], { icon: markerIcons.end }).addTo(map);
    discoverMarkersRef.current.push(startM, endM);

    // Campsites
    const camps = DEFAULT_CAMPSITES.filter(c => c.trailId === trail.id);
    camps.forEach(camp => {
      const campM = L.marker(camp.coords, { icon: markerIcons.campsite }).addTo(map);
      campM.bindPopup(`<strong>Campsite: ${camp.name}</strong>`);
      discoverMarkersRef.current.push(campM);
    });

    // Fit views
    map.fitBounds(line.getBounds().pad(0.15));
  };

  // Map Utility Functions
  const handleZoomIn = () => {
    if (activeTab === 'discover' && discoverMapRef.current) {
      discoverMapRef.current.zoomIn();
    } else if (activeTab === 'planner' && plannerMapRef.current) {
      plannerMapRef.current.zoomIn();
    }
  };

  const handleZoomOut = () => {
    if (activeTab === 'discover' && discoverMapRef.current) {
      discoverMapRef.current.zoomOut();
    } else if (activeTab === 'planner' && plannerMapRef.current) {
      plannerMapRef.current.zoomOut();
    }
  };

  const handleRecenter = () => {
    if (activeTab === 'discover' && discoverMapRef.current && selectedTrail) {
      discoverMapRef.current.setView(selectedTrail.trackCoords[0], discoverMapRef.current.getZoom());
    } else if (activeTab === 'planner' && plannerMapRef.current && waypoints.length > 0) {
      plannerMapRef.current.setView([waypoints[0].lat, waypoints[0].lng], plannerMapRef.current.getZoom());
    }
  };

  const handleToggleSOS = () => {
    setSosActive(!sosActive);
    if (!sosActive) {
      alert("⚠️ SOS Emergency Beacon Activated! Broadcasting satellite GPS coordinates to regional rescue coordinators.");
    }
  };

  // ==========================================
  // MAP LIFECYCLE 2: Smart Planner Map
  // ==========================================
  const plannerMarkersRef = useRef([]);
  const plannerPolylineRef = useRef(null);

  useEffect(() => {
    if (activeTab === 'planner' && !plannerMapRef.current) {
      setTimeout(() => {
        const plannerMap = L.map("planner-map-container", { zoomControl: false })
          .setView([37.7326, -119.5587], 11);

        L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
          attribution: '&copy; OpenStreetMap &copy; CartoDB'
        }).addTo(plannerMap);

        plannerMapRef.current = plannerMap;

        // Bind click map handler
        plannerMap.on("click", (e) => {
          const latlng = e.latlng;
          // Simulated height based on coords
          const height = Math.floor(300 + (Math.sin(latlng.lat * 15) + Math.cos(latlng.lng * 15)) * 350 + Math.random()*50);
          
          setWaypoints(prev => {
            const newWp = {
              lat: latlng.lat,
              lng: latlng.lng,
              elevation: Math.max(100, height),
              name: `Point ${prev.length + 1}`
            };
            const updated = [...prev, newWp];
            drawPlannerWaypoints(updated);
            return updated;
          });
        });
      }, 100);
    }
  }, [activeTab]);

  const drawPlannerWaypoints = (wps) => {
    const map = plannerMapRef.current;
    if (!map) return;

    // Clear old layers
    plannerMarkersRef.current.forEach(m => map.removeLayer(m));
    plannerMarkersRef.current = [];
    if (plannerPolylineRef.current) map.removeLayer(plannerPolylineRef.current);
    plannerPolylineRef.current = null;

    // Render Markers
    wps.forEach((wp, idx) => {
      const idxIcon = L.divIcon({
        html: `<div style="background-color:var(--primary-green); color:#fff; width:22px; height:22px; border:2px solid #fff; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:10px; font-weight:700; box-shadow:0 0 8px rgba(0,0,0,0.3);">${idx + 1}</div>`,
        className: '',
        iconSize: [22, 22],
        iconAnchor: [11, 11]
      });

      const m = L.marker([wp.lat, wp.lng], { icon: idxIcon }).addTo(map);
      plannerMarkersRef.current.push(m);
    });

    // Render Polyline
    if (wps.length >= 2) {
      const coords = wps.map(w => [w.lat, w.lng]);
      plannerPolylineRef.current = L.polyline(coords, {
        color: 'var(--primary-green)',
        weight: 5,
        opacity: 0.8
      }).addTo(map);
    }

    // Redraw Canvas elevation trend
    drawElevationChart(wps);
  };

  const drawElevationChart = (wps) => {
    const canvas = elevationCanvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    
    canvas.width = w;
    canvas.height = h;

    ctx.clearRect(0, 0, w, h);

    if (wps.length < 2) {
      ctx.fillStyle = "var(--text-muted)";
      ctx.font = "12px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Elevation trends plot once waypoints are clicked on map.", w / 2, h / 2);
      return;
    }

    const elevs = wps.map(w => w.elevation);
    const minElev = Math.min(...elevs) - 50;
    const maxElev = Math.max(...elevs) + 50;
    const range = maxElev - minElev;

    ctx.beginPath();
    ctx.strokeStyle = "rgba(0, 0, 0, 0.05)";
    ctx.lineWidth = 1;
    for (let i = 1; i < 4; i++) {
      const yGrid = (h / 4) * i;
      ctx.moveTo(0, yGrid);
      ctx.lineTo(w, yGrid);
      ctx.stroke();
    }

    const getX = (idx) => (w / (wps.length - 1)) * idx;
    const getY = (el) => h - ((el - minElev) / range) * (h - 20) - 10;

    ctx.beginPath();
    ctx.moveTo(getX(0), getY(elevs[0]));
    for (let i = 1; i < wps.length; i++) {
      ctx.lineTo(getX(i), getY(elevs[i]));
    }
    ctx.strokeStyle = "var(--primary-green)";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.lineTo(getX(wps.length - 1), h);
    ctx.lineTo(getX(0), h);
    ctx.closePath();

    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "rgba(27, 94, 32, 0.2)");
    grad.addColorStop(1, "rgba(27, 94, 32, 0)");
    ctx.fillStyle = grad;
    ctx.fill();
  };

  const removePlannerWaypoint = (idx) => {
    setWaypoints(prev => {
      const updated = prev.filter((_, i) => i !== idx);
      drawPlannerWaypoints(updated);
      return updated;
    });
  };

  const clearPlanner = () => {
    setWaypoints([]);
    drawPlannerWaypoints([]);
  };

  const getPlannerCalculations = () => {
    if (waypoints.length < 2) return { distance: 0, elevation: 0, duration: "0m", difficulty: "Easy" };

    let totalDist = 0;
    let totalGain = 0;

    for (let i = 1; i < waypoints.length; i++) {
      totalDist += calculateGeodesicDistance(waypoints[i-1].lat, waypoints[i-1].lng, waypoints[i].lat, waypoints[i].lng);
      const diff = waypoints[i].elevation - waypoints[i-1].elevation;
      if (diff > 0) totalGain += diff;
    }

    const baseHrs = totalDist / 4.5;
    const climbHrs = totalGain / 600;
    const estHrs = baseHrs + climbHrs;

    const mins = Math.round(estHrs * 60);
    const duration = mins >= 60 ? Math.floor(mins / 60) + "h " + (mins % 60) + "m" : mins + "m";

    let difficulty = "Easy";
    if (totalDist > 15 || totalGain > 900) difficulty = "Expert";
    else if (totalDist > 8 || totalGain > 450) difficulty = "Challenging";
    else if (totalDist > 4 || totalGain > 200) difficulty = "Moderate";

    return { distance: totalDist, elevation: totalGain, duration, difficulty };
  };

  const saveCustomRoute = () => {
    const calc = getPlannerCalculations();
    if (calc.distance === 0) return;

    const name = prompt("Enter a custom name for this planned trail route:", "Custom Ridge Trail #" + (trails.length + 1));
    if (!name) return;

    const newTrailObj = {
      id: "custom-trail-" + Date.now(),
      name,
      difficulty: calc.difficulty,
      distance: parseFloat(calc.distance.toFixed(1)),
      elevationGain: calc.elevation,
      estDuration: parseFloat((calc.distance / 4.5).toFixed(1)),
      trackCoords: waypoints.map(w => [w.lat, w.lng]),
      rating: 5.0,
      reviews: 1,
      imageUrl: "https://images.unsplash.com/photo-1501555088652-021faa106b9b?w=600&auto=format&fit=crop&q=80",
      description: "Custom plotted path saved in Hiker Smart Planner."
    };

    onSaveTrail([...trails, newTrailObj]);

    // Pathfinder Badge Unlock
    const updatedBadges = badges.map(b => {
      if (b.id === 'badge-pathfinder' && !b.unlocked) {
        return { ...b, unlocked: true, dateUnlocked: new Date().toLocaleDateString() };
      }
      return b;
    });
    onSaveBadges(updatedBadges);

    onAwardXP(400);

    alert(`🗺️ Custom trail saved!\n\nName: ${name}\nDistance: ${calc.distance.toFixed(1)} km\n\nRoute loaded in database search indexes. +400 XP!`);
    clearPlanner();
    setActiveTab('discover');
  };

  // Initial trail load hook
  useEffect(() => {
    if (allTrails.length > 0 && !selectedTrail) {
      if (initialId) {
        const found = allTrails.find(t => t.id === initialId);
        if (found) setSelectedTrail(found);
      } else {
        setSelectedTrail(allTrails[0]);
      }
    }
  }, [allTrails, selectedTrail, initialId]);

  // Filter discovery items
  const filteredDiscoveryTrails = allTrails.filter(trail => {
    if (trail.isDeleted) return false;
    if (trail.status === 'draft') return false;
    const queryMatch = trail.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                       trail.region.toLowerCase().includes(searchQuery.toLowerCase());
    const diffMatch = difficultyFilter === 'all' || trail.difficulty === difficultyFilter;
    return queryMatch && diffMatch;
  });

  // Sort discovery items
  const sortedDiscoveryTrails = [...filteredDiscoveryTrails].sort((a, b) => {
    if (sortBy === 'name') return a.name.localeCompare(b.name);
    if (sortBy === 'distance') return a.distance - b.distance;
    if (sortBy === 'rating') return (b.rating || 5.0) - (a.rating || 5.0);
    return 0;
  });

  const planStats = getPlannerCalculations();

  return (
    <div className="trails-page-container">
      
      {/* Floating Header Tab Navigation */}
      <div className="trails-floating-tabs">
        <button 
          className={`trails-tab-btn ${activeTab === 'discover' ? 'active' : ''}`}
          onClick={() => setActiveTab('discover')}
        >
          <Compass size={16} />
          <span>Discover Map</span>
        </button>

        <button 
          className={`trails-tab-btn ${activeTab === 'planner' ? 'active' : ''}`}
          onClick={() => setActiveTab('planner')}
        >
          <Map size={16} />
          <span>Smart Planner</span>
        </button>
      </div>

      <div className="trails-tab-body">
        
        {/* TAB 1: Discover Fullscreen Map */}
        {activeTab === 'discover' && (
          <div className="fullscreen-map-wrapper">
            
            {/* The Map Background */}
            <div id="discover-map-container" className="map-view-fullscreen"></div>

            {/* Left Floating Search & Filter Panel */}
            <div className="floating-card floating-search-panel glassmorphic-card">
              <div className="search-header-row">
                <span className="floating-title">Discover Backcountry</span>
                <button 
                  className="filter-toggle-btn"
                  onClick={() => setIsFilterExpanded(!isFilterExpanded)}
                >
                  {isFilterExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
              </div>

              <div className="search-input-wrapper">
                <Search size={16} className="search-icon" />
                <input 
                  type="text" 
                  placeholder="Search trails, parks, peaks..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="search-input"
                />
              </div>

              {isFilterExpanded && (
                <div className="collapsible-filters-row animate-fade-in">
                  <div className="filter-group">
                    <label>Difficulty</label>
                    <select 
                      value={difficultyFilter} 
                      onChange={(e) => setDifficultyFilter(e.target.value)}
                      className="filter-select"
                    >
                      <option value="all">All</option>
                      <option value="Easy">Easy</option>
                      <option value="Moderate">Moderate</option>
                      <option value="Challenging">Challenging</option>
                      <option value="Expert">Expert</option>
                    </select>
                  </div>

                  <div className="filter-group">
                    <label>Sort By</label>
                    <select 
                      value={sortBy} 
                      onChange={(e) => setSortBy(e.target.value)}
                      className="filter-select"
                    >
                      <option value="none">Default</option>
                      <option value="name">Name</option>
                      <option value="distance">Length</option>
                      <option value="rating">Rating</option>
                    </select>
                  </div>
                </div>
              )}

              <div className="floating-scroll-list">
                {sortedDiscoveryTrails.map((trail) => (
                  <div 
                    key={trail.id}
                    onClick={() => setSelectedTrail(trail)}
                    className={`compact-trail-card ${selectedTrail?.id === trail.id ? 'active' : ''}`}
                  >
                    <img src={trail.imageUrl} alt={trail.name} />
                    <div className="compact-details">
                      <strong>{trail.name}</strong>
                      <span>📏 {trail.distance} km loop &bull; ★ {trail.rating.toFixed(1)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Floating Details Panel */}
            {selectedTrail && (
              <div className="floating-card floating-details-panel glassmorphic-card animate-fade-in">
                <div className="details-header">
                  <span className="details-region">{selectedTrail.region}</span>
                  <button className="close-details-btn" onClick={() => setSelectedTrail(null)}>
                    <X size={18} />
                  </button>
                </div>

                <div className="details-scrollable-body">
                  <h3 className="details-trail-title">{selectedTrail.name}</h3>
                  <div className="details-badge-row">
                    <span className={`difficulty-badge-pill ${selectedTrail.difficulty.toLowerCase()}`}>
                      {selectedTrail.difficulty}
                    </span>
                    <span className="rating-badge-pill">
                      ★ {selectedTrail.rating.toFixed(1)} ({selectedTrail.reviews} reviews)
                    </span>
                  </div>

                  <p className="details-desc">{selectedTrail.description}</p>

                  <div className="details-specs-grid">
                    <div className="details-spec-box">
                      <span>Length</span>
                      <strong>{selectedTrail.distance} km</strong>
                    </div>
                    <div className="details-spec-box">
                      <span>Elevation Gain</span>
                      <strong>+{selectedTrail.elevationGain} m</strong>
                    </div>
                    <div className="details-spec-box">
                      <span>Est. Duration</span>
                      <strong>{selectedTrail.estDuration} hrs</strong>
                    </div>
                  </div>

                  {/* Permit Info */}
                  {selectedTrailPermit && (
                    <div className="details-permit-box">
                      <div className="permit-header-row">
                        <span>🎟️ Required Wilderness Permit</span>
                      </div>
                      <strong>{selectedTrailPermit.permitName}</strong>
                      <div className="permit-meta">
                        <span>Fee: <strong>${selectedTrailPermit.fee.toFixed(2)}</strong></span>
                        <span className="divider">|</span>
                        <span>Season: <strong>{selectedTrailPermit.season}</strong></span>
                      </div>
                      <p className="permit-notes">{selectedTrailPermit.notes}</p>
                      <a 
                        href={selectedTrailPermit.applicationUrl} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="btn btn-primary btn-sm details-apply-btn"
                      >
                        Apply Online
                      </a>
                    </div>
                  )}

                  {/* Recommended Gear */}
                  <div className="details-gear-section">
                    <span className="section-label">Field Equipment Recommendations</span>
                    <div className="details-gear-list">
                      {getRecommendedGearForTrail(selectedTrail.id, selectedTrail.name).map((gear, idx) => {
                        const targetCategory = gearToCategory(gear);
                        const emoji = getGearEmoji(gear);
                        return (
                          <div 
                            key={idx}
                            className="details-gear-pill"
                            onClick={() => navigate(`/shop?category=${targetCategory}`)}
                          >
                            <span>{emoji} {gear}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Right Map Action HUD Buttons */}
            <div className="floating-map-hud">
              <button onClick={handleZoomIn} className="hud-btn" title="Zoom In">
                <ZoomIn size={18} />
              </button>
              <button onClick={handleZoomOut} className="hud-btn" title="Zoom Out">
                <ZoomOut size={18} />
              </button>
              <button onClick={handleRecenter} className="hud-btn" title="Center on Trail">
                <MapPin size={18} />
              </button>
              <button 
                onClick={handleToggleSOS} 
                className={`hud-btn hud-sos ${sosActive ? 'pulse-sos-active' : ''}`} 
                title="SOS Emergency Beacon"
              >
                <AlertOctagon size={18} />
              </button>
            </div>

          </div>
        )}

        {/* TAB 2: Smart Planner Fullscreen Map */}
        {activeTab === 'planner' && (
          <div className="fullscreen-map-wrapper">
            
            {/* The Map Background */}
            <div id="planner-map-container" className="map-view-fullscreen"></div>

            {/* Left Floating Planner Panel */}
            <div className="floating-card floating-search-panel glassmorphic-card">
              <span className="floating-title">Smart Route Planner</span>
              <p className="floating-subtitle-desc">
                Click points sequentially on the map grid layout to design your custom wilderness route.
              </p>

              <div className="planner-buttons-row">
                <button 
                  onClick={clearPlanner} 
                  disabled={waypoints.length === 0} 
                  className="btn btn-secondary btn-sm"
                  style={{ flex: 1 }}
                >
                  <Trash2 size={14} /> Clear
                </button>
                <button 
                  onClick={saveCustomRoute} 
                  disabled={waypoints.length < 2} 
                  className="btn btn-primary btn-sm"
                  style={{ flex: 1 }}
                >
                  <Save size={14} /> Save Route
                </button>
              </div>

              <div className="planner-waypoint-header">
                <strong>Plotted Waypoints ({waypoints.length})</strong>
                {waypoints.length >= 2 && (
                  <span className={`difficulty-badge-pill ${planStats.difficulty.toLowerCase()}`}>
                    {planStats.difficulty}
                  </span>
                )}
              </div>

              <div className="floating-scroll-list planner-wps-list">
                {waypoints.length === 0 ? (
                  <span className="empty-wps-text">
                    Click points on map to generate route track line.
                  </span>
                ) : (
                  waypoints.map((wp, idx) => (
                    <div className="compact-wp-item" key={idx}>
                      <span className="wp-num">{idx + 1}</span>
                      <div className="wp-meta">
                        <strong>Waypoint {idx + 1}</strong>
                        <span>Elevation: {wp.elevation} m</span>
                      </div>
                      <button className="wp-delete-btn" onClick={() => removePlannerWaypoint(idx)}>
                        <X size={14} />
                      </button>
                    </div>
                  ))
                )}
              </div>

              {/* Plotted Calculations Summary */}
              {waypoints.length >= 2 && (
                <div className="planner-summary-hud animate-fade-in">
                  <div className="summary-row">
                    <span>Plotted Length</span>
                    <strong>{planStats.distance.toFixed(1)} km</strong>
                  </div>
                  <div className="summary-row">
                    <span>Ascent Gain</span>
                    <strong style={{ color: 'var(--warning-orange)' }}>+{planStats.elevation} m</strong>
                  </div>
                  <div className="summary-row">
                    <span>Est. Travel Time</span>
                    <strong style={{ color: 'var(--primary-green)' }}>{planStats.duration}</strong>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Floating Elevation Chart Panel */}
            <div className="floating-elevation-hud glassmorphic-card">
              <div className="elevation-hud-header" onClick={() => setIsElevationExpanded(!isElevationExpanded)}>
                <span>Elevation Profile Chart</span>
                <button className="hud-collapse-btn">
                  {isElevationExpanded ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
                </button>
              </div>
              
              {isElevationExpanded && (
                <div className="elevation-canvas-container animate-fade-in">
                  <canvas ref={elevationCanvasRef}></canvas>
                </div>
              )}
            </div>

            {/* HUD Buttons */}
            <div className="floating-map-hud">
              <button onClick={handleZoomIn} className="hud-btn" title="Zoom In">
                <ZoomIn size={18} />
              </button>
              <button onClick={handleZoomOut} className="hud-btn" title="Zoom Out">
                <ZoomOut size={18} />
              </button>
              <button onClick={handleRecenter} className="hud-btn" title="Center Plotted Route">
                <MapPin size={18} />
              </button>
            </div>

          </div>
        )}

      </div>

    </div>
  );
}
