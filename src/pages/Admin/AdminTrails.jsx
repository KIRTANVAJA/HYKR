import React, { useState, useEffect } from 'react';
import { 
  Search, Plus, Edit2, Trash2, MapPin, Check, X, Info, 
  Star, RotateCcw, FileText, Globe, AlertTriangle, Map, PlusCircle, Compass 
} from 'lucide-react';
import { useCMS } from '../../context/CMSContext';
import { DEFAULT_CAMPSITES } from '../../data/mockData';
import './Admin.css';

// Helper for location storage (consistent with CMS prefixing)
function getLocationsFromStorage() {
  try {
    const prefixed = localStorage.getItem('hykr_react_global_locations');
    if (prefixed !== null) return JSON.parse(prefixed);
    const plain = localStorage.getItem('global_locations');
    if (plain !== null) return JSON.parse(plain);
  } catch (e) {
    console.warn("Failed to read global_locations", e);
  }
  
  // Seed fallback
  return [
    ...DEFAULT_CAMPSITES.map(c => ({
      id: c.id,
      name: c.name,
      category: 'Campsite',
      coords: c.coords,
      amenities: c.amenities ? c.amenities.join(', ') : '',
      capacity: c.capacity,
      trailId: c.trailId,
      permitRequired: c.permitRequired
    })),
    {
      id: "loc-hosp-1",
      name: "St. Jude Backcountry Emergency Clinic",
      category: "Hospital",
      coords: [47.8821, -123.8112],
      amenities: "24/7 Heli-pad, Burn Unit, Fracture Specialist, Emergency Responders",
      capacity: "15 emergency beds",
      trailId: "trail-1",
      permitRequired: false
    },
    {
      id: "loc-village-1",
      name: "Sol Duc Hot Springs Outpost",
      category: "Village",
      coords: [47.9701, -123.8344],
      amenities: "General Store, Wi-Fi, Hot Springs, Ranger Station, Gear Rentals",
      capacity: "Pop. 140",
      trailId: "trail-1",
      permitRequired: false
    },
    {
      id: "loc-water-1",
      name: "Glacier Ridge Spring Source",
      category: "Water Source",
      coords: [48.7885, -121.7960],
      amenities: "Pure Glacial Runoff, Needs filtration, High-flow rate year-round",
      capacity: "Unlimited flow",
      trailId: "trail-2",
      permitRequired: false
    },
    {
      id: "loc-shelter-1",
      name: "Mt. Baker High Alpine Emergency Cabin",
      category: "Emergency Shelter",
      coords: [48.7901, -121.7924],
      amenities: "Wood Stove, Dry Rations, Sleeping bags, Radio transceiver",
      capacity: "8 people",
      trailId: "trail-2",
      permitRequired: false
    }
  ];
}

export default function AdminTrails() {
  const { 
    trails, addTrail, updateTrail, deleteTrail, restoreTrail, applyBulkAction,
    permits, addPermit, updatePermit, deletePermit,
    announcements, addAnnouncement, updateAnnouncement, deleteAnnouncement
  } = useCMS();

  // Tab State
  const [activeTab, setActiveTab] = useState('all'); // 'all', 'add', 'permits', 'campsites', 'safety'

  // --- Sub-State: Trails Catalog ---
  const [listTab, setListTab] = useState('active'); // 'active', 'trash'
  const [trailSearch, setTrailSearch] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [selectedTrailIds, setSelectedTrailIds] = useState([]);
  const [trailBulkAction, setTrailBulkAction] = useState('');

  // Form State: Add/Edit Trail
  const [editingTrail, setEditingTrail] = useState(null);
  const [trailFormData, setTrailFormData] = useState({
    name: '',
    region: '',
    difficulty: 'Moderate',
    distance: '',
    elevationGain: '',
    estDuration: '',
    description: '',
    imageUrl: '',
    startCoords: '',
    trackCoords: '',
    status: 'published',
    isFeatured: false
  });

  // --- Sub-State: Permits ---
  const [permitSearch, setPermitSearch] = useState('');
  const [isPermitFormOpen, setIsPermitFormOpen] = useState(false);
  const [editingPermit, setEditingPermit] = useState(null);
  const [permitFormData, setPermitFormData] = useState({
    trailId: '',
    permitName: '',
    fee: '10.00',
    season: 'Year-round',
    applicationUrl: 'https://www.recreation.gov',
    notes: ''
  });

  // --- Sub-State: Campsite Locations ---
  const [locations, setLocations] = useState(() => getLocationsFromStorage());
  const [locationSearch, setLocationSearch] = useState('');
  const [locationCatFilter, setLocationCatFilter] = useState('all');
  const [isLocationFormOpen, setIsLocationFormOpen] = useState(false);
  const [editingLocation, setEditingLocation] = useState(null);
  const [locationFormData, setLocationFormData] = useState({
    name: '',
    category: 'Campsite',
    coords: '',
    amenities: '',
    capacity: '',
    trailId: '',
    permitRequired: false
  });

  // Save locations back to storage helper
  const saveLocations = (updated) => {
    localStorage.setItem('hykr_react_global_locations', JSON.stringify(updated));
    localStorage.setItem('global_locations', JSON.stringify(updated));
    setLocations(updated);
  };

  // --- Sub-State: Safety Alerts ---
  const [safetySearch, setSafetySearch] = useState('');
  const [isSafetyFormOpen, setIsSafetyFormOpen] = useState(false);
  const [safetyFormData, setSafetyFormData] = useState({
    title: '',
    type: 'Safety Alert',
    content: '',
    active: true
  });

  // Default permit/location trail mapping bindings
  useEffect(() => {
    if (trails.length > 0) {
      if (!permitFormData.trailId) {
        setPermitFormData(prev => ({ ...prev, trailId: trails[0].id }));
      }
      if (!locationFormData.trailId) {
        setLocationFormData(prev => ({ ...prev, trailId: trails[0].id }));
      }
    }
  }, [trails, permitFormData.trailId, locationFormData.trailId]);

  // --- Trail Action Handlers ---
  const handleOpenAddTrail = () => {
    setEditingTrail(null);
    setTrailFormData({
      name: '',
      region: '',
      difficulty: 'Moderate',
      distance: '5.0',
      elevationGain: '300',
      estDuration: '2.0',
      description: '',
      imageUrl: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600&auto=format&fit=crop&q=80',
      startCoords: '47.8527, -123.8624',
      trackCoords: '',
      status: 'published',
      isFeatured: false
    });
    setActiveTab('add');
  };

  const handleOpenEditTrail = (trail) => {
    setEditingTrail(trail);
    setTrailFormData({
      name: trail.name,
      region: trail.region,
      difficulty: trail.difficulty,
      distance: trail.distance.toString(),
      elevationGain: trail.elevationGain.toString(),
      estDuration: trail.estDuration.toString(),
      description: trail.description,
      imageUrl: trail.imageUrl,
      startCoords: trail.startCoords ? trail.startCoords.join(', ') : '',
      trackCoords: trail.trackCoords ? trail.trackCoords.map(c => c.join(', ')).join('\n') : '',
      status: trail.status || 'published',
      isFeatured: !!trail.isFeatured
    });
    setActiveTab('add');
  };

  const handleClearTrailForm = () => {
    setEditingTrail(null);
    setTrailFormData({
      name: '',
      region: '',
      difficulty: 'Moderate',
      distance: '',
      elevationGain: '',
      estDuration: '',
      description: '',
      imageUrl: '',
      startCoords: '',
      trackCoords: '',
      status: 'published',
      isFeatured: false
    });
  };

  const handleDeleteTrail = (trailId, hard = false) => {
    const confirmMsg = hard 
      ? "⚠️ PERMANENT DELETE: Remove this trail permanently? All logs linked to it will experience stamp errors!"
      : "Move this trail to the CMS Trash? (Soft Delete)";

    if (window.confirm(confirmMsg)) {
      deleteTrail(trailId, hard);
      setSelectedTrailIds(prev => prev.filter(x => x !== trailId));
    }
  };

  const handleRestoreTrail = (trailId) => {
    restoreTrail(trailId);
    alert("Trail restored to active catalog.");
  };

  const handleTrailSubmit = (e) => {
    e.preventDefault();

    let parsedStartCoords = [47.8, -122.3];
    if (trailFormData.startCoords) {
      parsedStartCoords = trailFormData.startCoords.split(',').map(c => parseFloat(c.trim()));
    }

    let parsedTrack = [];
    if (trailFormData.trackCoords) {
      parsedTrack = trailFormData.trackCoords.split('\n').map(line => {
        const parts = line.split(',').map(p => parseFloat(p.trim()));
        return parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1]) ? parts : null;
      }).filter(Boolean);
    }

    if (parsedTrack.length === 0) {
      parsedTrack = [
        parsedStartCoords,
        [parsedStartCoords[0] + 0.002, parsedStartCoords[1] + 0.002],
        [parsedStartCoords[0] + 0.004, parsedStartCoords[1] - 0.001],
        parsedStartCoords
      ];
    }

    const trailPayload = {
      name: trailFormData.name,
      region: trailFormData.region,
      difficulty: trailFormData.difficulty,
      distance: parseFloat(trailFormData.distance) || 0.0,
      elevationGain: parseInt(trailFormData.elevationGain) || 0,
      estDuration: parseFloat(trailFormData.estDuration) || 0.0,
      description: trailFormData.description,
      imageUrl: trailFormData.imageUrl || 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600&auto=format&fit=crop&q=80',
      startCoords: parsedStartCoords,
      trackCoords: parsedTrack,
      status: trailFormData.status,
      isFeatured: trailFormData.isFeatured
    };

    if (editingTrail) {
      updateTrail(editingTrail.id, trailPayload);
      alert(`✅ Trail "${trailFormData.name}" updated successfully!`);
    } else {
      addTrail(trailPayload);
      alert(`🎉 Trail "${trailFormData.name}" added successfully!`);
    }

    handleClearTrailForm();
    setActiveTab('all');
  };

  const handleSelectAllTrails = (e) => {
    if (e.target.checked) {
      setSelectedTrailIds(filteredTrails.map(t => t.id));
    } else {
      setSelectedTrailIds([]);
    }
  };

  const handleSelectOneTrail = (id, checked) => {
    if (checked) {
      setSelectedTrailIds(prev => [...prev, id]);
    } else {
      setSelectedTrailIds(prev => prev.filter(x => x !== id));
    }
  };

  const handleApplyTrailBulkAction = () => {
    if (selectedTrailIds.length === 0 || !trailBulkAction) return;

    if (window.confirm(`Apply bulk action "${trailBulkAction}" to ${selectedTrailIds.length} trails?`)) {
      applyBulkAction('trails', selectedTrailIds, trailBulkAction);
      setSelectedTrailIds([]);
      setTrailBulkAction('');
      alert("Bulk operation applied successfully!");
    }
  };

  // Filter Trails
  const filteredTrails = trails.filter(t => {
    const matchDeleted = listTab === 'trash' ? t.isDeleted : !t.isDeleted;
    const matchesSearch = t.name.toLowerCase().includes(trailSearch.toLowerCase()) || 
                          t.region.toLowerCase().includes(trailSearch.toLowerCase()) ||
                          t.description.toLowerCase().includes(trailSearch.toLowerCase());
    const matchesDiff = difficultyFilter === 'all' || t.difficulty.toLowerCase() === difficultyFilter.toLowerCase();
    
    return matchDeleted && matchesSearch && matchesDiff;
  });


  // --- Permit Action Handlers ---
  const handleOpenAddPermit = () => {
    setEditingPermit(null);
    setPermitFormData({
      trailId: trails[0]?.id || '',
      permitName: '',
      fee: '15.00',
      season: 'Year-round',
      applicationUrl: 'https://www.recreation.gov',
      notes: 'Required for all overnight stays.'
    });
    setIsPermitFormOpen(true);
  };

  const handleOpenEditPermit = (p) => {
    setEditingPermit(p);
    setPermitFormData({
      trailId: p.trailId || '',
      permitName: p.permitName,
      fee: p.fee.toString(),
      season: p.season,
      applicationUrl: p.applicationUrl,
      notes: p.notes
    });
    setIsPermitFormOpen(true);
  };

  const handleClearPermitForm = () => {
    setEditingPermit(null);
    setPermitFormData({
      trailId: trails[0]?.id || '',
      permitName: '',
      fee: '10.00',
      season: 'Year-round',
      applicationUrl: 'https://www.recreation.gov',
      notes: ''
    });
    setIsPermitFormOpen(false);
  };

  const handleDeletePermit = (permitId) => {
    if (window.confirm("⚠️ Delete this permit configuration? Hikers won't see official agency links!")) {
      deletePermit(permitId);
    }
  };

  const handlePermitSubmit = (e) => {
    e.preventDefault();
    const payload = {
      trailId: permitFormData.trailId,
      permitName: permitFormData.permitName,
      fee: parseFloat(permitFormData.fee) || 0.0,
      season: permitFormData.season,
      applicationUrl: permitFormData.applicationUrl || 'https://www.recreation.gov',
      notes: permitFormData.notes
    };

    if (editingPermit) {
      updatePermit(editingPermit.id, payload);
      alert(`✅ Permit policy updated!`);
    } else {
      addPermit(payload);
      alert(`🎉 Permit policy added!`);
    }

    handleClearPermitForm();
  };

  const filteredPermits = permits.filter(p => {
    const matchedTrail = trails.find(t => t.id === p.trailId);
    const trailName = matchedTrail ? matchedTrail.name : '';
    return p.permitName.toLowerCase().includes(permitSearch.toLowerCase()) || 
           trailName.toLowerCase().includes(permitSearch.toLowerCase());
  });


  // --- Campsite/Locations Action Handlers ---
  const handleOpenAddLocation = () => {
    setEditingLocation(null);
    setLocationFormData({
      name: '',
      category: 'Campsite',
      coords: '47.8527, -123.8624',
      amenities: 'Bear Boxes, Fire Pit, Creek access',
      capacity: '6 sites',
      trailId: trails[0]?.id || '',
      permitRequired: false
    });
    setIsLocationFormOpen(true);
  };

  const handleOpenEditLocation = (loc) => {
    setEditingLocation(loc);
    setLocationFormData({
      name: loc.name,
      category: loc.category,
      coords: loc.coords ? loc.coords.join(', ') : '',
      amenities: loc.amenities || '',
      capacity: loc.capacity || '',
      trailId: loc.trailId || '',
      permitRequired: loc.permitRequired || false
    });
    setIsLocationFormOpen(true);
  };

  const handleClearCampsiteForm = () => {
    setEditingLocation(null);
    setLocationFormData({
      name: '',
      category: 'Campsite',
      coords: '',
      amenities: '',
      capacity: '',
      trailId: trails[0]?.id || '',
      permitRequired: false
    });
    setIsLocationFormOpen(false);
  };

  const handleDeleteLocation = (locId) => {
    if (window.confirm("⚠️ Remove this location? This deletes the campsite or facility coordinate marker from the navigation map!")) {
      const updated = locations.filter(l => l.id !== locId);
      saveLocations(updated);
    }
  };

  const handleLocationSubmit = (e) => {
    e.preventDefault();

    let parsedCoords = [47.8, -123.8];
    if (locationFormData.coords) {
      parsedCoords = locationFormData.coords.split(',').map(c => parseFloat(c.trim()));
    }

    const payload = {
      id: editingLocation ? editingLocation.id : `loc-${Date.now()}`,
      name: locationFormData.name,
      category: locationFormData.category,
      coords: parsedCoords,
      amenities: locationFormData.amenities,
      capacity: locationFormData.capacity,
      trailId: locationFormData.trailId,
      permitRequired: locationFormData.permitRequired
    };

    let updated = [];
    if (editingLocation) {
      updated = locations.map(l => l.id === editingLocation.id ? payload : l);
    } else {
      updated = [...locations, payload];
    }

    saveLocations(updated);
    handleClearCampsiteForm();
  };

  const filteredLocations = locations.filter(l => {
    const matchesSearch = l.name.toLowerCase().includes(locationSearch.toLowerCase()) || 
                          l.amenities.toLowerCase().includes(locationSearch.toLowerCase()) ||
                          l.category.toLowerCase().includes(locationSearch.toLowerCase());
    
    if (locationCatFilter === 'all') return matchesSearch;
    return matchesSearch && l.category.toLowerCase() === locationCatFilter.toLowerCase();
  });


  // --- Safety/Announcements Action Handlers ---
  const handleOpenAddSafety = () => {
    setSafetyFormData({
      title: '',
      type: 'Safety Alert',
      content: '',
      active: true
    });
    setIsSafetyFormOpen(true);
  };

  const handleClearSafetyForm = () => {
    setSafetyFormData({
      title: '',
      type: 'Safety Alert',
      content: '',
      active: true
    });
    setIsSafetyFormOpen(false);
  };

  const handleDeleteSafety = (annId) => {
    if (window.confirm("⚠️ Delete this broadcast announcement? It will be removed from all hiker dashboards!")) {
      deleteAnnouncement(annId);
    }
  };

  const handleToggleSafetyActive = (annId, currentActive) => {
    updateAnnouncement(annId, { active: !currentActive });
  };

  const handleSafetySubmit = (e) => {
    e.preventDefault();
    const payload = {
      title: safetyFormData.title,
      type: safetyFormData.type,
      content: safetyFormData.content,
      active: safetyFormData.active
    };

    addAnnouncement(payload);
    handleClearSafetyForm();
  };

  const filteredAnnouncements = announcements.filter(a => 
    a.title.toLowerCase().includes(safetySearch.toLowerCase()) || 
    a.content.toLowerCase().includes(safetySearch.toLowerCase())
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Title Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '1.6rem', fontFamily: 'var(--font-display)', color: 'var(--text-dark)' }}>
            Trails & Backcountry Command
          </h1>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Configure routes, map wilderness locations, align permit requirements, and dispatch safety warnings.
          </p>
        </div>
        {activeTab === 'all' && (
          <button className="btn btn-primary" onClick={handleOpenAddTrail} style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
            <Plus size={16} />
            <span>Create Global Trail</span>
          </button>
        )}
        {activeTab === 'permits' && (
          <button className="btn btn-primary" onClick={handleOpenAddPermit} style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
            <Plus size={16} />
            <span>Define Permit Policy</span>
          </button>
        )}
        {activeTab === 'campsites' && (
          <button className="btn btn-primary" onClick={handleOpenAddLocation} style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
            <Plus size={16} />
            <span>Add Location Point</span>
          </button>
        )}
        {activeTab === 'safety' && (
          <button className="btn btn-primary" onClick={handleOpenAddSafety} style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
            <Plus size={16} />
            <span>Broadcast Warning</span>
          </button>
        )}
      </div>

      {/* Tabs Navigation */}
      <div className="admin-tabs-nav">
        <button 
          className={`admin-tab-btn ${activeTab === 'all' ? 'active' : ''}`}
          onClick={() => { setActiveTab('all'); handleClearTrailForm(); }}
        >
          <Compass size={16} /> All Trails
        </button>
        <button 
          className={`admin-tab-btn ${activeTab === 'add' ? 'active' : ''}`}
          onClick={() => setActiveTab('add')}
        >
          <PlusCircle size={16} /> {editingTrail ? "Modify Trail" : "Add Trail"}
        </button>
        <button 
          className={`admin-tab-btn ${activeTab === 'permits' ? 'active' : ''}`}
          onClick={() => { setActiveTab('permits'); handleClearPermitForm(); }}
        >
          <FileText size={16} /> Permits
        </button>
        <button 
          className={`admin-tab-btn ${activeTab === 'campsites' ? 'active' : ''}`}
          onClick={() => { setActiveTab('campsites'); handleClearCampsiteForm(); }}
        >
          <Map size={16} /> Campsite Locations
        </button>
        <button 
          className={`admin-tab-btn ${activeTab === 'safety' ? 'active' : ''}`}
          onClick={() => { setActiveTab('safety'); handleClearSafetyForm(); }}
        >
          <AlertTriangle size={16} /> Safety Alerts
        </button>
      </div>

      {/* TAB 1: ALL TRAILS */}
      {activeTab === 'all' && (
        <div className="admin-card-table-wrapper">
          <div className="admin-table-header-row" style={{ flexWrap: 'wrap', gap: '15px' }}>
            
            {/* Soft-delete swapper */}
            <div style={{ display: 'flex', gap: '10px' }}>
              <button 
                onClick={() => { setListTab('active'); setSelectedTrailIds([]); }} 
                className={`btn ${listTab === 'active' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '6px 14px', fontSize: '0.8rem', backgroundColor: listTab === 'active' ? 'var(--primary-green)' : 'transparent', color: listTab === 'active' ? 'var(--white)' : 'var(--text-muted)' }}
              >
                Active Trails ({trails.filter(t => !t.isDeleted).length})
              </button>
              <button 
                onClick={() => { setListTab('trash'); setSelectedTrailIds([]); }} 
                className={`btn ${listTab === 'trash' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '6px 14px', fontSize: '0.8rem', backgroundColor: listTab === 'trash' ? 'var(--danger-red)' : 'transparent', color: listTab === 'trash' ? 'var(--white)' : 'var(--text-muted)' }}
              >
                Trash Console ({trails.filter(t => t.isDeleted).length})
              </button>
            </div>

            <div style={{ display: 'flex', gap: '10px', flexGrow: 1, justifyContent: 'flex-end', flexWrap: 'wrap', alignItems: 'center' }}>
              
              {/* Bulk operations selector */}
              {selectedTrailIds.length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', border: '1px solid var(--border-color)', padding: '4px 10px', borderRadius: '8px', backgroundColor: 'var(--bg-light)' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: '700' }}>{selectedTrailIds.length} Selected:</span>
                  <select 
                    value={trailBulkAction} 
                    onChange={(e) => setTrailBulkAction(e.target.value)} 
                    style={{ fontSize: '0.75rem', padding: '2px', border: '1px solid var(--border-color)', borderRadius: '4px' }}
                  >
                    <option value="">Choose Bulk Action</option>
                    {listTab === 'active' ? (
                      <>
                        <option value="publish">Set to Published</option>
                        <option value="draft">Set to Draft</option>
                        <option value="feature">Feature Items</option>
                        <option value="unfeature">Unfeature Items</option>
                        <option value="soft_delete">Soft Delete</option>
                      </>
                    ) : (
                      <>
                        <option value="restore">Restore Items</option>
                        <option value="delete_permanent">Delete Permanently</option>
                      </>
                    )}
                  </select>
                  <button onClick={handleApplyTrailBulkAction} className="btn btn-primary" style={{ padding: '2px 8px', fontSize: '0.7rem' }}>
                    Apply
                  </button>
                </div>
              )}

              <div className="admin-table-search-bar" style={{ maxWidth: '200px' }}>
                <Search size={18} />
                <input 
                  type="text" 
                  className="form-control" 
                  placeholder="Search trails..."
                  value={trailSearch}
                  onChange={(e) => setTrailSearch(e.target.value)}
                />
              </div>

              <select 
                className="form-control"
                style={{ width: '150px', height: '38px', padding: '0 var(--space-sm)' }}
                value={difficultyFilter}
                onChange={(e) => setDifficultyFilter(e.target.value)}
              >
                <option value="all">All Difficulties</option>
                <option value="easy">Easy</option>
                <option value="moderate">Moderate</option>
                <option value="challenging">Challenging</option>
                <option value="expert">Expert</option>
              </select>
            </div>
          </div>

          <div className="admin-responsive-table">
            <table className="admin-table">
              <thead>
                <tr>
                  <th style={{ width: '30px' }}>
                    <input 
                      type="checkbox" 
                      onChange={handleSelectAllTrails} 
                      checked={filteredTrails.length > 0 && selectedTrailIds.length === filteredTrails.length}
                    />
                  </th>
                  <th>Trail Info</th>
                  <th>Region / Area</th>
                  <th>Difficulty</th>
                  <th>Distance (km)</th>
                  <th>Elevation Gain</th>
                  <th>Status</th>
                  <th>Featured</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTrails.length === 0 ? (
                  <tr>
                    <td colSpan="9" style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
                      No global trails match your criteria.
                    </td>
                  </tr>
                ) : (
                  filteredTrails.map((trail) => (
                    <tr key={trail.id}>
                      <td>
                        <input 
                          type="checkbox" 
                          checked={selectedTrailIds.includes(trail.id)}
                          onChange={(e) => handleSelectOneTrail(trail.id, e.target.checked)}
                        />
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <img 
                            src={trail.imageUrl} 
                            alt={trail.name} 
                            style={{ width: '40px', height: '40px', borderRadius: '8px', objectFit: 'cover' }}
                          />
                          <div>
                            <strong style={{ display: 'block', fontSize: '0.85rem' }}>{trail.name}</strong>
                            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>★ {(trail.rating || 5.0).toFixed(1)}</span>
                          </div>
                        </div>
                      </td>
                      <td>{trail.region}</td>
                      <td>
                        <span className={`admin-status-badge`} style={{ 
                          backgroundColor: 
                            trail.difficulty === 'Easy' ? 'var(--light-green)' : 
                            trail.difficulty === 'Moderate' ? '#E3F2FD' : 
                            trail.difficulty === 'Challenging' ? '#FFF3E0' : '#FFEBEE',
                          color: 
                            trail.difficulty === 'Easy' ? 'var(--primary-green)' : 
                            trail.difficulty === 'Moderate' ? '#1E88E5' : 
                            trail.difficulty === 'Challenging' ? 'var(--warning-orange)' : 'var(--danger-red)'
                        }}>
                          {trail.difficulty}
                        </span>
                      </td>
                      <td style={{ fontWeight: '600' }}>{trail.distance} km</td>
                      <td>{trail.elevationGain} m</td>
                      <td>
                        <span className={`admin-status-badge ${trail.status === 'published' ? 'badge-active' : 'badge-suspended'}`}>
                          {trail.status || 'published'}
                        </span>
                      </td>
                      <td>
                        <button 
                          onClick={() => updateTrail(trail.id, { isFeatured: !trail.isFeatured })}
                          style={{ background: 'none', border: 'none', color: trail.isFeatured ? 'var(--accent-gold)' : 'var(--text-muted)', cursor: 'pointer' }}
                          title={trail.isFeatured ? "Featured" : "Click to feature"}
                        >
                          <Star size={18} fill={trail.isFeatured ? "var(--accent-gold)" : "none"} />
                        </button>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                          {listTab === 'active' ? (
                            <>
                              <button 
                                onClick={() => handleOpenEditTrail(trail)}
                                className="btn btn-secondary btn-icon" 
                                title="Edit Trail"
                                style={{ width: '30px', height: '30px' }}
                              >
                                <Edit2 size={14} style={{ color: 'var(--primary-green)' }} />
                              </button>
                              <button 
                                onClick={() => handleDeleteTrail(trail.id, false)}
                                className="btn btn-secondary btn-icon" 
                                title="Soft Delete"
                                style={{ width: '30px', height: '30px' }}
                              >
                                <Trash2 size={14} style={{ color: 'var(--danger-red)' }} />
                              </button>
                            </>
                          ) : (
                            <>
                              <button 
                                onClick={() => handleRestoreTrail(trail.id)}
                                className="btn btn-secondary btn-icon" 
                                title="Restore Trail"
                                style={{ width: '30px', height: '30px', backgroundColor: 'var(--light-green)', border: 'none' }}
                              >
                                <RotateCcw size={14} style={{ color: 'var(--primary-green)' }} />
                              </button>
                              <button 
                                onClick={() => handleDeleteTrail(trail.id, true)}
                                className="btn btn-secondary btn-icon" 
                                title="Delete Permanently"
                                style={{ width: '30px', height: '30px' }}
                              >
                                <Trash2 size={14} style={{ color: 'var(--danger-red)' }} />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: ADD / EDIT TRAIL FORM */}
      {activeTab === 'add' && (
        <div className="admin-card-table-wrapper" style={{ padding: '30px', maxWidth: '800px', margin: '0 auto', width: '100%' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '750', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            {editingTrail ? "Modify Trail Registry" : "Register New Expedition Route"}
          </h2>
          <form onSubmit={handleTrailSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Trail Name</label>
              <input 
                type="text" 
                className="form-control" 
                value={trailFormData.name}
                onChange={(e) => setTrailFormData({ ...trailFormData, name: e.target.value })}
                placeholder="e.g. Glacier Peak High Pass"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Region / Wilderness</label>
              <input 
                type="text" 
                className="form-control" 
                value={trailFormData.region}
                onChange={(e) => setTrailFormData({ ...trailFormData, region: e.target.value })}
                placeholder="e.g. Cascade Wilderness, WA"
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
              <div className="form-group">
                <label className="form-label">Difficulty Category</label>
                <select 
                  className="form-control"
                  value={trailFormData.difficulty}
                  onChange={(e) => setTrailFormData({ ...trailFormData, difficulty: e.target.value })}
                >
                  <option value="Easy">Easy</option>
                  <option value="Moderate">Moderate</option>
                  <option value="Challenging">Challenging</option>
                  <option value="Expert">Expert</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Distance (km)</label>
                <input 
                  type="number" 
                  step="0.1"
                  className="form-control" 
                  value={trailFormData.distance}
                  onChange={(e) => setTrailFormData({ ...trailFormData, distance: e.target.value })}
                  required
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
              <div className="form-group">
                <label className="form-label">Elevation Gain (m)</label>
                <input 
                  type="number" 
                  className="form-control" 
                  value={trailFormData.elevationGain}
                  onChange={(e) => setTrailFormData({ ...trailFormData, elevationGain: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Estimated Duration (hours)</label>
                <input 
                  type="number" 
                  step="0.1"
                  className="form-control" 
                  value={trailFormData.estDuration}
                  onChange={(e) => setTrailFormData({ ...trailFormData, estDuration: e.target.value })}
                  required
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
              <div className="form-group">
                <label className="form-label">Publishing Status</label>
                <select 
                  className="form-control"
                  value={trailFormData.status}
                  onChange={(e) => setTrailFormData({ ...trailFormData, status: e.target.value })}
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </div>

              <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '30px 0 0 10px' }}>
                <input 
                  type="checkbox" 
                  id="trail_featured"
                  checked={trailFormData.isFeatured}
                  onChange={(e) => setTrailFormData({ ...trailFormData, isFeatured: e.target.checked })}
                  style={{ width: '18px', height: '18px' }}
                />
                <label htmlFor="trail_featured" style={{ cursor: 'pointer', fontSize: '0.85rem', fontWeight: '600' }}>Feature on Homepage</label>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Description / Summary</label>
              <textarea 
                className="form-control" 
                rows="3"
                value={trailFormData.description}
                onChange={(e) => setTrailFormData({ ...trailFormData, description: e.target.value })}
                placeholder="Summarize terrain details, safety considerations, vistas..."
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Image URL</label>
              <input 
                type="url" 
                className="form-control" 
                value={trailFormData.imageUrl}
                onChange={(e) => setTrailFormData({ ...trailFormData, imageUrl: e.target.value })}
                placeholder="https://images.unsplash.com/..."
              />
            </div>

            <div className="form-group">
              <label className="form-label">Start Point Coordinates (lat, lng)</label>
              <input 
                type="text" 
                className="form-control" 
                value={trailFormData.startCoords}
                onChange={(e) => setTrailFormData({ ...trailFormData, startCoords: e.target.value })}
                placeholder="e.g. 47.8527, -123.8624"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Track Coordinates (one lat, lng per line)</label>
              <textarea 
                className="form-control" 
                rows="4"
                value={trailFormData.trackCoords}
                onChange={(e) => setTrailFormData({ ...trailFormData, trackCoords: e.target.value })}
                placeholder="e.g.&#10;47.8527, -123.8624&#10;47.8541, -123.8610&#10;47.8560, -123.8595"
              />
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
                <Info size={12} />
                Leave blank to auto-generate a closed loop centered on start coordinate.
              </span>
            </div>

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '10px' }}>
              <button type="button" onClick={() => { handleClearTrailForm(); setActiveTab('all'); }} className="btn btn-secondary">
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {editingTrail ? "Update Trail" : "Add Trail"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 3: PERMITS & REGULATIONS */}
      {activeTab === 'permits' && (
        <div className="admin-card-table-wrapper">
          <div className="admin-table-header-row">
            <div className="admin-table-search-bar">
              <Search size={18} />
              <input 
                type="text" 
                className="form-control" 
                placeholder="Search policies by name, trail..."
                value={permitSearch}
                onChange={(e) => setPermitSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="admin-responsive-table">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Policy Name</th>
                  <th>Linked Curated Trail</th>
                  <th>Regulatory Fee</th>
                  <th>Active Season</th>
                  <th>Agency Application Link</th>
                  <th>Regulations & Rules</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPermits.length === 0 ? (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
                      No wilderness permit regulations documented.
                    </td>
                  </tr>
                ) : (
                  filteredPermits.map((p) => {
                    const trail = trails.find(t => t.id === p.trailId);
                    return (
                      <tr key={p.id}>
                        <td style={{ fontWeight: '700' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <FileText size={14} style={{ color: 'var(--primary-green)' }} />
                            <span>{p.permitName}</span>
                          </div>
                        </td>
                        <td>{trail ? trail.name : <span style={{ color: 'var(--text-muted)' }}>General Region</span>}</td>
                        <td style={{ fontWeight: '600', color: 'var(--primary-green)' }}>
                          {p.fee === 0 ? 'FREE' : `$${p.fee.toFixed(2)}`}
                        </td>
                        <td>{p.season}</td>
                        <td>
                          <a 
                            href={p.applicationUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--primary-green)', fontSize: '0.82rem', fontWeight: '600' }}
                          >
                            <Globe size={12} />
                            <span>recreation.gov</span>
                          </a>
                        </td>
                        <td>
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', maxWidth: '300px' }} title={p.notes}>
                            {p.notes}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                            <button 
                              onClick={() => handleOpenEditPermit(p)}
                              className="btn btn-secondary btn-icon" 
                              title="Edit Permit Policy"
                              style={{ width: '30px', height: '30px' }}
                            >
                              <Edit2 size={14} style={{ color: 'var(--primary-green)' }} />
                            </button>
                            <button 
                              onClick={() => handleDeletePermit(p.id)}
                              className="btn btn-secondary btn-icon" 
                              title="Delete Policy"
                              style={{ width: '30px', height: '30px' }}
                            >
                              <Trash2 size={14} style={{ color: 'var(--danger-red)' }} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: CAMPSITES & MARKERS */}
      {activeTab === 'campsites' && (
        <div className="admin-card-table-wrapper">
          <div className="admin-table-header-row">
            <div className="admin-table-search-bar">
              <Search size={18} />
              <input 
                type="text" 
                className="form-control" 
                placeholder="Search points by name, amenities, category..."
                value={locationSearch}
                onChange={(e) => setLocationSearch(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <select 
                className="form-control"
                style={{ width: '180px', height: '38px', padding: '0 var(--space-sm)' }}
                value={locationCatFilter}
                onChange={(e) => setLocationCatFilter(e.target.value)}
              >
                <option value="all">All Categories</option>
                <option value="campsite">Campsites</option>
                <option value="village">Villages</option>
                <option value="hospital">Hospitals / Clinics</option>
                <option value="water source">Water Sources</option>
                <option value="emergency shelter">Emergency Shelters</option>
              </select>
            </div>
          </div>

          <div className="admin-responsive-table">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Location Name</th>
                  <th>Category</th>
                  <th>Linked Trail</th>
                  <th>Coordinates (lat, lng)</th>
                  <th>Capacity / Limit</th>
                  <th>Attributes & Amenities</th>
                  <th>Permits</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredLocations.length === 0 ? (
                  <tr>
                    <td colSpan="8" style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
                      No backcountry markers match your search.
                    </td>
                  </tr>
                ) : (
                  filteredLocations.map((loc) => {
                    const linkedTrail = trails.find(t => t.id === loc.trailId);
                    return (
                      <tr key={loc.id}>
                        <td style={{ fontWeight: '700' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <MapPin size={14} style={{ 
                              color: 
                                loc.category === 'Campsite' ? '#1E88E5' : 
                                loc.category === 'Hospital' ? 'var(--danger-red)' : 
                                loc.category === 'Village' ? '#8E24AA' : 
                                loc.category === 'Water Source' ? '#00ACC1' : 'var(--warning-orange)' 
                            }} />
                            <span>{loc.name}</span>
                          </div>
                        </td>
                        <td>
                          <span className="admin-status-badge" style={{
                            backgroundColor: 'var(--bg-light)',
                            color: 'var(--text-dark)',
                            border: '1px solid var(--border-color)'
                          }}>
                            {loc.category}
                          </span>
                        </td>
                        <td>{linkedTrail ? linkedTrail.name : <span style={{ color: 'var(--text-muted)' }}>General</span>}</td>
                        <td style={{ fontFamily: 'monospace', fontSize: '0.78rem' }}>
                          {loc.coords ? `${loc.coords[0].toFixed(4)}, ${loc.coords[1].toFixed(4)}` : 'None'}
                        </td>
                        <td>{loc.capacity || 'N/A'}</td>
                        <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {loc.amenities || 'None'}
                        </td>
                        <td>
                          {loc.category === 'Campsite' || loc.category === 'Emergency Shelter' ? (
                            loc.permitRequired ? (
                              <span className="admin-status-badge badge-active" style={{ fontSize: '0.65rem' }}>REQUIRED</span>
                            ) : (
                              <span className="admin-status-badge badge-pending" style={{ fontSize: '0.65rem', backgroundColor: 'var(--bg-light)', color: 'var(--text-muted)' }}>FREE ACCESS</span>
                            )
                          ) : (
                            <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>N/A</span>
                          )}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                            <button 
                              onClick={() => handleOpenEditLocation(loc)}
                              className="btn btn-secondary btn-icon" 
                              title="Edit Location"
                              style={{ width: '30px', height: '30px' }}
                            >
                              <Edit2 size={14} style={{ color: 'var(--primary-green)' }} />
                            </button>
                            <button 
                              onClick={() => handleDeleteLocation(loc.id)}
                              className="btn btn-secondary btn-icon" 
                              title="Delete Location"
                              style={{ width: '30px', height: '30px' }}
                            >
                              <Trash2 size={14} style={{ color: 'var(--danger-red)' }} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: SAFETY ALERTS & ANNOUNCEMENTS */}
      {activeTab === 'safety' && (
        <div className="admin-card-table-wrapper">
          <div className="admin-table-header-row">
            <div className="admin-table-search-bar">
              <Search size={18} />
              <input 
                type="text" 
                className="form-control" 
                placeholder="Search announcements..."
                value={safetySearch}
                onChange={(e) => setSafetySearch(e.target.value)}
              />
            </div>
          </div>

          <div style={{ padding: '0 20px 20px 20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {filteredAnnouncements.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                No active broadcast notifications match your filters.
              </div>
            ) : (
              filteredAnnouncements.map((ann) => (
                <div 
                  key={ann.id}
                  style={{ 
                    display: 'flex', 
                    flexDirection: 'column', 
                    gap: '12px',
                    padding: '20px',
                    border: '1px solid var(--border-color)',
                    borderRadius: '12px',
                    backgroundColor: ann.active ? 'var(--bg-light)' : '#F5F5F5',
                    opacity: ann.active ? 1 : 0.75,
                    borderLeft: `5px solid ${
                      ann.type === 'Safety Alert' ? 'var(--danger-red)' :
                      ann.type === 'Weather Watch' ? 'var(--warning-orange)' : 'var(--primary-green)'
                    }`
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px' }}>
                    <div>
                      <span 
                        className="admin-status-badge" 
                        style={{ 
                          fontSize: '0.68rem', 
                          marginRight: '8px',
                          backgroundColor: 
                            ann.type === 'Safety Alert' ? '#FFEBEE' :
                            ann.type === 'Weather Watch' ? '#FFF3E0' : '#E3F2FD',
                          color:
                            ann.type === 'Safety Alert' ? 'var(--danger-red)' :
                            ann.type === 'Weather Watch' ? 'var(--warning-orange)' : '#1E88E5'
                        }}
                      >
                        {ann.type.toUpperCase()}
                      </span>
                      <strong style={{ fontSize: '0.98rem', color: 'var(--text-dark)' }}>{ann.title}</strong>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginLeft: '12px' }}>Broadcast: {ann.dateBroadcast}</span>
                    </div>

                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                      <button 
                        onClick={() => handleToggleSafetyActive(ann.id, ann.active)}
                        className={`btn ${ann.active ? 'btn-primary' : 'btn-secondary'}`}
                        style={{ padding: '4px 10px', fontSize: '0.72rem', backgroundColor: ann.active ? 'var(--primary-green)' : 'transparent', color: ann.active ? 'var(--white)' : 'var(--text-muted)', border: ann.active ? 'none' : '1px solid var(--border-color)' }}
                      >
                        {ann.active ? 'Active Transmission' : 'Suspended'}
                      </button>

                      <button 
                        onClick={() => handleDeleteSafety(ann.id)}
                        className="btn btn-secondary btn-icon" 
                        style={{ width: '28px', height: '28px' }}
                        title="Delete Broadcast"
                      >
                        <Trash2 size={12} style={{ color: 'var(--danger-red)' }} />
                      </button>
                    </div>
                  </div>

                  <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.5' }}>
                    {ann.content}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ================= MODALS ================= */}

      {/* 1. PERMIT MODAL */}
      {isPermitFormOpen && (
        <div className="admin-modal-backdrop" onClick={handleClearPermitForm}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px' }}>
            <div className="admin-modal-header">
              <h3>{editingPermit ? 'Edit Permit Policy' : 'Define Permit Policy'}</h3>
              <button className="admin-modal-close-btn" onClick={handleClearPermitForm}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handlePermitSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="form-group">
                <label className="form-label">Permit Name</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={permitFormData.permitName}
                  onChange={(e) => setPermitFormData({ ...permitFormData, permitName: e.target.value })}
                  placeholder="e.g. Olympic Backcountry Pass"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Map to Curated Trail</label>
                <select 
                  className="form-control"
                  value={permitFormData.trailId}
                  onChange={(e) => setPermitFormData({ ...permitFormData, trailId: e.target.value })}
                  required
                >
                  <option value="">Choose a trail...</option>
                  {trails.filter(t => !t.isDeleted).map(t => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div className="form-group">
                  <label className="form-label">Regulatory Fee ($)</label>
                  <input 
                    type="number" 
                    step="0.01"
                    min="0"
                    className="form-control" 
                    value={permitFormData.fee}
                    onChange={(e) => setPermitFormData({ ...permitFormData, fee: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Active Access Season</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    value={permitFormData.season}
                    onChange={(e) => setPermitFormData({ ...permitFormData, season: e.target.value })}
                    placeholder="e.g. Year-round or May-Oct"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Official Agency Booking URL</label>
                <input 
                  type="url" 
                  className="form-control" 
                  value={permitFormData.applicationUrl}
                  onChange={(e) => setPermitFormData({ ...permitFormData, applicationUrl: e.target.value })}
                  placeholder="https://..."
                />
              </div>

              <div className="form-group">
                <label className="form-label">Backcountry Regulations & Notes</label>
                <textarea 
                  className="form-control" 
                  rows="4"
                  value={permitFormData.notes}
                  onChange={(e) => setPermitFormData({ ...permitFormData, notes: e.target.value })}
                  placeholder="Backcountry quota details, safety regulations..."
                  required
                />
              </div>

              <div className="admin-modal-footer">
                <button type="button" onClick={handleClearPermitForm} className="btn btn-secondary">Cancel</button>
                <button type="submit" className="btn btn-primary">Save Permit Policy</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. CAMPSITE LOCATION MODAL */}
      {isLocationFormOpen && (
        <div className="admin-modal-backdrop" onClick={handleClearCampsiteForm}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px' }}>
            <div className="admin-modal-header">
              <h3>{editingLocation ? 'Modify Location Point' : 'Register Location Point'}</h3>
              <button className="admin-modal-close-btn" onClick={handleClearCampsiteForm}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleLocationSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="form-group">
                <label className="form-label">Point / Landmark Name</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={locationFormData.name}
                  onChange={(e) => setLocationFormData({ ...locationFormData, name: e.target.value })}
                  placeholder="e.g. Deer Lake Water Refill"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Category</label>
                <select 
                  className="form-control"
                  value={locationFormData.category}
                  onChange={(e) => setLocationFormData({ ...locationFormData, category: e.target.value })}
                >
                  <option value="Campsite">Campsite</option>
                  <option value="Village">Village</option>
                  <option value="Hospital">Hospital / Wilderness Clinic</option>
                  <option value="Water Source">Water Source</option>
                  <option value="Emergency Shelter">Emergency Shelter</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Coordinates (lat, lng)</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={locationFormData.coords}
                  onChange={(e) => setLocationFormData({ ...locationFormData, coords: e.target.value })}
                  placeholder="e.g. 47.8527, -123.8624"
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div className="form-group">
                  <label className="form-label">Linked Curated Trail</label>
                  <select 
                    className="form-control"
                    value={locationFormData.trailId}
                    onChange={(e) => setLocationFormData({ ...locationFormData, trailId: e.target.value })}
                  >
                    <option value="">None (General Marker)</option>
                    {trails.map(t => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Capacity / Size limit</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    value={locationFormData.capacity}
                    onChange={(e) => setLocationFormData({ ...locationFormData, capacity: e.target.value })}
                    placeholder="e.g. 10 tents, 24 beds"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Amenities / Details (comma separated)</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={locationFormData.amenities}
                  onChange={(e) => setLocationFormData({ ...locationFormData, amenities: e.target.value })}
                  placeholder="e.g. Bear Cabinets, Picnic Tables, Spring Tap"
                />
              </div>

              {(locationFormData.category === 'Campsite' || locationFormData.category === 'Emergency Shelter') && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 0' }}>
                  <input 
                    type="checkbox" 
                    id="permitRequired" 
                    checked={locationFormData.permitRequired}
                    onChange={(e) => setLocationFormData({ ...locationFormData, permitRequired: e.target.checked })}
                    style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                  />
                  <label htmlFor="permitRequired" style={{ fontSize: '0.85rem', cursor: 'pointer', fontWeight: '600' }}>
                    Require hiking/camping permit for reservation?
                  </label>
                </div>
              )}

              <div className="admin-modal-footer">
                <button type="button" onClick={handleClearCampsiteForm} className="btn btn-secondary">Cancel</button>
                <button type="submit" className="btn btn-primary">Save Location Point</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. SAFETY ALERTS MODAL */}
      {isSafetyFormOpen && (
        <div className="admin-modal-backdrop" onClick={handleClearSafetyForm}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px' }}>
            <div className="admin-modal-header">
              <h3>Broadcast New Warning</h3>
              <button className="admin-modal-close-btn" onClick={handleClearSafetyForm}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSafetySubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="form-group">
                <label className="form-label">Alert Header Title</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={safetyFormData.title}
                  onChange={(e) => setSafetyFormData({ ...safetyFormData, title: e.target.value })}
                  placeholder="e.g. Glacier Overhang Avalanche Risk"
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div className="form-group">
                  <label className="form-label">Category Type</label>
                  <select 
                    className="form-control"
                    value={safetyFormData.type}
                    onChange={(e) => setSafetyFormData({ ...safetyFormData, type: e.target.value })}
                  >
                    <option value="Safety Alert">Safety Alert</option>
                    <option value="Weather Watch">Weather Watch</option>
                    <option value="System Maintenance">System Maintenance</option>
                    <option value="Announcements">General Announcement</option>
                  </select>
                </div>

                <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '30px 0 0 10px' }}>
                  <input 
                    type="checkbox" 
                    id="ann_active"
                    checked={safetyFormData.active}
                    onChange={(e) => setSafetyFormData({ ...safetyFormData, active: e.target.checked })}
                    style={{ width: '16px', height: '16px' }}
                  />
                  <label htmlFor="ann_active" style={{ cursor: 'pointer', fontSize: '0.85rem', fontWeight: '600' }}>Active Broadcast</label>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Warning message content</label>
                <textarea 
                  className="form-control" 
                  rows="4"
                  value={safetyFormData.content}
                  onChange={(e) => setSafetyFormData({ ...safetyFormData, content: e.target.value })}
                  placeholder="Draft the message explaining the detour routes, avalanche elevations, coordinate zones..."
                  required
                />
              </div>

              <div className="admin-modal-footer">
                <button type="button" onClick={handleClearSafetyForm} className="btn btn-secondary">Cancel</button>
                <button type="submit" className="btn btn-primary">Transmit Broadcast</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
