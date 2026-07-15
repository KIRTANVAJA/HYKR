import React, { useState, useEffect, useRef } from 'react';
import L from 'leaflet';
import { 
  Compass, Search, X, Navigation, TrendingUp, AlertTriangle, Activity, 
  Tent, MapPin, HeartPulse, Shield, Droplet, Mountain, RefreshCw, 
  Play, Square, RotateCcw, Save, ShieldAlert, Layers, Maximize, 
  ChevronLeft, ChevronRight, Check, Award, Plus
} from 'lucide-react';
import { DEFAULT_TRAILS } from '../../data/mockData';
import { calculateGeodesicDistance } from '../../utils/helpers';
import './GPSTracking.css';

// Nearby Search Categories
const categories = [
  { id: 'trails', label: 'Hiking Trails', query: 'hiking trail', icon: Navigation, color: '#1B5E20' },
  { id: 'mountains', label: 'Mountains', query: 'mountain peak', icon: Mountain, color: '#4E342E' },
  { id: 'campsites', label: 'Campsites', query: 'campsite', icon: Tent, color: '#D4AF37' },
  { id: 'villages', label: 'Villages', query: 'village', icon: MapPin, color: '#EF6C00' },
  { id: 'hospitals', label: 'Hospitals', query: 'hospital', icon: HeartPulse, color: '#D32F2F' },
  { id: 'emergency', label: 'Emergency Services', query: 'rescue station', icon: Shield, color: '#B71C1C' },
  { id: 'water', label: 'Water Sources', query: 'drinking water', icon: Droplet, color: '#1E88E5' }
];

// Leaflet user marker icon
const markerIcons = {
  user: L.divIcon({
    html: `<div style="background:#ACFF2F; width:18px; height:18px; border:3px solid #0A0D0B; border-radius:50%; box-shadow:0 0 15px rgba(172,255,47,0.85);" class="pulse-sos-active"></div>`,
    className: '',
    iconSize: [18, 18],
    iconAnchor: [9, 9]
  }),
  tracking: L.divIcon({
    html: `<div style="background:#FF9500; width:18px; height:18px; border:3px solid #0A0D0B; border-radius:50%; box-shadow:0 0 15px rgba(255,149,0,0.85);" class="pulse-sos-active"></div>`,
    className: '',
    iconSize: [18, 18],
    iconAnchor: [9, 9]
  }),
  startPin: L.divIcon({
    html: `<div style="background:#ACFF2F; width:12px; height:12px; border:2px solid #0A0D0B; border-radius:50%; box-shadow:0 0 8px rgba(0,0,0,0.6);"></div>`,
    className: '',
    iconSize: [12, 12],
    iconAnchor: [6, 6]
  }),
  endPin: L.divIcon({
    html: `<div style="background:#FF3B30; width:12px; height:12px; border:2px solid #0A0D0B; border-radius:50%; box-shadow:0 0 8px rgba(0,0,0,0.6);"></div>`,
    className: '',
    iconSize: [12, 12],
    iconAnchor: [6, 6]
  })
};

// Map Layer Tile Providers Configuration
const TILE_LAYERS = {
  streets: {
    url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    attribution: '&copy; OpenStreetMap &copy; CartoDB'
  },
  topo: {
    url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenTopoMap'
  },
  satellite: {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Esri, Maxar'
  }
};


export default function GPSTracking({ 
  user, 
  completedHikes, 
  onCompleteHike, 
  onAwardXP, 
  badges, 
  onSaveBadges,
  settings 
}) {
  const [activeTab, setActiveTab] = useState('explore'); // 'explore' | 'track'
  const [userCoords, setUserCoords] = useState(null);
  const [searchCenter, setSearchCenter] = useState(null); 
  const [gpsPermissionState, setGpsPermissionState] = useState('prompt'); 
  const [gpsError, setGpsError] = useState(null);

  // Redesign Layout States
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [activeLayer, setActiveLayer] = useState('streets'); // 'streets' | 'topo' | 'satellite'
  const [showLayerMenu, setShowLayerMenu] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activeRoute, setActiveRoute] = useState(null);

  // Explorer Tab States
  const [searchRadius, setSearchRadius] = useState(10); 
  const [activeCategory, setActiveCategory] = useState('trails');
  const [nearbyPlaces, setNearbyPlaces] = useState([]);
  const [placesLoading, setPlacesLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);

  // Live GPS Tracker Tab States
  const [isTracking, setIsTracking] = useState(false);
  const [useSimulator, setUseSimulator] = useState(true);
  const [selectedSimTrailId, setSelectedSimTrailId] = useState(DEFAULT_TRAILS[0]?.id || '');
  const [enableSafetyCheckin, setEnableSafetyCheckin] = useState(false);
  const [trackedCoords, setTrackedCoords] = useState([]);
  const [trackStats, setTrackStats] = useState({
    distance: 0, // km
    duration: 0, // seconds
    currentSpeed: 0, // km/h
    elevationGain: 0, // m
    currentElevation: 0 // m
  });
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [customHikeName, setCustomHikeName] = useState('');
  const [hikeNotes, setHikeNotes] = useState('');

  const mapRef = useRef(null);
  const userMarkerRef = useRef(null);
  const searchMarkerRef = useRef(null);
  const resultMarkersRef = useRef([]);
  const activeRoutePolylineRef = useRef(null);

  // Live tracking maps element refs
  const trackingUserMarkerRef = useRef(null);
  const trackingPolylineRef = useRef(null);
  const simStartMarkerRef = useRef(null);
  const simEndMarkerRef = useRef(null);

  // Watch ID & Intervals
  const watchIdRef = useRef(null);
  const timerIntervalRef = useRef(null);
  const simIntervalRef = useRef(null);

  // Helper to format duration
  const formatTime = (totalSeconds) => {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Safe cleanup of map layers
  const cleanupMapLayers = () => {
    const map = mapRef.current;
    if (map) {
      if (userMarkerRef.current) {
        map.removeLayer(userMarkerRef.current);
        userMarkerRef.current = null;
      }
      if (searchMarkerRef.current) {
        map.removeLayer(searchMarkerRef.current);
        searchMarkerRef.current = null;
      }
      if (resultMarkersRef.current) {
        resultMarkersRef.current.forEach(m => map.removeLayer(m));
        resultMarkersRef.current = [];
      }
      if (trackingUserMarkerRef.current) {
        map.removeLayer(trackingUserMarkerRef.current);
        trackingUserMarkerRef.current = null;
      }
      if (trackingPolylineRef.current) {
        map.removeLayer(trackingPolylineRef.current);
        trackingPolylineRef.current = null;
      }
      if (simStartMarkerRef.current) {
        map.removeLayer(simStartMarkerRef.current);
        simStartMarkerRef.current = null;
      }
      if (simEndMarkerRef.current) {
        map.removeLayer(simEndMarkerRef.current);
        simEndMarkerRef.current = null;
      }
      if (activeRoutePolylineRef.current) {
        map.removeLayer(activeRoutePolylineRef.current);
        activeRoutePolylineRef.current = null;
      }
    }
  };


  // Stop tracking helper
  const stopAllIntervals = () => {
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    if (simIntervalRef.current) clearInterval(simIntervalRef.current);
    if (watchIdRef.current !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
  };

  const requestLocationOnLoad = () => {
    if (!navigator.geolocation) {
      setGpsPermissionState('denied');
      setGpsError("Browser does not support Geolocation. Loading Yosemite fallback.");
      loadDefaultCenter();
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsPermissionState('granted');
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const coords = [lat, lng];
        setUserCoords(coords);
        setSearchCenter(coords);

        const map = mapRef.current;
        if (map) {
          map.setView(coords, 13);
          if (userMarkerRef.current) map.removeLayer(userMarkerRef.current);
          userMarkerRef.current = L.marker(coords, { icon: markerIcons.user }).addTo(map);
        }
      },
      (err) => {
        console.warn("Location prompt denied/failed:", err);
        setGpsPermissionState('denied');
        setGpsError("GPS Location Permission Denied. Showing Yosemite Valley fallback.");
        loadDefaultCenter();
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }
    );
  };

  const loadDefaultCenter = () => {
    const fallbackCoords = [37.7326, -119.5587]; 
    setSearchCenter(fallbackCoords);
    const map = mapRef.current;
    if (map) {
      map.setView(fallbackCoords, 13);
      if (userMarkerRef.current) map.removeLayer(userMarkerRef.current);
      userMarkerRef.current = L.marker(fallbackCoords, { icon: markerIcons.user }).addTo(map);
    }
  };

  // Nearby Nominatim API POI fetching
  const fetchNearbyPlaces = async (lat, lng, radiusKm, categoryId) => {
    const category = categories.find(c => c.id === categoryId);
    if (!category) return;

    setPlacesLoading(true);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(category.query)}&lat=${lat}&lon=${lng}&addressdetails=1&limit=40`,
        { headers: { 'User-Agent': 'HYKR-Hiking-App-Client-v1' } }
      );
      if (response.ok) {
        const data = await response.json();
        
        const mapped = data.map((item) => {
          const itemLat = parseFloat(item.lat);
          const itemLon = parseFloat(item.lon);
          const dist = calculateGeodesicDistance(lat, lng, itemLat, itemLon);

          const isEmergency = categoryId === 'hospitals' || categoryId === 'emergency';
          const speed = isEmergency ? 50 : 4.5;
          const timeMins = Math.round((dist / speed) * 60);

          const name = item.display_name.split(',')[0];
          const restAddress = item.display_name.split(',').slice(1).join(',').trim();

          return {
            id: item.place_id || `${itemLat}-${itemLon}`,
            name: name,
            address: restAddress || item.display_name,
            lat: itemLat,
            lng: itemLon,
            distance: dist,
            travelTime: timeMins,
            travelMode: isEmergency ? 'drive' : 'hike',
            categoryName: category.label
          };
        });

        const filtered = mapped
          .filter(item => item.distance <= radiusKm)
          .sort((a, b) => a.distance - b.distance);

        setNearbyPlaces(filtered);
        drawPlaceMarkers(filtered, category);
      }
    } catch (err) {
      console.error("Error loading nearby locations:", err);
      setGpsError("Could not retrieve nearby results. Check connection.");
    } finally {
      setPlacesLoading(false);
    }
  };

  const drawPlaceMarkers = (places, category) => {
    const map = mapRef.current;
    if (!map) return;

    if (resultMarkersRef.current) {
      resultMarkersRef.current.forEach(m => map.removeLayer(m));
    }
    resultMarkersRef.current = [];

    places.forEach((place) => {
      const pinIcon = L.divIcon({
        html: `<div style="background:${category.color}; width:16px; height:16px; border:2.5px solid #fff; border-radius:50%; box-shadow:0 2px 8px rgba(0,0,0,0.3);"></div>`,
        className: '',
        iconSize: [16, 16],
        iconAnchor: [8, 8]
      });

      const marker = L.marker([place.lat, place.lng], { icon: pinIcon })
        .addTo(map)
        .bindPopup(`
          <div style="font-family:var(--font-sans); font-size:0.8rem; line-height:1.4; min-width: 160px;">
            <strong style="font-size:0.85rem; color:var(--text-dark);">${place.name}</strong><br/>
            <span style="color:var(--text-muted); font-size: 0.75rem;">${place.address}</span><br/>
            <div style="margin-top:6px; font-weight:700; display:flex; gap:8px;">
              <span>📍 ${place.distance.toFixed(1)} km away</span>
              <span style="color:var(--primary-green);">⏱️ ${formatTravelTime(place.travelTime)} ${place.travelMode}</span>
            </div>
          </div>
        `);

      resultMarkersRef.current.push(marker);
    });
  };

  const fetchSuggestions = async (query) => {
    setSearchLoading(true);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5&addressdetails=1`,
        { headers: { 'User-Agent': 'HYKR-Hiking-App-Client-v1' } }
      );
      if (response.ok) {
        const data = await response.json();
        const formatted = data.map((item) => {
          const name = item.display_name.split(',')[0];
          const address = item.display_name.split(',').slice(1).join(',').trim();
          return {
            name,
            address,
            lat: parseFloat(item.lat),
            lng: parseFloat(item.lon),
            country: item.address?.country || '',
            state: item.address?.state || item.address?.region || ''
          };
        });
        setSuggestions(formatted);
      }
    } catch (err) {
      console.warn("Location query search error:", err);
    } finally {
      setSearchLoading(false);
    }
  };

  const selectSuggestion = (location) => {
    setSelectedLocation(location);
    setSuggestions([]);
    setSearchQuery(location.name);

    const map = mapRef.current;
    if (map) {
      map.setView([location.lat, location.lng], 13);
      
      if (searchMarkerRef.current) {
        map.removeLayer(searchMarkerRef.current);
      }
      
      const searchIcon = L.divIcon({
        html: `<div style="background:var(--danger-red); width:18px; height:18px; border:3.5px solid #fff; border-radius:50%; box-shadow:0 0 15px rgba(211,47,47,0.85);"></div>`,
        className: '',
        iconSize: [18, 18],
        iconAnchor: [9, 9]
      });
      
      searchMarkerRef.current = L.marker([location.lat, location.lng], { icon: searchIcon })
        .addTo(map)
        .bindPopup(`<strong>${location.name}</strong><br/>${location.address}`)
        .openPopup();
    }

    setSearchCenter([location.lat, location.lng]);
  };

  // OSRM Path Directions drawer
  const getDirections = async (destLat, destLng, destName) => {
    const start = userCoords || searchCenter;
    if (!start) return;

    setSearchLoading(true);
    try {
      // Fetch foot/walking route from OSRM
      const url = `https://router.project-osrm.org/route/v1/foot/${start[1]},${start[0]};${destLng},${destLat}?overview=full&geometries=geojson`;
      const response = await fetch(url);
      if (response.ok) {
        const data = await response.json();
        if (data.routes && data.routes.length > 0) {
          const route = data.routes[0];
          const geometry = route.geometry.coordinates; // array of [lng, lat]
          const latLngs = geometry.map(coord => [coord[1], coord[0]]);

          const map = mapRef.current;
          if (map) {
            // Remove previous active route layer
            if (activeRoutePolylineRef.current) {
              map.removeLayer(activeRoutePolylineRef.current);
            }

            // Draw OSRM route path
            const polyline = L.polyline(latLngs, {
              color: 'var(--primary-green)',
              weight: 5,
              opacity: 0.85,
              lineCap: 'round',
              lineJoin: 'round'
            }).addTo(map);

            activeRoutePolylineRef.current = polyline;

            // Fit route inside screen
            map.fitBounds(polyline.getBounds(), { padding: [50, 50] });

            // Set state route specs
            setActiveRoute({
              name: destName,
              distance: route.distance / 1000, // km
              duration: route.duration / 60, // minutes
              coords: [destLat, destLng]
            });
          }
        } else {
          alert("Could not compute hiking trail directions to this location.");
        }
      }
    } catch (err) {
      console.error("OSRM Route request error:", err);
      alert("Error contacting route planner. Drawing straight line fallback.");
      drawStraightLineRoute(start, [destLat, destLng], destName);
    } finally {
      setSearchLoading(false);
    }
  };

  const drawStraightLineRoute = (start, end, destName) => {
    const map = mapRef.current;
    if (!map) return;

    if (activeRoutePolylineRef.current) {
      map.removeLayer(activeRoutePolylineRef.current);
    }

    const polyline = L.polyline([start, end], {
      color: 'var(--warning-orange)',
      weight: 5,
      opacity: 0.8,
      dashArray: '5, 10'
    }).addTo(map);

    activeRoutePolylineRef.current = polyline;
    map.fitBounds(polyline.getBounds(), { padding: [40, 40] });

    const dist = calculateGeodesicDistance(start[0], start[1], end[0], end[1]);
    setActiveRoute({
      name: destName,
      distance: dist,
      duration: (dist / 4.5) * 60, // mins at hike pace
      coords: end
    });
  };

  const handleClearRoute = () => {
    setActiveRoute(null);
    if (activeRoutePolylineRef.current && mapRef.current) {
      mapRef.current.removeLayer(activeRoutePolylineRef.current);
      activeRoutePolylineRef.current = null;
    }
  };

  const clearSearch = () => {
    setSearchQuery('');
    setSuggestions([]);
    setSelectedLocation(null);
    handleClearRoute();
    if (searchMarkerRef.current && mapRef.current) {
      mapRef.current.removeLayer(searchMarkerRef.current);
      searchMarkerRef.current = null;
    }
    setSearchCenter(userCoords || [37.7326, -119.5587]);
  };

  const handleRecenter = () => {
    setSearchQuery('');
    setSuggestions([]);
    setSelectedLocation(null);
    handleClearRoute();
    if (searchMarkerRef.current && mapRef.current) {
      mapRef.current.removeLayer(searchMarkerRef.current);
      searchMarkerRef.current = null;
    }

    if (userCoords) {
      setSearchCenter(userCoords);
      const map = mapRef.current;
      if (map) {
        map.setView(userCoords, 14);
        if (userMarkerRef.current) map.removeLayer(userMarkerRef.current);
        userMarkerRef.current = L.marker(userCoords, { icon: markerIcons.user }).addTo(map);
      }
    } else {
      requestLocationOnLoad();
    }
  };

  const formatTravelTime = (mins) => {
    if (mins < 60) return `${mins}m`;
    return `${Math.floor(mins / 60)}h ${mins % 60}m`;
  };

  const handleToggleFullscreen = () => {
    const mapElement = document.getElementById("gps-map-container");
    if (!mapElement) return;

    if (!document.fullscreenElement) {
      mapElement.requestFullscreen()
        .then(() => setIsFullscreen(true))
        .catch(err => console.error(err));
    } else {
      document.exitFullscreen()
        .then(() => setIsFullscreen(false));
    }
  };

  const handleZoomIn = () => {
    if (mapRef.current) mapRef.current.zoomIn();
  };

  const handleZoomOut = () => {
    if (mapRef.current) mapRef.current.zoomOut();
  };

  // ========================================================
  // LIVE GPS TRACKING & SIMULATION ENGINE
  // ========================================================
  
  const handleStartTracking = () => {
    cleanupMapLayers();
    stopAllIntervals();
    handleClearRoute();

    setIsTracking(true);
    setTrackedCoords([]);
    setTrackStats({
      distance: 0,
      duration: 0,
      currentSpeed: 0,
      elevationGain: 0,
      currentElevation: 0
    });

    const map = mapRef.current;
    if (!map) return;

    // Start active clock timer
    timerIntervalRef.current = setInterval(() => {
      setTrackStats(prev => ({
        ...prev,
        duration: prev.duration + 1
      }));
    }, 1000);

    if (useSimulator) {
      // 1. SIMULATION MODE
      const trail = DEFAULT_TRAILS.find(t => t.id === selectedSimTrailId) || DEFAULT_TRAILS[0];
      setCustomHikeName(trail.name);
      
      if (trail.trackCoords && trail.trackCoords.length > 0) {
        // Render trail start/end flags on map
        simStartMarkerRef.current = L.marker(trail.trackCoords[0], { icon: markerIcons.startPin })
          .addTo(map).bindPopup("Simulation Start");
        simEndMarkerRef.current = L.marker(trail.trackCoords[trail.trackCoords.length - 1], { icon: markerIcons.endPin })
          .addTo(map).bindPopup("Simulation End Summit");

        map.setView(trail.trackCoords[0], 14);

        // Polyline init
        trackingPolylineRef.current = L.polyline([], {
          color: 'var(--accent-gold)',
          weight: 6,
          opacity: 0.9,
          dashArray: '5, 10'
        }).addTo(map);

        trackingUserMarkerRef.current = L.marker(trail.trackCoords[0], { icon: markerIcons.tracking }).addTo(map);

        let currentIndex = 0;
        let cumulativeDistance = 0;
        let cumulativeElevationGain = 0;
        let lastElevation = Math.max(100, Math.round(120 + Math.sin(0) * 40));

        const simPoints = trail.trackCoords;

        simIntervalRef.current = setInterval(() => {
          if (currentIndex >= simPoints.length) {
            // Auto complete simulation
            handleStopTracking();
            return;
          }

          const point = simPoints[currentIndex];
          
          // Calculate distance addition
          if (currentIndex > 0) {
            const prevPoint = simPoints[currentIndex - 1];
            const distSegment = calculateGeodesicDistance(prevPoint[0], prevPoint[1], point[0], point[1]);
            cumulativeDistance += distSegment;
          }

          // Mock elevation gain progression
          const pct = currentIndex / simPoints.length;
          const currentAlt = Math.max(100, Math.round((trail.elevationGain * pct) + Math.sin(currentIndex) * 20 + 200));
          if (currentIndex > 0) {
            const diff = currentAlt - lastElevation;
            if (diff > 0) cumulativeElevationGain += diff;
          }
          lastElevation = currentAlt;

          // Mock speed
          const speed = parseFloat((4.0 + Math.random() * 1.5).toFixed(1));

          // Save state coordinates list
          setTrackedCoords(prev => {
            const newList = [...prev, point];
            if (trackingPolylineRef.current) {
              trackingPolylineRef.current.setLatLngs(newList);
            }
            if (trackingUserMarkerRef.current) {
              trackingUserMarkerRef.current.setLatLng(point);
            }
            return newList;
          });

          // Update real-time stats
          setTrackStats(prev => ({
            ...prev,
            distance: cumulativeDistance,
            currentSpeed: speed,
            elevationGain: cumulativeElevationGain,
            currentElevation: currentAlt
          }));

          // Keep map centered on walking simulator cursor
          map.panTo(point);

          currentIndex++;
        }, 1200);
      }
    } else {
      // 2. REAL WEB GPS GEOLOCATION
      setCustomHikeName(`GPS Backcountry Hike #${completedHikes.length + 1}`);
      if (!navigator.geolocation) {
        alert("GPS not supported on your browser device. Switch to Simulation mode.");
        setIsTracking(false);
        return;
      }

      trackingPolylineRef.current = L.polyline([], {
        color: 'var(--primary-green)',
        weight: 6,
        opacity: 0.95
      }).addTo(map);

      let lastLoc = null;
      let totalDist = 0;
      let totalElevGain = 0;
      let lastAlt = null;

      watchIdRef.current = navigator.geolocation.watchPosition(
        (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          const point = [lat, lng];

          // Compute distance segment
          if (lastLoc) {
            const segDist = calculateGeodesicDistance(lastLoc[0], lastLoc[1], lat, lng);
            if (segDist > 0.005) { // filter micro GPS jitter
              totalDist += segDist;
            }
          }
          lastLoc = point;

          // Altitude calculations
          const currentAlt = pos.coords.altitude !== null ? Math.round(pos.coords.altitude) : 150;
          if (lastAlt !== null) {
            const diff = currentAlt - lastAlt;
            if (diff > 0) totalElevGain += diff;
          }
          lastAlt = currentAlt;

          // Speed calculation (sensor speed converts from m/s to km/h)
          const speed = pos.coords.speed !== null ? parseFloat((pos.coords.speed * 3.6).toFixed(1)) : 4.5;

          setTrackedCoords(prev => {
            const newList = [...prev, point];
            if (trackingPolylineRef.current) {
              trackingPolylineRef.current.setLatLngs(newList);
            }
            if (trackingUserMarkerRef.current) {
              trackingUserMarkerRef.current.setLatLng(point);
            } else {
              trackingUserMarkerRef.current = L.marker(point, { icon: markerIcons.tracking }).addTo(map);
            }
            return newList;
          });

          setTrackStats(prev => ({
            ...prev,
            distance: totalDist,
            currentSpeed: speed,
            elevationGain: totalElevGain,
            currentElevation: currentAlt
          }));

          map.setView(point, 15);
        },
        (err) => {
          console.error("GPS Watch Sensor failure:", err);
          setGpsError(`Sensor Error: ${err.message}`);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    }
  };

  const handleStopTracking = () => {
    stopAllIntervals();
    setIsTracking(false);

    if (trackStats.distance > 0.01) {
      setShowSaveModal(true);
    } else {
      alert("Hike distance too small to record. Resetting.");
      handleResetTracking();
    }
  };

  const handleResetTracking = () => {
    stopAllIntervals();
    setIsTracking(false);
    setTrackedCoords([]);
    setTrackStats({
      distance: 0,
      duration: 0,
      currentSpeed: 0,
      elevationGain: 0,
      currentElevation: 0
    });
    cleanupMapLayers();
    loadDefaultCenter();
  };

  const handleSaveTrackedHike = () => {
    if (!customHikeName.trim()) return;

    const completedObj = {
      id: `hike-log-${Date.now()}`,
      trailName: customHikeName,
      trailId: selectedSimTrailId || 'trail-1',
      distance: parseFloat(trackStats.distance.toFixed(2)),
      elevationGain: trackStats.elevationGain,
      duration: trackStats.duration,
      date: new Date().toLocaleDateString(),
      dateCompleted: new Date().toLocaleDateString(),
      notes: hikeNotes,
      simulated: useSimulator,
      coordsCount: trackedCoords.length
    };

    onCompleteHike([...completedHikes, completedObj]);

    // XP calculation: 200 base XP + 100 XP per km + 0.5 XP per meter elevation
    const xpGained = Math.round(200 + trackStats.distance * 100 + trackStats.elevationGain * 0.5);
    onAwardXP(xpGained);

    // Achievements & Badge triggers
    let badgeListChanged = false;
    const updatedBadges = badges.map((badge) => {
      // First step badge
      if (badge.id === 'badge-first-step' && !badge.unlocked) {
        badgeListChanged = true;
        return { ...badge, unlocked: true, dateUnlocked: new Date().toLocaleDateString() };
      }
      // Safety checkin badge
      if (badge.id === 'badge-safety-guru' && enableSafetyCheckin && !badge.unlocked) {
        badgeListChanged = true;
        return { ...badge, unlocked: true, dateUnlocked: new Date().toLocaleDateString() };
      }
      // Peak Conquered badge
      if (badge.id === 'badge-mountain-summit' && !badge.unlocked) {
        const isHighPeak = trackStats.elevationGain > 500 || trackStats.distance > 10;
        if (isHighPeak) {
          badgeListChanged = true;
          return { ...badge, unlocked: true, dateUnlocked: new Date().toLocaleDateString() };
        }
      }
      return badge;
    });

    if (badgeListChanged) {
      onSaveBadges(updatedBadges);
    }

    alert(`🏔️ Hike Saved Successfully!\n\nLogged: ${customHikeName}\nDistance: ${trackStats.distance.toFixed(2)} km\nTime: ${formatTime(trackStats.duration)}\nXP Awarded: +${xpGained} XP!`);
    
    // Clear and return to explore
    setShowSaveModal(false);
    setHikeNotes('');
    handleResetTracking();
    setActiveTab('explore');
  };

  // Initialize Map
  useEffect(() => {
    if (!mapRef.current) {
      const map = L.map("gps-map-container", { zoomControl: false })
        .setView([37.7326, -119.5587], 12); 

      const config = TILE_LAYERS[activeLayer];
      L.tileLayer(config.url, { attribution: config.attribution }).addTo(map);
      mapRef.current = map;
      
      // Invalidate layout metrics on mount to avoid partial tile loading
      setTimeout(() => {
        map.invalidateSize();
      }, 300);
    }

    requestLocationOnLoad();

    // Fullscreen exit listeners
    const onFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
      if (mapRef.current) {
        setTimeout(() => mapRef.current.invalidateSize(), 250);
      }
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);

    return () => {
      cleanupMapLayers();
      if (watchIdRef.current) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
      stopAllIntervals();
      document.removeEventListener('fullscreenchange', onFullscreenChange);
      
      // De-initialize and destroy Leaflet Map instance
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // Update Tile Layers when state changes
  useEffect(() => {
    const map = mapRef.current;
    if (map) {
      map.eachLayer((layer) => {
        if (layer instanceof L.TileLayer) {
          map.removeLayer(layer);
        }
      });
      const config = TILE_LAYERS[activeLayer];
      L.tileLayer(config.url, { attribution: config.attribution }).addTo(map);
    }
  }, [activeLayer]);

  // Fetch nearby POIs automatically when active state triggers
  useEffect(() => {
    if (activeTab === 'explore' && searchCenter) {
      fetchNearbyPlaces(searchCenter[0], searchCenter[1], searchRadius, activeCategory);
    }
  }, [searchRadius, activeCategory, searchCenter, activeTab]);

  // Debounce search box
  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      if (searchQuery.trim().length >= 3) {
        fetchSuggestions(searchQuery);
      } else {
        setSuggestions([]);
      }
    }, 450);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);

  return (
    <div className="gps-tracking-page animate-fade-in">
      
      {/* 1. TOP FLOATING HUD STATISTICS PANEL (Slides down when active tracking) */}
      {isTracking && (
        <div className="gps-floating-hud">
          <div className="hud-metric">
            <span className="hud-label">Distance</span>
            <span className="hud-val">{trackStats.distance.toFixed(2)} km</span>
          </div>
          <div className="hud-divider"></div>
          <div className="hud-metric">
            <span className="hud-label">Duration</span>
            <span className="hud-val">{formatTime(trackStats.duration)}</span>
          </div>
          <div className="hud-divider"></div>
          <div className="hud-metric">
            <span className="hud-label">Elevation Gain</span>
            <span className="hud-val">+{trackStats.elevationGain} m</span>
          </div>
          <div className="hud-divider"></div>
          <div className="hud-metric">
            <span className="hud-label">Pace Speed</span>
            <span className="hud-val">{trackStats.currentSpeed.toFixed(1)} km/h</span>
          </div>
          <div className="hud-divider"></div>
          <div className="hud-metric">
            <span className="hud-label">Avg Heart Rate</span>
            <span className="hud-val" style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--danger-red)' }}>
              <HeartPulse size={14} className="pulse" />
              <span>{isTracking ? Math.round(110 + Math.sin(trackStats.duration) * 12) : '--'} bpm</span>
            </span>
          </div>
        </div>
      )}

      {/* 2. FLOATING CONTROLLER DRAWER (Left Side, 380px wide) */}
      <aside className={`gps-sidebar ${isSidebarCollapsed ? 'collapsed' : ''}`}>
        
        {/* Toggle Slide Drawer Button */}
        <button 
          className="gps-sidebar-toggle-handle" 
          onClick={() => {
            setIsSidebarCollapsed(!isSidebarCollapsed);
            setTimeout(() => {
              if (mapRef.current) mapRef.current.invalidateSize();
            }, 350);
          }}
          title={isSidebarCollapsed ? "Expand panel" : "Collapse panel"}
        >
          {isSidebarCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>

        {/* Brand Header */}
        <div className="gps-sidebar-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Compass size={20} style={{ color: 'var(--primary-green)' }} />
            <h2 style={{ fontSize: '1.15rem', fontFamily: 'var(--font-display)', margin: 0 }}>HYKR GPS Navigator</h2>
          </div>
          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Interactive Outdoor Command Center</span>
        </div>

        {/* Explorer / Tracking Tab Switcher */}
        <div className="gps-sidebar-tabs">
          <button 
            className={`sidebar-tab ${activeTab === 'explore' ? 'active' : ''}`}
            onClick={() => {
              handleResetTracking();
              setActiveTab('explore');
            }}
          >
            Explorer Map
          </button>
          <button 
            className={`sidebar-tab ${activeTab === 'track' ? 'active' : ''}`}
            onClick={() => setActiveTab('track')}
          >
            Live Tracking
          </button>
        </div>

        {/* Scrollable Contents Pane */}
        <div className="gps-sidebar-content">
          
          {/* TAB 1: POI EXPLORER */}
          {activeTab === 'explore' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              
              {/* Worldwide Address Search Box */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <span className="form-label" style={{ fontSize: '0.72rem' }}>Worldwide Address Search</span>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <Search size={16} style={{ position: 'absolute', left: '12px', color: 'var(--text-muted)' }} />
                  <input 
                    type="text" 
                    className="form-control" 
                    style={{ paddingLeft: '34px', paddingRight: searchQuery ? '30px' : '10px', height: '38px', fontSize: '0.8rem' }}
                    placeholder="Search cities, summits, campsites..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  {searchQuery && (
                    <button onClick={clearSearch} style={{ position: 'absolute', right: '10px', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                      <X size={14} />
                    </button>
                  )}
                </div>

                {/* Search Suggestion Box */}
                {suggestions.length > 0 && (
                  <ul className="gps-search-suggestions">
                    {suggestions.map((item, idx) => (
                      <li key={idx} onClick={() => selectSuggestion(item)}>
                        <strong style={{ display: 'block', color: 'var(--text-dark)' }}>{item.name}</strong>
                        <span style={{ display: 'block', fontSize: '0.7rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.address}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Proximity Search Radius */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <span className="form-label" style={{ fontSize: '0.72rem' }}>Discovery Proximity Radius</span>
                <div className="gps-radius-grid">
                  {[5, 10, 25, 50, 100].map((r) => (
                    <button
                      key={r}
                      onClick={() => setSearchRadius(r)}
                      className={`radius-btn ${searchRadius === r ? 'active' : ''}`}
                    >
                      {r}km
                    </button>
                  ))}
                </div>
              </div>

              {/* Categorized POI Grids */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <span className="form-label" style={{ fontSize: '0.72rem' }}>Nearby Categories Map</span>
                <div className="gps-category-grid">
                  {categories.map((c) => {
                    const IconComp = c.icon;
                    const isActive = activeCategory === c.id;
                    return (
                      <button
                        key={c.id}
                        onClick={() => setActiveCategory(c.id)}
                        className={`category-pill ${isActive ? 'active' : ''}`}
                      >
                        <IconComp size={12} style={{ color: isActive ? 'var(--white)' : c.color }} />
                        <span>{c.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Active Route Details Preview */}
              {activeRoute && (
                <div className="gps-route-preview-box">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(27,94,32,0.1)', paddingBottom: '6px', marginBottom: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--primary-green)' }}>
                      <Activity size={14} className="pulse" />
                      <strong style={{ fontSize: '0.8rem' }}>Active Walking Route</strong>
                    </div>
                    <button onClick={handleClearRoute} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center' }} title="Clear route">
                      <X size={14} />
                    </button>
                  </div>
                  <strong style={{ fontSize: '0.82rem', color: 'var(--text-dark)', display: 'block', marginBottom: '4px' }}>To: {activeRoute.name}</strong>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', fontSize: '0.78rem' }}>
                    <div>🗺️ distance: <strong>{activeRoute.distance.toFixed(2)} km</strong></div>
                    <div>⏱️ Est. Time: <strong>{formatTravelTime(Math.round(activeRoute.duration))}</strong></div>
                  </div>
                </div>
              )}

              {/* Nearby Search Matches Results List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flexGrow: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="form-label" style={{ fontSize: '0.72rem' }}>Nearby Discoveries</span>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 'bold' }}>{nearbyPlaces.length} Matches</span>
                </div>

                {placesLoading ? (
                  <div style={{ textAlign: 'center', padding: '30px 0', fontSize: '0.78rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                    <RefreshCw size={14} className="pulse" />
                    <span>Searching Nominatim Database...</span>
                  </div>
                ) : nearbyPlaces.length === 0 ? (
                  <div style={{ textAlign: 'center', border: '2px dashed var(--border-color)', padding: '20px', borderRadius: '10px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    No backcountry markers found in the selected radius bias. Try increasing proximity range.
                  </div>
                ) : (
                  <div className="gps-results-list">
                    {nearbyPlaces.map((place) => (
                      <div
                        key={place.id}
                        className="gps-place-card"
                        onClick={() => {
                          const map = mapRef.current;
                          if (map) {
                            map.setView([place.lat, place.lng], 15);
                            const marker = resultMarkersRef.current.find(m => m.getLatLng().lat === place.lat && m.getLatLng().lng === place.lng);
                            if (marker) marker.openPopup();
                          }
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '6px' }}>
                          <strong style={{ fontSize: '0.8rem', color: 'var(--text-dark)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '180px' }}>
                            {place.name}
                          </strong>
                          <span style={{ fontSize: '0.68rem', backgroundColor: 'var(--bg-light)', padding: '2px 6px', borderRadius: '10px', color: 'var(--text-muted)', fontWeight: '600' }}>
                            {place.distance.toFixed(1)} km
                          </span>
                        </div>
                        <p style={{ fontSize: '0.68rem', color: 'var(--text-muted)', margin: '2px 0 6px 0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {place.address}
                        </p>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '6px' }}>
                          <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>⏱️ Walk: {formatTravelTime(place.travelTime)}</span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              getDirections(place.lat, place.lng, place.name);
                            }}
                            className="btn btn-primary"
                            style={{ padding: '3px 8px', fontSize: '0.68rem', height: 'auto', display: 'flex', gap: '4px', alignItems: 'center' }}
                          >
                            <Navigation size={10} />
                            <span>Draw Route</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          )}

          {/* TAB 2: LIVE TRACK & SIMULATOR */}
          {activeTab === 'track' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', lineHeight: '1.4', margin: 0 }}>
                Record your real-world path coordinates or select a curated trail route to run a physical simulator loop.
              </p>

              {gpsError && (
                <div style={{ display: 'flex', gap: '8px', backgroundColor: 'rgba(211, 47, 47, 0.05)', border: '1px solid rgba(211, 47, 47, 0.15)', padding: '10px', borderRadius: '8px', color: 'var(--danger-red)', fontSize: '0.75rem' }}>
                  <AlertTriangle size={14} style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span>{gpsError}</span>
                </div>
              )}

              {/* Sensor source selection */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <span className="form-label" style={{ fontSize: '0.72rem' }}>Receiver Source</span>
                <div style={{ display: 'flex', gap: '4px' }}>
                  <button 
                    disabled={isTracking}
                    onClick={() => setUseSimulator(true)}
                    className={`radius-btn ${useSimulator ? 'active' : ''}`}
                    style={{ flex: 1 }}
                  >
                    Simulate Trail
                  </button>
                  <button 
                    disabled={isTracking}
                    onClick={() => setUseSimulator(false)}
                    className={`radius-btn ${!useSimulator ? 'active' : ''}`}
                    style={{ flex: 1 }}
                  >
                    GPS Device
                  </button>
                </div>
              </div>

              {/* Simulation trail picker */}
              {useSimulator && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <span className="form-label" style={{ fontSize: '0.72rem' }}>Select Curated Trail Simulator</span>
                  <select 
                    disabled={isTracking}
                    className="form-control"
                    style={{ fontSize: '0.8rem', padding: '8px 10px', height: '36px' }}
                    value={selectedSimTrailId}
                    onChange={(e) => setSelectedSimTrailId(e.target.value)}
                  >
                    {DEFAULT_TRAILS.map((t) => (
                      <option key={t.id} value={t.id}>{t.name} ({t.distance} km)</option>
                    ))}
                  </select>
                </div>
              )}

              {/* Active Emergency Backup */}
              <div style={{ backgroundColor: 'var(--light-green)', border: '1px solid var(--border-focus)', borderRadius: '10px', padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary-green)' }}>
                  <input 
                    type="checkbox" 
                    disabled={isTracking} 
                    checked={enableSafetyCheckin}
                    onChange={(e) => setEnableSafetyCheckin(e.target.checked)}
                    style={{ width: '14px', height: '14px', cursor: 'pointer' }}
                  />
                  <span>Emergency SOS Check-in Backup</span>
                </label>
                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginLeft: '22px', lineHeight: '1.3' }}>
                  Broadcaster will trigger emergency services automatically if GPS connectivity drops. Unlocks the <strong>Safety Guru</strong> badge.
                </span>
              </div>

              {/* Action buttons */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px' }}>
                {!isTracking ? (
                  <button onClick={handleStartTracking} className="btn btn-primary" style={{ width: '100%', gap: '8px', padding: '12px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                    <Play size={16} />
                    <span>Start Recording Trail</span>
                  </button>
                ) : (
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button onClick={handleStopTracking} className="btn btn-danger" style={{ flex: 1, gap: '6px', padding: '12px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                      <Square size={12} />
                      <span>Stop Track</span>
                    </button>
                    <button onClick={handleResetTracking} className="btn btn-secondary" style={{ flex: 1, gap: '6px', padding: '12px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                      <RotateCcw size={12} />
                      <span>Cancel</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Stats overview if tracking active */}
              {trackedCoords.length > 0 && (
                <div className="gps-live-stats-box">
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '6px' }}>
                    <span>Plotted Coordinates:</span>
                    <strong>{trackedCoords.length} Points</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '6px', paddingTop: '6px' }}>
                    <span>Active Elevation:</span>
                    <strong>{trackStats.currentElevation} m</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '6px' }}>
                    <span>Telemetry status:</span>
                    <strong style={{ color: isTracking ? 'var(--primary-green)' : 'inherit' }}>
                      {isTracking ? '📡 TRANSMITTING' : '⏸️ SUSPENDED'}
                    </strong>
                  </div>
                </div>
              )}

            </div>
          )}

        </div>
      </aside>

      {/* 3. INTERACTIVE FLOATING ACTION BUTTONS (Right Side of Map) */}
      <div className="gps-floating-controls">
        
        {/* Recenter Button */}
        <button className="control-btn" onClick={handleRecenter} title="Lock current GPS position">
          <Compass size={18} />
        </button>

        {/* Zoom In */}
        <button className="control-btn" onClick={handleZoomIn} title="Zoom In">
          <Plus size={18} />
        </button>

        {/* Zoom Out */}
        <button className="control-btn" onClick={handleZoomOut} title="Zoom Out">
          <RotateCcw size={18} style={{ transform: 'rotate(90deg)' }} />
        </button>

        {/* Map Layers Toggles */}
        <div style={{ position: 'relative' }}>
          <button className="control-btn" onClick={() => setShowLayerMenu(!showLayerMenu)} title="Switch map layers">
            <Layers size={18} />
          </button>
          
          {showLayerMenu && (
            <div className="gps-layer-menu">
              <div className="layer-menu-title">Select Map Style</div>
              <button 
                className={`layer-option ${activeLayer === 'streets' ? 'active' : ''}`}
                onClick={() => { setActiveLayer('streets'); setShowLayerMenu(false); }}
              >
                🛣️ Streets Vector
              </button>
              <button 
                className={`layer-option ${activeLayer === 'topo' ? 'active' : ''}`}
                onClick={() => { setActiveLayer('topo'); setShowLayerMenu(false); }}
              >
                🏔️ Topographic Terrain
              </button>
              <button 
                className={`layer-option ${activeLayer === 'satellite' ? 'active' : ''}`}
                onClick={() => { setActiveLayer('satellite'); setShowLayerMenu(false); }}
              >
                🌍 Satellite Aerial
              </button>
            </div>
          )}
        </div>

        {/* Fullscreen Toggle */}
        <button className="control-btn" onClick={handleToggleFullscreen} title="Toggle fullscreen view">
          <Maximize size={18} />
        </button>

        {/* Glowing SOS Distress Beacon Button */}
        <button 
          className="control-btn pulse-sos-active" 
          style={{ backgroundColor: 'var(--danger-red)', color: 'var(--white)', border: 'none' }}
          onClick={() => {
            if (window.confirm("⚠️ ACTIVATE SOS RESCUE BEACON?\n\nThis will broadcast your active coordinates directly to search and rescue dispatch teams!")) {
              const currentLoc = userCoords || searchCenter || [37.7326, -119.5587];
              const sosObj = {
                id: `sos-${Date.now()}`,
                userName: user ? user.name : "Alex Thorne",
                userPhone: user ? user.phone : "+1 (555) 392-0192",
                bloodType: user ? user.bloodType : "O-Positive",
                medicalNotes: user ? user.medicalNotes : "Penicillin allergy. Carries asthma inhaler.",
                coords: currentLoc,
                dateTriggered: new Date().toLocaleString(),
                status: "active",
                timeline: [
                  { time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), note: "Emergency SOS broadcast triggered from GPS maps page." }
                ]
              };
              
              const currentRequests = JSON.parse(localStorage.getItem('global_sos_requests') || '[]');
              localStorage.setItem('global_sos_requests', JSON.stringify([sosObj, ...currentRequests]));
              alert("🚨 Distress beacon active! Rescue team is dispatching to coordinates. Avoid relocating if possible.");
            }
          }}
          title="EMERGENCY SOS BROADCAST"
        >
          <ShieldAlert size={18} />
        </button>

      </div>

      {/* 4. LEAFLET INTERACTIVE MAP TARGET WRAPPER */}
      <div id="gps-map-container" className={isFullscreen ? 'fullscreen' : ''}></div>

      {/* 5. EXPEDITION COMPLETION SAVE MODAL */}
      {showSaveModal && (
        <div className="admin-modal-backdrop" onClick={() => { setShowSaveModal(false); handleResetTracking(); }}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '400px' }}>
            
            <div className="admin-modal-header" style={{ color: 'var(--primary-green)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Award size={20} style={{ color: 'var(--accent-gold)' }} />
                <h3>Log Expedition Journey</h3>
              </div>
            </div>
            
            <form onSubmit={(e) => { e.preventDefault(); handleSaveTrackedHike(); }} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: '1.4', margin: 0 }}>
                Expedition complete! Log this adventure record to save completed statistics and stamps inside your Trek Passport book.
              </p>

              <div className="form-group">
                <label className="form-label">Adventure Hiked Name</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={customHikeName}
                  onChange={(e) => setCustomHikeName(e.target.value)}
                  placeholder="Name your journey..."
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Scenery & Trail Safety Stories</label>
                <textarea 
                  className="form-control" 
                  rows="3"
                  value={hikeNotes}
                  onChange={(e) => setHikeNotes(e.target.value)}
                  placeholder="Note terrain hazards, water sources, or campsite spots..."
                ></textarea>
              </div>

              <div className="admin-modal-footer">
                <button 
                  type="button" 
                  onClick={() => { setShowSaveModal(false); handleResetTracking(); }} 
                  className="btn btn-secondary"
                >
                  Discard logs
                </button>
                <button type="submit" className="btn btn-primary">
                  Record to Passport
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}
