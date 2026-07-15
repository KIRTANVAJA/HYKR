import React, { useState, useEffect, useRef } from 'react';
import L from 'leaflet';
import { Compass, Search, X, MapPin, Navigation, Calendar, Users, ShieldCheck, Save, Trash2, ArrowRight, TrendingUp, RefreshCw } from 'lucide-react';
import { DEFAULT_GUIDES, DEFAULT_TRAILS } from '../../data/mockData';
import { calculateGeodesicDistance } from '../../utils/helpers';
import { useCMS } from '../../context/CMSContext';
import './RoutePlanner.css';

const presetDestinations = [
  { name: "Emerald Forest Ranger Station", coords: [47.8527, -123.8624], elev: 140 },
  { name: "Cascade Ridge High Peak", coords: [48.7901, -121.7924], elev: 1820 },
  { name: "Yosemite Valley Floor", coords: [37.7326, -119.5587], elev: 1200 },
  { name: "Zermatt Matterhorn Base", coords: [45.9763, 7.6586], elev: 1600 }
];

export default function RoutePlanner({
  user,
  bookings,
  onSaveBookings,
  onAwardXP,
  badges,
  onSaveBadges
}) {
  const { permits, trails } = useCMS();
  const [startPoint, setStartPoint] = useState(null);
  const [destPoint, setDestPoint] = useState(null);
  
  // Search inputs
  const [startSearch, setStartSearch] = useState('');
  const [destSearch, setDestSearch] = useState('');
  const [startSuggestions, setStartSuggestions] = useState([]);
  const [destSuggestions, setDestSuggestions] = useState([]);
  
  // Route details
  const [routeCoords, setRouteCoords] = useState([]);
  const [routeStats, setRouteStats] = useState({
    distance: 0,
    elevationGain: 0,
    estDuration: '0m',
    difficulty: 'Easy'
  });
  const [routingLoading, setRoutingLoading] = useState(false);

  // Form expedition options
  const [expeditionDate, setExpeditionDate] = useState('2026-06-15');
  const [groupSize, setGroupSize] = useState(2);
  const [groupName, setGroupName] = useState('');
  const [selectedGuideId, setSelectedGuideId] = useState(DEFAULT_GUIDES[0]?.id || '');
  const [checklists, setChecklists] = useState({
    firstAid: true,
    waterFilter: true,
    thermalShells: false,
    navigationDevice: false,
    bearSpray: false
  });

  const mapRef = useRef(null);
  const startMarkerRef = useRef(null);
  const destMarkerRef = useRef(null);
  const routePolylineRef = useRef(null);
  const canvasRef = useRef(null);

  // Initialize Map
  useEffect(() => {
    if (!mapRef.current) {
      const map = L.map("planner-map-viewport", { zoomControl: false })
        .setView([47.8527, -123.8624], 9);

      L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; OpenStreetMap'
      }).addTo(map);

      L.control.zoom({ position: 'bottomright' }).addTo(map);
      mapRef.current = map;

      // Allow clicking map to place destination if start is already set
      map.on("click", (e) => {
        const coords = [e.latlng.lat, e.latlng.lng];
        // Calculate mock height based on sin/cos
        const height = Math.max(100, Math.round(200 + Math.sin(coords[0] * 12) * 400 + Math.random() * 50));
        
        setStartPoint(prev => {
          if (!prev) {
            setStartSearch(`${coords[0].toFixed(4)}, ${coords[1].toFixed(4)}`);
            return { name: "Clicked Map Start", coords, elev: height };
          } else {
            setDestPoint(dPrev => {
              setDestSearch(`${coords[0].toFixed(4)}, ${coords[1].toFixed(4)}`);
              return { name: "Clicked Map Destination", coords, elev: height };
            });
            return prev;
          }
        });
      });
    }

    return () => {
      cleanupMap();
    };
  }, []);

  // Recalculate route and redraw polyline when start/destination updates
  useEffect(() => {
    if (startPoint && destPoint) {
      calculateOSRMRoute(startPoint, destPoint);
    } else {
      drawMarkersOnly();
    }
  }, [startPoint, destPoint]);

  const cleanupMap = () => {
    const map = mapRef.current;
    if (map) {
      if (startMarkerRef.current) map.removeLayer(startMarkerRef.current);
      if (destMarkerRef.current) map.removeLayer(destMarkerRef.current);
      if (routePolylineRef.current) map.removeLayer(routePolylineRef.current);
      startMarkerRef.current = null;
      destMarkerRef.current = null;
      routePolylineRef.current = null;
    }
  };

  const drawMarkersOnly = () => {
    const map = mapRef.current;
    if (!map) return;

    if (routePolylineRef.current) {
      map.removeLayer(routePolylineRef.current);
      routePolylineRef.current = null;
    }

    // Update Start
    if (startPoint) {
      if (startMarkerRef.current) map.removeLayer(startMarkerRef.current);
      const startIcon = L.divIcon({
        html: `<div style="background:#1B5E20; width:16px; height:16px; border:3px solid #fff; border-radius:50%; box-shadow:0 0 10px rgba(0,0,0,0.35);"></div>`,
        className: '',
        iconSize: [16, 16],
        iconAnchor: [8, 8]
      });
      startMarkerRef.current = L.marker(startPoint.coords, { icon: startIcon }).addTo(map)
        .bindPopup(`<strong>Start:</strong> ${startPoint.name}`).openPopup();
      map.setView(startPoint.coords, 11);
    } else {
      if (startMarkerRef.current) {
        map.removeLayer(startMarkerRef.current);
        startMarkerRef.current = null;
      }
    }

    // Update Dest
    if (destPoint) {
      if (destMarkerRef.current) map.removeLayer(destMarkerRef.current);
      const destIcon = L.divIcon({
        html: `<div style="background:#D32F2F; width:16px; height:16px; border:3px solid #fff; border-radius:50%; box-shadow:0 0 10px rgba(0,0,0,0.35);"></div>`,
        className: '',
        iconSize: [16, 16],
        iconAnchor: [8, 8]
      });
      destMarkerRef.current = L.marker(destPoint.coords, { icon: destIcon }).addTo(map)
        .bindPopup(`<strong>Destination:</strong> ${destPoint.name}`).openPopup();
      map.setView(destPoint.coords, 11);
    } else {
      if (destMarkerRef.current) {
        map.removeLayer(destMarkerRef.current);
        destMarkerRef.current = null;
      }
    }
  };

  const calculateOSRMRoute = async (start, dest) => {
    const map = mapRef.current;
    if (!map) return;

    setRoutingLoading(true);
    cleanupMap();

    // Re-draw point markers
    const startIcon = L.divIcon({
      html: `<div style="background:#1B5E20; width:16px; height:16px; border:3px solid #fff; border-radius:50%; box-shadow:0 0 10px rgba(0,0,0,0.3);"></div>`,
      className: '',
      iconSize: [16, 16],
      iconAnchor: [8, 8]
    });
    startMarkerRef.current = L.marker(start.coords, { icon: startIcon }).addTo(map);

    const destIcon = L.divIcon({
      html: `<div style="background:#D32F2F; width:16px; height:16px; border:3px solid #fff; border-radius:50%; box-shadow:0 0 10px rgba(0,0,0,0.3);"></div>`,
      className: '',
      iconSize: [16, 16],
      iconAnchor: [8, 8]
    });
    destMarkerRef.current = L.marker(dest.coords, { icon: destIcon }).addTo(map);

    try {
      // OSRM walking route fetch
      const startLngLat = `${start.coords[1]},${start.coords[0]}`;
      const destLngLat = `${dest.coords[1]},${dest.coords[0]}`;
      const response = await fetch(
        `https://router.project-osrm.org/route/v1/foot/${startLngLat};${destLngLat}?overview=full&geometries=geojson`
      );

      if (response.ok) {
        const data = await response.json();
        if (data.routes && data.routes.length > 0) {
          const route = data.routes[0];
          // OSRM GeoJSON coords are [lng, lat]
          const mappedCoords = route.geometry.coordinates.map(pt => [pt[1], pt[0]]);
          setRouteCoords(mappedCoords);

          const distanceKm = route.distance / 1000;
          const calculatedElev = Math.max(80, Math.abs(dest.elev - start.elev) + Math.round(distanceKm * 45));

          const baseHours = distanceKm / 4.2; 
          const totalHours = baseHours + (calculatedElev / 600);
          const totalMins = Math.round(totalHours * 60);
          const durationStr = totalMins >= 60 ? `${Math.floor(totalMins / 60)}h ${totalMins % 60}m` : `${totalMins}m`;

          let diff = "Easy";
          if (distanceKm > 18 || calculatedElev > 1200) diff = "Expert";
          else if (distanceKm > 10 || calculatedElev > 600) diff = "Challenging";
          else if (distanceKm > 5 || calculatedElev > 250) diff = "Moderate";

          setRouteStats({
            distance: distanceKm,
            elevationGain: calculatedElev,
            estDuration: durationStr,
            difficulty: diff
          });

          // Draw Polyline
          routePolylineRef.current = L.polyline(mappedCoords, {
            color: 'var(--primary-green)',
            weight: 5,
            opacity: 0.85
          }).addTo(map);

          map.fitBounds(routePolylineRef.current.getBounds().pad(0.1));
          drawElevationProfile(mappedCoords, start.elev, dest.elev);
          setRoutingLoading(false);
          return;
        }
      }
    } catch (err) {
      console.warn("OSRM foot path routing error, falling back to Geodesic line:", err);
    }

    // FALLBACK: Geodesic direct line route
    const directDist = calculateGeodesicDistance(start.coords[0], start.coords[1], dest.coords[0], dest.coords[1]);
    const mockElev = Math.max(50, Math.abs(dest.elev - start.elev) + 50);
    const mockMins = Math.round(((directDist / 4.0) + (mockElev / 600)) * 60);
    const mockDuration = mockMins >= 60 ? `${Math.floor(mockMins / 60)}h ${mockMins % 60}m` : `${mockMins}m`;
    
    let mockDiff = "Easy";
    if (directDist > 15) mockDiff = "Expert";
    else if (directDist > 8) mockDiff = "Challenging";
    else if (directDist > 4) mockDiff = "Moderate";

    const coordsArray = [start.coords, dest.coords];
    setRouteCoords(coordsArray);
    setRouteStats({
      distance: directDist,
      elevationGain: mockElev,
      estDuration: mockDuration,
      difficulty: mockDiff
    });

    routePolylineRef.current = L.polyline(coordsArray, {
      color: 'var(--warning-orange)',
      weight: 5,
      opacity: 0.8,
      dashArray: '5, 10'
    }).addTo(map);

    map.fitBounds(routePolylineRef.current.getBounds().pad(0.15));
    drawElevationProfile(coordsArray, start.elev, dest.elev);
    setRoutingLoading(false);
  };

  const drawElevationProfile = (coords, startAlt, destAlt) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    canvas.width = w;
    canvas.height = h;

    ctx.clearRect(0, 0, w, h);

    if (coords.length < 2) return;

    // Generate smooth mock elevations along the route
    const length = coords.length;
    const elevations = [];
    const minAlt = Math.min(startAlt, destAlt) - 80;
    const maxAlt = Math.max(startAlt, destAlt) + 120;
    const range = maxAlt - minAlt;

    for (let i = 0; i < length; i++) {
      const pct = i / (length - 1);
      // Linear interpolation + sine noise
      const baseAlt = startAlt + (destAlt - startAlt) * pct;
      const noise = Math.sin(pct * Math.PI * 2.5) * 110 + Math.sin(pct * 12) * 20;
      elevations.push(Math.max(10, baseAlt + noise));
    }

    // Draw Grid Lines
    ctx.strokeStyle = "rgba(0, 0, 0, 0.05)";
    ctx.lineWidth = 1;
    for (let i = 1; i < 4; i++) {
      const yGrid = (h / 4) * i;
      ctx.moveTo(0, yGrid);
      ctx.lineTo(w, yGrid);
      ctx.stroke();
    }

    const getX = (idx) => (w / (length - 1)) * idx;
    const getY = (alt) => h - ((alt - minAlt) / range) * (h - 24) - 12;

    // Build stroke path
    ctx.beginPath();
    ctx.moveTo(getX(0), getY(elevations[0]));
    for (let i = 1; i < length; i++) {
      ctx.lineTo(getX(i), getY(elevations[i]));
    }
    ctx.strokeStyle = "var(--primary-green)";
    ctx.lineWidth = 3;
    ctx.stroke();

    // Fill underneath path with gradient
    ctx.lineTo(getX(length - 1), h);
    ctx.lineTo(getX(0), h);
    ctx.closePath();

    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "rgba(76, 175, 80, 0.2)");
    grad.addColorStop(1, "rgba(76, 175, 80, 0)");
    ctx.fillStyle = grad;
    ctx.fill();

    // Draw start/end texts
    ctx.fillStyle = "var(--text-muted)";
    ctx.font = "bold 9px sans-serif";
    ctx.fillText(`${startAlt}m`, 5, getY(startAlt) - 10);
    ctx.textAlign = "right";
    ctx.fillText(`${destAlt}m`, w - 5, getY(destAlt) - 10);
  };

  const handleSearchNominatim = async (query, type) => {
    if (query.trim().length < 3) return;

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5`,
        { headers: { 'User-Agent': 'HYKR-Hiking-App-Client-v1' } }
      );
      if (response.ok) {
        const data = await response.json();
        const formatted = data.map(item => ({
          name: item.display_name.split(',')[0],
          address: item.display_name.split(',').slice(1, 3).join(',').trim(),
          coords: [parseFloat(item.lat), parseFloat(item.lon)],
          elev: Math.max(100, Math.round(150 + Math.sin(parseFloat(item.lat) * 10) * 500))
        }));

        if (type === 'start') setStartSuggestions(formatted);
        if (type === 'dest') setDestSuggestions(formatted);
      }
    } catch (err) {
      console.warn("Geocoding fetch error:", err);
    }
  };

  const selectPreset = (dest, type) => {
    if (type === 'start') {
      setStartPoint(dest);
      setStartSearch(dest.name);
      setStartSuggestions([]);
    } else {
      setDestPoint(dest);
      setDestSearch(dest.name);
      setDestSuggestions([]);
    }
  };

  const clearPlanner = () => {
    setStartPoint(null);
    setDestPoint(null);
    setStartSearch('');
    setDestSearch('');
    setRouteCoords([]);
    setRouteStats({
      distance: 0,
      elevationGain: 0,
      estDuration: '0m',
      difficulty: 'Easy'
    });
    cleanupMap();
    if (canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  const handleSaveExpedition = (e) => {
    e.preventDefault();
    if (!startPoint || !destPoint || routeStats.distance === 0) {
      alert("Please select both a Start Point and Destination on the map first.");
      return;
    }

    const expeditionName = groupName.trim() || `Trek from ${startPoint.name} to ${destPoint.name}`;
    const guideObj = DEFAULT_GUIDES.find(g => g.id === selectedGuideId) || DEFAULT_GUIDES[0];

    const newBooking = {
      id: `booking-exp-${Date.now()}`,
      trailName: `${startPoint.name} ➔ ${destPoint.name}`,
      guideName: guideObj.name,
      departureDate: expeditionDate,
      durationDays: Math.ceil(routeStats.distance / 12), // 1 day per 12km average walking speed limits
      groupSize: parseInt(groupSize),
      groupName: expeditionName
    };

    onSaveBookings([...bookings, newBooking]);

    // Pathfinder badge check
    let badgeChanged = false;
    const updatedBadges = badges.map(badge => {
      if (badge.id === 'badge-pathfinder' && !badge.unlocked) {
        badgeChanged = true;
        return { ...badge, unlocked: true, dateUnlocked: new Date().toLocaleDateString() };
      }
      return badge;
    });

    if (badgeChanged) {
      onSaveBadges(updatedBadges);
    }

    onAwardXP(400);

    alert(`🗺️ Expedition Scheduled!\n\nName: ${expeditionName}\nGuide Sherpa: ${guideObj.name}\nDeparture: ${expeditionDate}\nDistance: ${routeStats.distance.toFixed(1)} km\n\n+400 XP awarded and loaded inside your Dashboard Planner!`);
    
    // reset form
    setGroupName('');
    clearPlanner();
  };

  // Match permit based on selected start/end points
  const getMatchingPermit = () => {
    if (!startPoint && !destPoint) return null;
    const sName = startPoint?.name?.toLowerCase() || '';
    const dName = destPoint?.name?.toLowerCase() || '';

    const matchedTrail = trails.find(t => {
      const tName = t.name.toLowerCase();
      if (tName.includes(sName) || sName.includes(tName)) return true;
      if (tName.includes(dName) || dName.includes(tName)) return true;
      
      if (t.trackCoords && t.trackCoords.length > 0) {
        const startCoord = t.trackCoords[0];
        const endCoord = t.trackCoords[t.trackCoords.length - 1];
        if (startPoint) {
          const distStart = calculateGeodesicDistance(startPoint.coords[0], startPoint.coords[1], startCoord[0], startCoord[1]);
          if (distStart < 3.0) return true;
        }
        if (destPoint) {
          const distEnd = calculateGeodesicDistance(destPoint.coords[0], destPoint.coords[1], endCoord[0], endCoord[1]);
          if (distEnd < 3.0) return true;
        }
      }
      return false;
    });

    if (matchedTrail) {
      return permits.find(p => p.trailId === matchedTrail.id);
    }
    return null;
  };

  const activePermit = getMatchingPermit();

  return (
    <div className="route-planner-page container animate-fade-in">
      
      {/* Search inputs and Presets */}
      <div className="planner-header-grid">
        
        {/* Start Point Card */}
        <div className="hykr-card" style={{ padding: '16px' }}>
          <h3 style={{ fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--primary-green)' }}>
            <MapPin size={16} /> Start Point
          </h3>
          <div style={{ position: 'relative', marginTop: '8px' }}>
            <input 
              type="text" 
              className="form-control"
              style={{ fontSize: '0.85rem' }}
              value={startSearch}
              placeholder="Search or select presets..."
              onChange={(e) => {
                setStartSearch(e.target.value);
                handleSearchNominatim(e.target.value, 'start');
              }}
            />
            {startSuggestions.length > 0 && (
              <ul className="planner-suggestions">
                {startSuggestions.map((s, idx) => (
                  <li key={idx} onClick={() => selectPreset(s, 'start')}>
                    <strong>{s.name}</strong> <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>({s.elev}m)</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="presets-row" style={{ marginTop: '8px', display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
            {presetDestinations.slice(0, 3).map((p, idx) => (
              <button key={idx} className="btn btn-secondary" style={{ fontSize: '0.7rem', padding: '4px 8px' }} onClick={() => selectPreset(p, 'start')}>
                {p.name.split(' ')[0]}
              </button>
            ))}
          </div>
        </div>

        {/* Destination Point Card */}
        <div className="hykr-card" style={{ padding: '16px' }}>
          <h3 style={{ fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--danger-red)' }}>
            <Navigation size={16} /> Destination Peak / Campsite
          </h3>
          <div style={{ position: 'relative', marginTop: '8px' }}>
            <input 
              type="text" 
              className="form-control"
              style={{ fontSize: '0.85rem' }}
              value={destSearch}
              placeholder="Search or click map viewport..."
              onChange={(e) => {
                setDestSearch(e.target.value);
                handleSearchNominatim(e.target.value, 'dest');
              }}
            />
            {destSuggestions.length > 0 && (
              <ul className="planner-suggestions">
                {destSuggestions.map((s, idx) => (
                  <li key={idx} onClick={() => selectPreset(s, 'dest')}>
                    <strong>{s.name}</strong> <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>({s.elev}m)</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="presets-row" style={{ marginTop: '8px', display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
            {presetDestinations.slice(1, 4).map((p, idx) => (
              <button key={idx} className="btn btn-secondary" style={{ fontSize: '0.7rem', padding: '4px 8px' }} onClick={() => selectPreset(p, 'dest')}>
                {p.name.split(' ')[0]}
              </button>
            ))}
          </div>
        </div>

      </div>

      {/* Main Map Split and Form Scheduler Layout */}
      <div className="planner-layout-grid">
        
        {/* Left Side: Map and Elevation Profile */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="planner-map-wrapper">
            {routingLoading && (
              <div style={{ position: 'absolute', top: '16px', right: '16px', backgroundColor: 'var(--white)', padding: '6px 12px', border: '1.5px solid var(--border-color)', borderRadius: '8px', zIndex: 1000, display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', fontWeight: 600 }}>
                <RefreshCw size={14} className="pulse" />
                <span>Computing OSRM Trail...</span>
              </div>
            )}
            <div id="planner-map-viewport" style={{ width: '100%', height: '100%', borderRadius: '16px' }}></div>
          </div>

          {/* Elevation Profile Visualizer */}
          <div className="hykr-card elevation-panel" style={{ padding: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <h4 style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <TrendingUp size={14} /> Elevation Trail Slope Profile
              </h4>
              {routeStats.distance > 0 && <span className="badge badge-easy" style={{ fontSize: '0.65rem' }}>Diff: {routeStats.difficulty}</span>}
            </div>
            <div className="elevation-canvas-box" style={{ height: '120px' }}>
              <canvas ref={canvasRef} style={{ width: '100%', height: '100%' }}></canvas>
            </div>
          </div>
        </div>

        {/* Right Side: Route Statistics & Expedition Scheduler */}
        <div className="planner-expedition-card hykr-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '1.15rem' }}>Plan Specifications</h3>
            {(startPoint || destPoint) && (
              <button onClick={clearPlanner} className="btn btn-secondary" style={{ padding: '6px 10px', fontSize: '0.75rem', gap: '4px' }}>
                <Trash2 size={12} /> Clear Points
              </button>
            )}
          </div>

          {/* Realtime Statistics Summary */}
          <div className="planner-stats-box">
            <div className="stat-unit">
              <span>Planned Distance</span>
              <strong>{routeStats.distance.toFixed(1)} km</strong>
            </div>
            <div className="stat-unit">
              <span>Vertical Climb</span>
              <strong>+{routeStats.elevationGain} m</strong>
            </div>
            <div className="stat-unit">
              <span>Hiking Duration</span>
              <strong>{routeStats.estDuration}</strong>
            </div>
          </div>

          {/* Route Connection summary list */}
          {startPoint && destPoint && (
            <div className="route-details-feed" style={{ display: 'flex', flexDirection: 'column', gap: '4px', backgroundColor: 'var(--bg-light)', padding: '10px', borderRadius: '8px', fontSize: '0.75rem' }}>
              <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--primary-green)' }}></div>
                <strong>START:</strong> <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{startPoint.name}</span>
              </div>
              <div style={{ height: '12px', borderLeft: '1.5px dashed var(--border-color)', marginLeft: '3px' }}></div>
              <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--danger-red)' }}></div>
                <strong>DESTINATION:</strong> <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{destPoint.name}</span>
              </div>
            </div>
          )}

          {/* Permits check alert */}
          {activePermit && (
            <div style={{
              backgroundColor: 'rgba(27, 94, 32, 0.03)',
              border: '1.5px solid var(--primary-green)',
              borderRadius: '8px',
              padding: '12px',
              fontSize: '0.78rem',
              lineHeight: '1.4'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 'bold', color: 'var(--primary-green)', marginBottom: '3px' }}>
                <span>🎟️ Active Permit Required</span>
              </div>
              <div style={{ fontWeight: '700', marginBottom: '2px', color: 'var(--text-dark)' }}>{activePermit.permitName}</div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.72rem', marginBottom: '4px' }}>
                <span>Fee: <strong>${activePermit.fee.toFixed(2)}</strong></span>
                <span style={{ margin: '0 6px', color: 'var(--border-color)' }}>|</span>
                <span>Season: <strong>{activePermit.season}</strong></span>
              </div>
              {activePermit.notes && <p style={{ margin: '0 0 6px 0', fontSize: '0.7rem', color: 'var(--text-muted)' }}>{activePermit.notes}</p>}
              <a 
                href={activePermit.applicationUrl} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="btn btn-primary" 
                style={{ display: 'inline-flex', padding: '3px 8px', fontSize: '0.68rem', width: 'auto', textDecoration: 'none', color: 'white', fontWeight: '600' }}
              >
                Apply Online
              </a>
            </div>
          )}

          {/* Expedition Scheduling form */}
          <form onSubmit={handleSaveExpedition} style={{ display: 'flex', flexDirection: 'column', gap: '10px', flexGrow: 1 }}>
            
            <div className="form-group">
              <label className="form-label" style={{ fontSize: '0.7rem' }}>Expedition Title / Group Name</label>
              <input 
                type="text" 
                className="form-control" 
                style={{ fontSize: '0.8rem', padding: '6px 10px' }}
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                placeholder="e.g. Cascade Summer Summit Walk"
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div className="form-group">
                <label className="form-label" style={{ fontSize: '0.7rem' }}>Departure Date</label>
                <input 
                  type="date" 
                  className="form-control" 
                  style={{ fontSize: '0.8rem', padding: '6px' }}
                  value={expeditionDate}
                  onChange={(e) => setExpeditionDate(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" style={{ fontSize: '0.7rem' }}>Hikers Group Size</label>
                <input 
                  type="number" 
                  min="1" 
                  max="20"
                  className="form-control" 
                  style={{ fontSize: '0.8rem', padding: '6px' }}
                  value={groupSize}
                  onChange={(e) => setGroupSize(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" style={{ fontSize: '0.7rem' }}>Secure a GuideSherpa</label>
              <select 
                className="form-control" 
                style={{ fontSize: '0.8rem', padding: '6px 10px' }}
                value={selectedGuideId}
                onChange={(e) => setSelectedGuideId(e.target.value)}
              >
                {DEFAULT_GUIDES.map(g => (
                  <option key={g.id} value={g.id}>{g.name} ({g.specialty})</option>
                ))}
              </select>
            </div>

            {/* Gear checklist */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <span className="form-label" style={{ fontSize: '0.7rem' }}>Essential Safety Equipment Checklist</span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', fontSize: '0.72rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                  <input type="checkbox" checked={checklists.firstAid} onChange={(e) => setChecklists(prev => ({ ...prev, firstAid: e.target.checked }))} />
                  <span>First Aid Survival Kit</span>
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                  <input type="checkbox" checked={checklists.waterFilter} onChange={(e) => setChecklists(prev => ({ ...prev, waterFilter: e.target.checked }))} />
                  <span>Wilderness Water Filter</span>
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                  <input type="checkbox" checked={checklists.thermalShells} onChange={(e) => setChecklists(prev => ({ ...prev, thermalShells: e.target.checked }))} />
                  <span>Thermal Layer Wind Shells</span>
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                  <input type="checkbox" checked={checklists.navigationDevice} onChange={(e) => setChecklists(prev => ({ ...prev, navigationDevice: e.target.checked }))} />
                  <span>GPS Receiver / Offline Compass</span>
                </label>
              </div>
            </div>

            <button 
              type="submit" 
              className="btn btn-primary" 
              style={{ width: '100%', padding: '10px', gap: '8px', marginTop: 'auto', fontSize: '0.85rem' }}
              disabled={!startPoint || !destPoint || routingLoading}
            >
              <Save size={14} /> Schedule Upcoming Expedition
            </button>

          </form>

        </div>

      </div>

    </div>
  );
}

// Inline OSRM Autocompletion styling helper
const style = document.createElement('style');
style.innerHTML = `
.planner-suggestions {
  position: absolute;
  top: 100%;
  left: 0;
  width: 100%;
  background: white;
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius);
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
  z-index: 1000;
  max-height: 180px;
  overflow-y: auto;
  list-style: none;
  padding: 4px 0;
  margin: 2px 0 0 0;
}
.planner-suggestions li {
  padding: 8px 12px;
  cursor: pointer;
  font-size: 0.8rem;
  border-bottom: 1px solid var(--border-color);
}
.planner-suggestions li:last-child {
  border-bottom: none;
}
.planner-suggestions li:hover {
  background-color: var(--bg-light);
}
`;
document.head.appendChild(style);
