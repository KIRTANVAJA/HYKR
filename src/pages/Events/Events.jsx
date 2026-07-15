import React, { useState } from 'react';
import { useCMS } from '../../context/CMSContext';
import { Link } from 'react-router-dom';
import { 
  Calendar, MapPin, User, Plus, Search, Users, 
  CheckCircle, AlertCircle, X, Lock, ShieldAlert 
} from 'lucide-react';
import './Events.css';

export default function Events() {
  const { 
    user, 
    events, 
    addEvent, 
    joinEvent, 
    leaveEvent, 
    trails 
  } = useCMS();

  // Search/Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [trailFilter, setTrailFilter] = useState('all');
  
  // Modal State for Hosting Event
  const [showHostModal, setShowHostModal] = useState(false);
  const [newEvent, setNewEvent] = useState({
    title: '',
    trailId: '',
    date: '',
    maxParticipants: 10,
    description: ''
  });

  // Filter out soft-deleted and draft events
  const activeEvents = events.filter(e => !e.isDeleted && e.status === 'published');

  // Handle Join/Leave click
  const handleToggleRegistration = (event) => {
    if (!user) {
      alert("⚠️ You must be logged in to participate in community treks!");
      return;
    }

    const userName = user.name;
    const isRegistered = event.participants?.includes(userName);

    if (isRegistered) {
      leaveEvent(event.id, userName);
      alert(`↩️ You have successfully left the event: ${event.title}`);
    } else {
      if (event.registeredParticipants >= event.maxParticipants) {
        alert("🚨 Sorry, this expedition is fully booked!");
        return;
      }
      joinEvent(event.id, userName);
      alert(`🎉 Welcome to the team! You joined: ${event.title}`);
    }
  };

  // Handle Form Submission for hosting a new event
  const handleHostSubmit = (e) => {
    e.preventDefault();
    if (!user) return;
    if (!newEvent.title || !newEvent.trailId || !newEvent.date || !newEvent.description) {
      alert("Please fill in all details to host the event.");
      return;
    }

    const selectedTrail = trails.find(t => t.id === newEvent.trailId);
    
    const formattedEvent = {
      title: newEvent.title,
      trailId: newEvent.trailId,
      date: new Date(newEvent.date).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric'
      }),
      organizer: user.name,
      maxParticipants: parseInt(newEvent.maxParticipants),
      description: newEvent.description,
      status: 'published',
      isDeleted: false,
      participants: [user.name]
    };

    addEvent(formattedEvent);
    alert(`🏔️ Success! Your expedition "${newEvent.title}" has been created and published.`);
    
    // Reset form
    setNewEvent({
      title: '',
      trailId: '',
      date: '',
      maxParticipants: 10,
      description: ''
    });
    setShowHostModal(false);
  };

  // Filter events lists
  const filteredEvents = activeEvents.filter(event => {
    const matchedTrail = trails.find(t => t.id === event.trailId);
    const trailName = matchedTrail ? matchedTrail.name : 'Unknown Route';

    const textMatch = event.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                      event.organizer.toLowerCase().includes(searchQuery.toLowerCase()) ||
                      trailName.toLowerCase().includes(searchQuery.toLowerCase());

    const routeMatch = trailFilter === 'all' || event.trailId === trailFilter;
    return textMatch && routeMatch;
  });

  return (
    <div className="container events-page-container animate-fade-in">
      
      {/* Hero Header */}
      <div className="events-hero">
        <h1>HYKR Community Expeditions</h1>
        <p>Explore verified mountain routes, photography walks, and winter peaks with other outdoor adventurers. Join existing expeditions or coordinate your own teams.</p>
      </div>

      {/* Action / Search Bar */}
      <div className="events-control-panel">
        
        {/* Search */}
        <div className="form-group">
          <label className="form-label" style={{ fontSize: '0.78rem' }}>Search Expeditions</label>
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <Search size={16} style={{ position: 'absolute', left: '12px', color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              className="form-control" 
              style={{ paddingLeft: '38px', width: '100%', height: '40px' }}
              placeholder="Search title, host, trail name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {/* Trail Route Filter */}
        <div className="form-group">
          <label className="form-label" style={{ fontSize: '0.78rem' }}>Filter by Route</label>
          <select 
            className="form-control" 
            style={{ width: '100%', height: '40px' }}
            value={trailFilter}
            onChange={(e) => setTrailFilter(e.target.value)}
          >
            <option value="all">All Mountain Trails</option>
            {trails.filter(t => !t.isDeleted && t.status === 'published').map(t => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
        </div>

        {/* Host Expedition Button */}
        <div>
          {user ? (
            <button 
              className="btn btn-primary" 
              style={{ height: '40px', gap: '8px', padding: '0 20px', fontWeight: '600' }}
              onClick={() => setShowHostModal(true)}
            >
              <Plus size={18} /> Host Expedition
            </button>
          ) : (
            <Link 
              to="/login" 
              className="btn btn-secondary" 
              style={{ height: '40px', gap: '8px', padding: '0 20px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <Lock size={16} /> Login to Host
            </Link>
          )}
        </div>

      </div>

      {/* Events Listings Grid */}
      {filteredEvents.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '60px 20px',
          background: 'white',
          border: '1px solid var(--border-color)',
          borderRadius: '16px',
          color: 'var(--text-muted)'
        }}>
          <AlertCircle size={40} style={{ color: 'var(--warning-orange)', marginBottom: '16px' }} />
          <h3>No Public Treks Found</h3>
          <p>Try resetting filters or be the first to coordinate a trek by hosting a new expedition!</p>
        </div>
      ) : (
        <div className="events-grid">
          {filteredEvents.map((event) => {
            const matchedTrail = trails.find(t => t.id === event.trailId);
            const trailName = matchedTrail ? matchedTrail.name : 'Unknown Route';
            const isUserRegistered = user && event.participants?.includes(user.name);
            const isFull = event.registeredParticipants >= event.maxParticipants;
            const spotsLeft = event.maxParticipants - event.registeredParticipants;
            const fillPct = Math.min(100, Math.round((event.registeredParticipants / event.maxParticipants) * 100));

            return (
              <div className="event-card" key={event.id}>
                {/* Header */}
                <div className="event-card-header">
                  <div>
                    <h3>{event.title}</h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px', fontSize: '0.8rem', color: 'var(--primary-green)', fontWeight: '600' }}>
                      <MapPin size={13} />
                      <span>{trailName}</span>
                    </div>
                  </div>
                  {isUserRegistered && (
                    <span className="badge badge-easy" style={{ fontSize: '0.68rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <CheckCircle size={10} /> Joined
                    </span>
                  )}
                </div>

                {/* Body Details */}
                <div className="event-card-body">
                  <div className="event-meta-info">
                    <div className="event-meta-item">
                      <Calendar size={14} style={{ color: 'var(--primary-green)' }} />
                      <span>Date Scheduled: <strong>{event.date}</strong></span>
                    </div>
                    <div className="event-meta-item">
                      <User size={14} style={{ color: 'var(--primary-green)' }} />
                      <span>Organizer: <strong>{event.organizer}</strong></span>
                    </div>
                  </div>

                  <p className="event-desc">{event.description}</p>

                  {/* Registered Spots Tracker */}
                  <div className="event-spots-tracker">
                    <div className="spots-labels">
                      <span>Expedition Roster Capacity</span>
                      <span style={{ color: isFull ? 'var(--danger-red)' : 'var(--text-dark)' }}>
                        {event.registeredParticipants} / {event.maxParticipants} Slots
                      </span>
                    </div>
                    <div className="spots-bar-outer">
                      <div 
                        className={`spots-bar-inner ${isFull ? 'full' : ''}`}
                        style={{ width: `${fillPct}%` }}
                      ></div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '6px' }}>
                      <span>Progress: {fillPct}% Filled</span>
                      <span>{isFull ? 'Fully Booked 🚫' : `${spotsLeft} Slots remaining`}</span>
                    </div>
                  </div>
                </div>

                {/* Footer and CTA Actions */}
                <div className="event-card-footer">
                  
                  {/* Participants Avatars */}
                  <div className="participants-list-avatars">
                    {event.participants && event.participants.slice(0, 4).map((p, idx) => (
                      <div 
                        key={idx} 
                        className="participant-avatar-badge"
                        title={p}
                      >
                        {p.charAt(0).toUpperCase()}
                      </div>
                    ))}
                    {event.participants && event.participants.length > 4 && (
                      <span className="participant-avatar-count">
                        +{event.participants.length - 4} more
                      </span>
                    )}
                  </div>

                  {/* Join button */}
                  <div>
                    {isUserRegistered ? (
                      <button 
                        className="btn btn-secondary" 
                        style={{ padding: '6px 14px', fontSize: '0.82rem', borderColor: 'var(--danger-red)', color: 'var(--danger-red)', fontWeight: '600' }}
                        onClick={() => handleToggleRegistration(event)}
                      >
                        Leave Trek
                      </button>
                    ) : (
                      <button 
                        className={`btn ${isFull ? 'btn-secondary' : 'btn-primary'}`}
                        style={{ padding: '6px 14px', fontSize: '0.82rem', fontWeight: '600' }}
                        disabled={isFull && !isUserRegistered}
                        onClick={() => handleToggleRegistration(event)}
                      >
                        {isFull ? 'Expedition Full' : 'Join Trek'}
                      </button>
                    )}
                  </div>

                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Host Event Dialog Modal */}
      {showHostModal && (
        <div className="organize-modal-overlay">
          <div className="organize-modal">
            
            <div className="modal-header">
              <h2>Schedule Expedition Team</h2>
              <button 
                style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}
                onClick={() => setShowHostModal(false)}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleHostSubmit}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                
                <div className="form-group">
                  <label className="form-label">Expedition Title</label>
                  <input 
                    type="text" 
                    className="form-control"
                    placeholder="e.g. Kedarkantha Basecamp Winter Ascent"
                    value={newEvent.title}
                    onChange={(e) => setNewEvent(prev => ({ ...prev, title: e.target.value }))}
                    required 
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Select Mapped Trail Route</label>
                  <select 
                    className="form-control"
                    value={newEvent.trailId}
                    onChange={(e) => setNewEvent(prev => ({ ...prev, trailId: e.target.value }))}
                    required
                  >
                    <option value="">-- Choose Mountain Route --</option>
                    {trails.filter(t => !t.isDeleted && t.status === 'published').map(t => (
                      <option key={t.id} value={t.id}>{t.name} ({t.difficulty})</option>
                    ))}
                  </select>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div className="form-group">
                    <label className="form-label">Expedition Date</label>
                    <input 
                      type="date" 
                      className="form-control"
                      value={newEvent.date}
                      onChange={(e) => setNewEvent(prev => ({ ...prev, date: e.target.value }))}
                      required 
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Max Members</label>
                    <input 
                      type="number" 
                      min="2" 
                      max="40"
                      className="form-control"
                      value={newEvent.maxParticipants}
                      onChange={(e) => setNewEvent(prev => ({ ...prev, maxParticipants: e.target.value }))}
                      required 
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Trek Details & Gear Instructions</label>
                  <textarea 
                    className="form-control"
                    style={{ height: '100px', resize: 'vertical', fontFamily: 'inherit' }}
                    placeholder="Provide meeting point times, safety considerations, weather details, and list of recommended gears to carry."
                    value={newEvent.description}
                    onChange={(e) => setNewEvent(prev => ({ ...prev, description: e.target.value }))}
                    required
                  ></textarea>
                </div>

                <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                  <button 
                    type="button" 
                    className="btn btn-secondary" 
                    style={{ flex: 1, height: '40px' }}
                    onClick={() => setShowHostModal(false)}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="btn btn-primary" 
                    style={{ flex: 1, height: '40px' }}
                  >
                    Publish Expedition
                  </button>
                </div>

              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}
