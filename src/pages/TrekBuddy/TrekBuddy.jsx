import React, { useState, useEffect, useRef } from 'react';
import { 
  Users, Compass, MessageSquare, ShieldAlert, Search, Filter, 
  Plus, Calendar, DollarSign, Award, Heart, Send, CheckSquare, 
  Map, FileText, Sun, Smile, ShieldCheck, UserX, UserCheck, Star, X
} from 'lucide-react';
import './TrekBuddy.css';

export default function TrekBuddy({
  user,
  adventurers,
  onUpdateAdventurers,
  tripRooms,
  onUpdateTripRooms,
  chatMessages,
  onUpdateChatMessages,
  feedPosts,
  onUpdateFeedPosts,
  reports,
  onUpdateReports,
  joinRequests,
  onUpdateJoinRequests,
  follows,
  onUpdateFollows
}) {
  const [activeTab, setActiveTab] = useState('trips'); // trips, feed, adventurers, rooms

  // Browse Trips States
  const [searchDest, setSearchDest] = useState('');
  const [filterExperience, setFilterExperience] = useState('All');
  const [filterFitness, setFilterFitness] = useState('All');
  const [filterBudget, setFilterBudget] = useState('All');
  const [autoMatchProfile, setAutoMatchProfile] = useState(false);
  const [showCreateTripModal, setShowCreateTripModal] = useState(false);

  // New Trip Form States
  const [tripTrekName, setTripTrekName] = useState('');
  const [tripDest, setTripDest] = useState('');
  const [tripDate, setTripDate] = useState('');
  const [tripDuration, setTripDuration] = useState('');
  const [tripBudget, setTripBudget] = useState('Medium');
  const [tripExp, setTripExp] = useState('Intermediate');
  const [tripFit, setTripFit] = useState('High');
  const [tripSize, setTripSize] = useState('6');
  const [tripDesc, setTripDesc] = useState('');

  // Active Trip Room States
  const [selectedRoomId, setSelectedRoomId] = useState(null);
  const [chatInput, setChatInput] = useState('');
  const chatBottomRef = useRef(null);

  // Community Feed State
  const [newPostText, setNewPostText] = useState('');

  // Adventurers Search & Modal
  const [adventurerSearch, setAdventurerSearch] = useState('');
  const [selectedAdventurer, setSelectedAdventurer] = useState(null);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState('');

  // Active Room Details lookup
  const activeRoom = tripRooms.find(r => r.id === selectedRoomId);

  // Reset selected room on tab changes
  useEffect(() => {
    if (activeTab === 'rooms' && !selectedRoomId) {
      // Auto-select first room the user is a member of
      const userJoinedRoom = tripRooms.find(r => r.members.includes('adv-alex') || r.ownerId === 'adv-alex');
      if (userJoinedRoom) {
        setSelectedRoomId(userJoinedRoom.id);
      }
    }
  }, [activeTab, tripRooms, selectedRoomId]);

  // Scroll chat to bottom when message arrives
  useEffect(() => {
    if (chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, selectedRoomId]);

  // Dynamic suggested matches based on User Profile preferences:
  // Alex Thorne has: experienceLevel: Intermediate, fitnessLevel: High, budgetLevel: Medium
  const filterTrips = () => {
    return tripRooms.filter(room => {
      // Match by search destination query
      const matchSearch = room.trekName.toLowerCase().includes(searchDest.toLowerCase()) || 
                          room.destination.toLowerCase().includes(searchDest.toLowerCase());
      
      if (autoMatchProfile) {
        // Match trips where experience OR fitness OR budget fits user parameters
        const matchExp = room.experienceLevel === 'Intermediate';
        const matchFit = room.fitnessLevel === 'High';
        const matchBudg = room.budget === 'Medium';
        return matchSearch && (matchExp || matchFit || matchBudg);
      }

      const matchExp = filterExperience === 'All' || room.experienceLevel === filterExperience;
      const matchFit = filterFitness === 'All' || room.fitnessLevel === filterFitness;
      const matchBudg = filterBudget === 'All' || room.budget === filterBudget;

      return matchSearch && matchExp && matchFit && matchBudg;
    });
  };

  // Submit Join Request
  const handleSendJoinRequest = (room) => {
    if (room.members.includes('adv-alex')) {
      alert("You are already a member of this Trip Room.");
      return;
    }

    const alreadyPending = joinRequests.some(r => r.roomId === room.id && r.requesterId === 'adv-alex');
    if (alreadyPending) {
      alert("Your join request is already pending approval from the trip organizer.");
      return;
    }

    const newRequest = {
      id: "req-" + Date.now(),
      roomId: room.id,
      trekName: room.trekName,
      ownerId: room.ownerId,
      ownerName: room.ownerName,
      requesterId: "adv-alex",
      requesterName: "Alex Thorne",
      requesterAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80",
      requesterFitness: "High",
      requesterExperience: "Intermediate",
      status: "pending"
    };

    onUpdateJoinRequests([...joinRequests, newRequest]);
    alert(`✉️ Join request sent to ${room.ownerName} for "${room.trekName}". You'll receive entry once approved.`);
  };

  // Submit New Trip Post
  const handleCreateTripSubmit = (e) => {
    e.preventDefault();
    if (!tripTrekName || !tripDest || !tripDate) return;

    const newRoom = {
      id: "room-" + Date.now(),
      trekName: tripTrekName,
      destination: tripDest,
      date: tripDate,
      duration: tripDuration || "3 Days",
      budget: tripBudget,
      experienceLevel: tripExp,
      fitnessLevel: tripFit,
      groupSize: parseInt(tripSize) || 4,
      ownerId: "adv-alex",
      ownerName: "Alex Thorne",
      description: tripDesc,
      members: ["adv-alex"], // creator is first member
      routePlan: ["Base camp arrival", "Ridge ascent trek", "Camp recovery & summit walk", "Return return to base"],
      checklist: [
        { id: "chk-" + Date.now() + "1", task: "Adequate hydration packs", assignedTo: "All", done: false },
        { id: "chk-" + Date.now() + "2", task: "Digital GPSTracking loaded", assignedTo: "All", done: false },
        { id: "chk-" + Date.now() + "3", task: "Weather checks active", assignedTo: "adv-alex", done: false }
      ],
      sharedNotes: "Please edit these shared notes to align coordinate checklists, campsite arrangements, and medical parameters.",
      weather: {
        temp: "14°C",
        forecast: "Partly cloudy, moderate wind gusts",
        humidity: "60%",
        wind: "10 km/h"
      }
    };

    onUpdateTripRooms([...tripRooms, newRoom]);
    setShowCreateTripModal(false);
    
    // Clear forms
    setTripTrekName('');
    setTripDest('');
    setTripDate('');
    setTripDuration('');
    setTripDesc('');

    alert(`🎉 Trek Buddy post created successfully! Find your group workspace in the 'My Active Trip Rooms' tab.`);
    setActiveTab('rooms');
    setSelectedRoomId(newRoom.id);
  };

  // Send Chat message
  const handleSendChatMessage = (e) => {
    e.preventDefault();
    if (!chatInput.trim() || !selectedRoomId) return;

    const newMsg = {
      roomId: selectedRoomId,
      id: "msg-" + Date.now(),
      userId: "adv-alex",
      userName: "Alex Thorne",
      text: chatInput.trim(),
      timestamp: new Date().toISOString()
    };

    onUpdateChatMessages([...chatMessages, newMsg]);
    setChatInput('');

    // Chat bot simulation: simulated answers after 1.5s!
    setTimeout(() => {
      const answers = [
        "Sounds like a plan! Let's double check our water filters.",
        "I just updated the checklist tasks. Please assign items to yourselves.",
        "Perfect, weather telemetry looks stable for our climb.",
        "Should we coordinate a shared taxi from the nearest rail station?",
        "Don't forget to review our route plan checkpoints."
      ];
      const randomAnswer = answers[Math.floor(Math.random() * answers.length)];
      
      // Select random member of this room (not Alex)
      const otherMembers = activeRoom ? activeRoom.members.filter(m => m !== 'adv-alex') : [];
      if (otherMembers.length > 0) {
        const botId = otherMembers[Math.floor(Math.random() * otherMembers.length)];
        const botProfile = adventurers.find(a => a.id === botId);
        
        const botMsg = {
          roomId: selectedRoomId,
          id: "msg-bot-" + Date.now(),
          userId: botId,
          userName: botProfile ? botProfile.name : "Adventurer Buddy",
          text: randomAnswer,
          timestamp: new Date().toISOString()
        };
        onUpdateChatMessages(prev => [...prev, botMsg]);
      }
    }, 1500);
  };

  // Toggle checklist tasks
  const handleToggleChecklist = (taskId) => {
    const updatedRooms = tripRooms.map(room => {
      if (room.id === selectedRoomId) {
        const updatedChk = room.checklist.map(chk => 
          chk.id === taskId ? { ...chk, done: !chk.done } : chk
        );
        return { ...room, checklist: updatedChk };
      }
      return room;
    });
    onUpdateTripRooms(updatedRooms);
  };

  // Update Shared Notes
  const handleUpdateNotes = (notes) => {
    const updatedRooms = tripRooms.map(room => {
      if (room.id === selectedRoomId) {
        return { ...room, sharedNotes: notes };
      }
      return room;
    });
    onUpdateTripRooms(updatedRooms);
  };

  // Submit Community Feed Post
  const handleFeedSubmit = (e) => {
    e.preventDefault();
    if (!newPostText.trim()) return;

    const newPost = {
      id: "feed-" + Date.now(),
      userId: "adv-alex",
      userName: "Alex Thorne",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80",
      text: newPostText.trim(),
      likes: 0,
      commentsCount: 0,
      timestamp: "Just now"
    };

    onUpdateFeedPosts([newPost, ...feedPosts]);
    setNewPostText('');
  };

  // Toggle Hiker Follow status
  const handleToggleFollow = (hikerId) => {
    const isFollowing = follows.includes(hikerId);
    if (isFollowing) {
      onUpdateFollows(follows.filter(id => id !== hikerId));
    } else {
      onUpdateFollows([...follows, hikerId]);
    }
  };

  // Submit Safety Report
  const handleReportUserSubmit = (e) => {
    e.preventDefault();
    if (!reportReason.trim() || !selectedAdventurer) return;

    const newReport = {
      id: "rep-" + Date.now(),
      reportedUserId: selectedAdventurer.id,
      reportedUserName: selectedAdventurer.name,
      reportedBy: "Alex Thorne",
      reason: reportReason.trim(),
      date: new Date().toISOString().split('T')[0],
      status: "pending"
    };

    onUpdateReports([...reports, newReport]);
    setShowReportModal(false);
    setReportReason('');
    alert(`🛡️ Safety report logged against ${selectedAdventurer.name}. HYKR moderators will audit group messages and notes log files.`);
  };

  // Utility helpers
  const isFollowingUser = (id) => follows.includes(id);

  return (
    <div className="buddy-page-wrapper animate-fade-in">
      <div className="container">
        
        {/* Banner Section */}
        <div className="buddy-banner">
          <h1 style={{ fontFamily: 'var(--font-headings)', fontSize: '2.1rem', fontWeight: '800', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Users size={32} /> Trek Buddy Hub
          </h1>
          <p style={{ fontSize: '0.95rem', color: 'rgba(255, 255, 255, 0.85)', maxWidth: '700px' }}>
            Connect with certified adventurers, match trail schedules, organize checklists, and coordinate remote expeditions together.
          </p>
        </div>

        {/* Tabbed Layout Grid */}
        <div className="buddy-layout-grid">
          
          {/* 1. Left Sidebar Navigation */}
          <aside className="buddy-sidebar">
            <button 
              className={`buddy-nav-btn ${activeTab === 'trips' ? 'active' : ''}`}
              onClick={() => setActiveTab('trips')}
            >
              <Compass size={18} /> Browse Expedition Trips
            </button>

            <button 
              className={`buddy-nav-btn ${activeTab === 'feed' ? 'active' : ''}`}
              onClick={() => setActiveTab('feed')}
            >
              <MessageSquare size={18} /> Social Feed
            </button>

            <button 
              className={`buddy-nav-btn ${activeTab === 'adventurers' ? 'active' : ''}`}
              onClick={() => setActiveTab('adventurers')}
            >
              <Users size={18} /> Adventurers Directory
            </button>

            <button 
              className={`buddy-nav-btn ${activeTab === 'rooms' ? 'active' : ''}`}
              onClick={() => setActiveTab('rooms')}
            >
              <ShieldCheck size={18} /> My Active Trip Rooms
            </button>
            
            <div style={{ borderTop: '1px solid var(--buddy-border)', paddingTop: '12px', marginTop: '12px', fontSize: '0.75rem', color: 'var(--buddy-text-muted)', lineHeight: '1.4' }}>
              🛡️ <strong>Adventure Networking Safety:</strong><br />
              Profiles flagged with <strong>Verified HYKR ID</strong> have matched passport logs. Report any non-hiking soliciting.
            </div>
          </aside>

          {/* 2. Main Tab Body */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            
            {/* VIEW 1: BROWSE TRIPS */}
            {activeTab === 'trips' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }} className="animate-fade-in">
                
                {/* Search & Matching Toolbar */}
                <div className="buddy-toolbar">
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center', width: '100%', flexWrap: 'wrap' }}>
                    <div className="search-input-wrapper" style={{ flexGrow: 1, maxWidth: 'none' }}>
                      <Search size={16} />
                      <input 
                        type="text" 
                        className="form-control" 
                        placeholder="Search trip destination or trail name..."
                        value={searchDest}
                        onChange={(e) => setSearchDest(e.target.value)}
                      />
                    </div>

                    <button 
                      className="btn btn-primary"
                      onClick={() => setShowCreateTripModal(true)}
                      style={{ gap: '6px', height: '42px' }}
                    >
                      <Plus size={16} /> Create Trip Post
                    </button>
                  </div>

                  <div className="buddy-filters-row">
                    <span style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--buddy-text-muted)' }}>FILTERS:</span>
                    
                    <select 
                      className="buddy-filter-select"
                      value={filterExperience}
                      onChange={(e) => setFilterExperience(e.target.value)}
                    >
                      <option value="All">All Experience Levels</option>
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Advanced">Advanced</option>
                    </select>

                    <select 
                      className="buddy-filter-select"
                      value={filterFitness}
                      onChange={(e) => setFilterFitness(e.target.value)}
                    >
                      <option value="All">All Fitness levels</option>
                      <option value="Medium">Medium Fitness</option>
                      <option value="High">High Fitness</option>
                      <option value="Elite">Elite Athletic</option>
                    </select>

                    <select 
                      className="buddy-filter-select"
                      value={filterBudget}
                      onChange={(e) => setFilterBudget(e.target.value)}
                    >
                      <option value="All">All Budgets</option>
                      <option value="Low">Low Budget</option>
                      <option value="Medium">Medium Budget</option>
                      <option value="High">High Budget</option>
                    </select>

                    <button 
                      className={`btn ${autoMatchProfile ? 'btn-primary' : 'btn-secondary'}`}
                      style={{ height: '38px', padding: '0 14px', fontSize: '0.8rem', gap: '6px', marginLeft: 'auto' }}
                      onClick={() => setAutoMatchProfile(!autoMatchProfile)}
                    >
                      <span>🧗 Auto-Match With My Profile</span>
                    </button>
                  </div>
                </div>

                {/* Match criteria alert when active */}
                {autoMatchProfile && (
                  <div style={{ backgroundColor: 'var(--buddy-light-green)', color: 'var(--buddy-green)', border: '1px solid var(--border-focus)', padding: '10px 14px', borderRadius: '8px', fontSize: '0.8rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span>🎯 Showing expedition posts matching <strong>Alex Thorne's</strong> hiker profile metrics.</span>
                    <button onClick={() => setAutoMatchProfile(false)} style={{ background: 'none', border: 'none', color: 'var(--buddy-green)', cursor: 'pointer', fontWeight: '700', textDecoration: 'underline' }}>Reset</button>
                  </div>
                )}

                {/* Trips Cards Grid */}
                <div className="trips-grid">
                  {filterTrips().map((room) => {
                    const isJoined = room.members.includes('adv-alex');
                    const isPending = joinRequests.some(r => r.roomId === room.id && r.requesterId === 'adv-alex');

                    return (
                      <div className="trip-card" key={room.id}>
                        <div className="trip-card-header">
                          <div>
                            <h3 className="trip-card-title">{room.trekName}</h3>
                            <span className="trip-card-dest">📍 {room.destination}</span>
                          </div>
                        </div>

                        <p style={{ fontSize: '0.82rem', color: 'var(--buddy-text-muted)', lineHeight: '1.4', margin: '4px 0' }}>
                          {room.description}
                        </p>

                        <div className="trip-meta-row">
                          <div className="trip-meta-item">
                            Departure: <strong>{room.date}</strong>
                          </div>
                          <div className="trip-meta-item">
                            Duration: <strong>{room.duration}</strong>
                          </div>
                          <div className="trip-meta-item">
                            Experience: <strong>{room.experienceLevel}</strong>
                          </div>
                          <div className="trip-meta-item">
                            Fitness: <strong>{room.fitnessLevel}</strong>
                          </div>
                          <div className="trip-meta-item">
                            Group Budget: <strong>{room.budget}</strong>
                          </div>
                          <div className="trip-meta-item">
                            Spots: <strong>{room.members.length} / {room.groupSize} filled</strong>
                          </div>
                        </div>

                        <div className="trip-card-footer">
                          <span style={{ fontSize: '0.78rem', color: 'var(--buddy-text-muted)' }}>
                            Organizer: <strong>{room.ownerName}</strong>
                          </span>

                          {isJoined ? (
                            <span className="badge badge-easy" style={{ fontSize: '0.72rem' }}>Joined Group</span>
                          ) : isPending ? (
                            <span className="badge badge-challenging" style={{ fontSize: '0.72rem' }}>Request Pending</span>
                          ) : (
                            <button 
                              className="btn btn-primary"
                              style={{ padding: '6px 12px', fontSize: '0.75rem', borderRadius: '8px' }}
                              onClick={() => handleSendJoinRequest(room)}
                            >
                              Join Expedition
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

              </div>
            )}

            {/* VIEW 2: SOCIAL FEED */}
            {activeTab === 'feed' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }} className="animate-fade-in">
                
                {/* Submit Social Post form */}
                <div className="feed-card" style={{ padding: '16px' }}>
                  <h3 style={{ fontSize: '0.98rem', fontFamily: 'var(--font-display)', marginBottom: '8px' }}>Share Trip Post or Search Partner</h3>
                  <form onSubmit={handleFeedSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <textarea 
                      className="form-control"
                      rows="3"
                      required
                      placeholder="e.g. Planning a weekend push to Cascade Ridge on June 12. Beginner friendly pace. Looking for 2 people near Bellevue..."
                      value={newPostText}
                      onChange={(e) => setNewPostText(e.target.value)}
                    ></textarea>
                    
                    <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-end', gap: '6px', padding: '8px 16px', fontSize: '0.85rem' }}>
                      <Send size={14} /> Post to Feed
                    </button>
                  </form>
                </div>

                {/* Feed Posts */}
                <div className="feed-container">
                  {feedPosts.map((post) => (
                    <div className="feed-card" key={post.id}>
                      <div className="feed-header">
                        <img src={post.avatar} alt={post.userName} style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }} />
                        <div className="feed-meta">
                          <span className="feed-author">{post.userName}</span>
                          <span className="feed-time">{post.timestamp}</span>
                        </div>
                      </div>

                      <p style={{ fontSize: '0.85rem', color: 'var(--buddy-text-dark)', lineHeight: '1.5' }}>
                        {post.text}
                      </p>

                      <div className="feed-actions">
                        <button className="feed-action-btn">
                          <Heart size={14} /> Like ({post.likes})
                        </button>
                        <button className="feed-action-btn">
                          <MessageSquare size={14} /> Comments ({post.commentsCount})
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

              </div>
            )}

            {/* VIEW 3: BROWSE ADVENTURERS */}
            {activeTab === 'adventurers' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }} className="animate-fade-in">
                
                {/* Search Header */}
                <div className="buddy-toolbar">
                  <div className="search-input-wrapper" style={{ maxWidth: 'none', width: '100%' }}>
                    <Search size={16} />
                    <input 
                      type="text" 
                      className="form-control" 
                      placeholder="Search hikers by name, rank, or experience..."
                      value={adventurerSearch}
                      onChange={(e) => setAdventurerSearch(e.target.value)}
                    />
                  </div>
                </div>

                {/* Adventurers Grid */}
                <div className="adventurers-grid">
                  {adventurers
                    .filter(a => a.id !== 'adv-alex') // Exclude current user
                    .filter(a => a.name.toLowerCase().includes(adventurerSearch.toLowerCase()) || a.experienceLevel.toLowerCase().includes(adventurerSearch.toLowerCase()))
                    .map((hiker) => {
                      const following = isFollowingUser(hiker.id);
                      return (
                        <div 
                          className="adventurer-card" 
                          key={hiker.id}
                          onClick={() => setSelectedAdventurer(hiker)}
                        >
                          <div className="adventurer-avatar-box">
                            <img src={hiker.avatar} alt={hiker.name} className="adventurer-avatar" />
                            {hiker.verified && (
                              <div className="verified-id-badge" title="Verified HYKR Passport ID">
                                ✓
                              </div>
                            )}
                          </div>

                          <h3 className="adventurer-name">{hiker.name}</h3>
                          <span style={{ fontSize: '0.72rem', color: 'var(--buddy-text-muted)', fontWeight: '700', textTransform: 'uppercase' }}>
                            Level {hiker.level} {hiker.rank}
                          </span>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '2px', color: 'var(--buddy-gold)', fontSize: '0.78rem' }}>
                            <Star size={12} fill="currentColor" /> <span>{hiker.rating.toFixed(1)}</span>
                          </div>

                          <p style={{ fontSize: '0.75rem', color: 'var(--buddy-text-muted)', height: '2.8rem', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', lineHeight: '1.4' }}>
                            {hiker.bio}
                          </p>

                          <div style={{ display: 'flex', gap: '8px', width: '100%', borderTop: '1px solid var(--buddy-border)', paddingTop: '10px', marginTop: '6px' }}>
                            <button 
                              className={`btn ${following ? 'btn-secondary' : 'btn-primary'}`}
                              style={{ flex: 1, padding: '4px', fontSize: '0.72rem', height: '30px' }}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleToggleFollow(hiker.id);
                              }}
                            >
                              {following ? 'Unfollow' : 'Follow'}
                            </button>
                            
                            <button 
                              className="btn btn-secondary"
                              style={{ flex: 1, padding: '4px', fontSize: '0.72rem', height: '30px' }}
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedAdventurer(hiker);
                              }}
                            >
                              Profile Detail
                            </button>
                          </div>
                        </div>
                      );
                    })}
                </div>

              </div>
            )}

            {/* VIEW 4: TRIP WORKSPACE ROOMS */}
            {activeTab === 'rooms' && (
              <div className="animate-fade-in">
                
                {/* Checking if user belongs to any active groups */}
                {tripRooms.filter(r => r.members.includes('adv-alex') || r.ownerId === 'adv-alex').length === 0 ? (
                  <div className="hykr-card text-center" style={{ padding: '60px var(--space-lg)' }}>
                    <div style={{ fontSize: '3rem', marginBottom: '12px' }}>🏕️</div>
                    <h3 style={{ fontSize: '1.25rem', marginBottom: '8px' }}>No Active Trip Workspaces</h3>
                    <p style={{ color: 'var(--buddy-text-muted)', fontSize: '0.85rem', marginBottom: '20px' }}>
                      To enter a Trip Room, either create a Trip Post or send join requests to other adventurers' trips.
                    </p>
                    <button className="btn btn-primary" onClick={() => setActiveTab('trips')}>
                      Browse Active Trips
                    </button>
                  </div>
                ) : (
                  <div className="room-container">
                    
                    {/* Header bar selection dropdown */}
                    <div className="room-header">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span className="room-title">Active Planner Rooms:</span>
                        <select 
                          value={selectedRoomId || ''} 
                          onChange={(e) => setSelectedRoomId(e.target.value)}
                          style={{ height: '36px', padding: '0 10px', borderRadius: '6px', border: '1.5px solid rgba(255,255,255,0.2)', backgroundColor: 'rgba(255,255,255,0.1)', color: 'var(--white)', outline: 'none', cursor: 'pointer', fontWeight: '700', fontSize: '0.85rem' }}
                        >
                          {tripRooms
                            .filter(r => r.members.includes('adv-alex') || r.ownerId === 'adv-alex')
                            .map(r => (
                              <option key={r.id} value={r.id} style={{ color: 'var(--buddy-text-dark)' }}>{r.trekName}</option>
                            ))
                          }
                        </select>
                      </div>

                      {activeRoom && (
                        <div style={{ display: 'flex', gap: '16px', fontSize: '0.78rem', opacity: 0.9 }}>
                          <span>📅 Date: <strong>{activeRoom.date}</strong></span>
                          <span> Spots: <strong>{activeRoom.members.length}/{activeRoom.groupSize} Filled</strong></span>
                        </div>
                      )}
                    </div>

                    {activeRoom && (
                      <div className="room-layout-grid">
                        
                        {/* 1. Left Side: Chats history */}
                        <div className="room-chat-panel">
                          
                          <div className="chat-history">
                            {chatMessages.filter(m => m.roomId === activeRoom.id).length === 0 ? (
                              <p style={{ fontStyle: 'italic', color: 'var(--buddy-text-muted)', fontSize: '0.78rem', textAlign: 'center', marginTop: '20px' }}>
                                Chat room active. Start coordination messaging.
                              </p>
                            ) : (
                              chatMessages
                                .filter(m => m.roomId === activeRoom.id)
                                .map((msg) => {
                                  const isMine = msg.userId === 'adv-alex';
                                  return (
                                    <div className={`chat-bubble-wrapper ${isMine ? 'mine' : 'others'}`} key={msg.id}>
                                      {!isMine && <span className="chat-bubble-author">{msg.userName}</span>}
                                      <div className="chat-bubble">{msg.text}</div>
                                    </div>
                                  );
                                })
                            )}
                            <div ref={chatBottomRef} />
                          </div>

                          <form onSubmit={handleSendChatMessage} className="chat-input-bar">
                            <input 
                              type="text" 
                              className="form-control" 
                              placeholder="Write coordination message..."
                              required
                              value={chatInput}
                              onChange={(e) => setChatInput(e.target.value)}
                              style={{ flexGrow: 1, fontSize: '0.85rem', height: '38px' }}
                            />
                            
                            <button type="submit" className="btn btn-primary" style={{ padding: '0 16px', height: '38px' }}>
                              <Send size={16} />
                            </button>
                          </form>

                        </div>

                        {/* 2. Right Side: Checklists, Notes, Weather, Members info */}
                        <div className="room-sidebar-panel">
                          
                          {/* Weather forecast */}
                          <div className="hykr-card" style={{ padding: '12px', gap: '6px' }}>
                            <span style={{ fontSize: '0.75rem', fontWeight: '750', color: 'var(--buddy-text-muted)', display: 'block', textTransform: 'uppercase' }}>
                              <Sun size={12} style={{ display: 'inline', marginRight: '4px', verticalAlign: 'text-bottom' }} /> Weather Simulation ({activeRoom.destination.split(',')[0]})
                            </span>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' }}>
                              <strong style={{ fontSize: '1.25rem', color: 'var(--buddy-green)' }}>{activeRoom.weather?.temp}</strong>
                              <span style={{ fontSize: '0.78rem', textAlign: 'right' }}>{activeRoom.weather?.forecast}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--buddy-text-muted)', marginTop: '4px' }}>
                              <span>Humidity: {activeRoom.weather?.humidity}</span>
                              <span>Wind: {activeRoom.weather?.wind}</span>
                            </div>
                          </div>

                          {/* Route checkpoints */}
                          <div className="hykr-card" style={{ padding: '12px', gap: '6px' }}>
                            <span style={{ fontSize: '0.75rem', fontWeight: '750', color: 'var(--buddy-text-muted)', display: 'block', textTransform: 'uppercase' }}>
                              <Map size={12} style={{ display: 'inline', marginRight: '4px', verticalAlign: 'text-bottom' }} /> Route Checkpoints
                            </span>
                            <ol style={{ paddingLeft: '16px', fontSize: '0.78rem', color: 'var(--buddy-text-dark)', display: 'flex', flexDirection: 'column', gap: '4px', marginTop: '4px' }}>
                              {activeRoom.routePlan?.map((route, i) => (
                                <li key={i}>{route}</li>
                              ))}
                            </ol>
                          </div>

                          {/* Shared checklist */}
                          <div className="hykr-card" style={{ padding: '12px', gap: '6px' }}>
                            <span style={{ fontSize: '0.75rem', fontWeight: '750', color: 'var(--buddy-text-muted)', display: 'block', textTransform: 'uppercase' }}>
                              <CheckSquare size={12} style={{ display: 'inline', marginRight: '4px', verticalAlign: 'text-bottom' }} /> Group Gear Checklist
                            </span>
                            <div className="room-checklist-list" style={{ marginTop: '4px' }}>
                              {activeRoom.checklist?.map((chk) => (
                                <label 
                                  key={chk.id} 
                                  className={`room-checklist-item ${chk.done ? 'completed' : ''}`}
                                  style={{ cursor: 'pointer' }}
                                >
                                  <input 
                                    type="checkbox" 
                                    checked={chk.done} 
                                    onChange={() => handleToggleChecklist(chk.id)} 
                                  />
                                  <span>{chk.task} <em style={{ fontSize: '0.68rem', color: 'var(--buddy-text-muted)' }}>({chk.assignedTo})</em></span>
                                </label>
                              ))}
                            </div>
                          </div>

                          {/* Shared notes */}
                          <div className="hykr-card" style={{ padding: '12px', gap: '6px' }}>
                            <span style={{ fontSize: '0.75rem', fontWeight: '750', color: 'var(--buddy-text-muted)', display: 'block', textTransform: 'uppercase' }}>
                              <FileText size={12} style={{ display: 'inline', marginRight: '4px', verticalAlign: 'text-bottom' }} /> Shared Notes
                            </span>
                            <textarea 
                              className="form-control"
                              rows="4"
                              value={activeRoom.sharedNotes}
                              onChange={(e) => handleUpdateNotes(e.target.value)}
                              style={{ fontSize: '0.75rem', resize: 'vertical', width: '100%', marginTop: '4px' }}
                            ></textarea>
                          </div>

                          {/* Room Members */}
                          <div className="hykr-card" style={{ padding: '12px', gap: '6px' }}>
                            <span style={{ fontSize: '0.75rem', fontWeight: '750', color: 'var(--buddy-text-muted)', display: 'block', textTransform: 'uppercase' }}>
                              👨‍👩‍👦 Member List ({activeRoom.members.length})
                            </span>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '6px' }}>
                              {activeRoom.members.map((memberId) => {
                                const memberObj = adventurers.find(a => a.id === memberId);
                                if (!memberObj) return null;
                                return (
                                  <div 
                                    key={memberId} 
                                    onClick={() => setSelectedAdventurer(memberObj)}
                                    style={{ display: 'flex', gap: '8px', alignItems: 'center', cursor: 'pointer', borderBottom: '1px solid var(--buddy-border)', paddingBottom: '6px' }}
                                  >
                                    <img src={memberObj.avatar} alt={memberObj.name} style={{ width: '28px', height: '28px', borderRadius: '50%', objectFit: 'cover' }} />
                                    <div style={{ minWidth: 0, flexGrow: 1 }}>
                                      <span style={{ fontWeight: '700', fontSize: '0.75rem', display: 'block', textOverflow: 'ellipsis', whiteSpace: 'nowrap', overflow: 'hidden' }}>
                                        {memberObj.name} {memberObj.verified && '✓'}
                                      </span>
                                      <span style={{ fontSize: '0.65rem', color: 'var(--buddy-text-muted)' }}>Emergency: {memberObj.emergencyContact}</span>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                        </div>

                      </div>
                    )}

                  </div>
                )}

              </div>
            )}

          </div>

        </div>

      </div>

      {/* MODAL 1: CREATE TRIP POST */}
      {showCreateTripModal && (
        <div 
          className="buddy-modal-overlay modal-lv1"
          onClick={() => setShowCreateTripModal(false)}
        >
          <div 
            className="admin-modal-card animate-fade-in"
            style={{ maxWidth: '600px', width: '100%', maxHeight: '90vh', overflowY: 'auto' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-modal-header">
              <h3>Create Trip Post</h3>
              <button className="admin-modal-close-btn" onClick={() => setShowCreateTripModal(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateTripSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="admin-form-grid">
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Trek Name</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    required 
                    placeholder="e.g. Kedarkantha Winter Summit"
                    value={tripTrekName}
                    onChange={(e) => setTripTrekName(e.target.value)}
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Destination</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    required 
                    placeholder="e.g. Uttarakhand, India"
                    value={tripDest}
                    onChange={(e) => setTripDest(e.target.value)}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '12px' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Departure Date</label>
                  <input 
                    type="date" 
                    className="form-control" 
                    required 
                    value={tripDate}
                    onChange={(e) => setTripDate(e.target.value)}
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Duration</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    placeholder="e.g. 5 Days"
                    value={tripDuration}
                    onChange={(e) => setTripDuration(e.target.value)}
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Max Group Size</label>
                  <input 
                    type="number" 
                    className="form-control" 
                    required 
                    value={tripSize}
                    onChange={(e) => setTripSize(e.target.value)}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Budget Level</label>
                  <select 
                    className="form-control"
                    value={tripBudget}
                    onChange={(e) => setTripBudget(e.target.value)}
                  >
                    <option value="Low">Low Budget</option>
                    <option value="Medium">Medium Budget</option>
                    <option value="High">High Budget</option>
                  </select>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Exp Required</label>
                  <select 
                    className="form-control"
                    value={tripExp}
                    onChange={(e) => setTripExp(e.target.value)}
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Fitness Level</label>
                  <select 
                    className="form-control"
                    value={tripFit}
                    onChange={(e) => setTripFit(e.target.value)}
                  >
                    <option value="Medium">Medium Fitness</option>
                    <option value="High">High Fitness</option>
                    <option value="Elite">Elite Athletic</option>
                  </select>
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Expedition Description</label>
                <textarea 
                  className="form-control" 
                  rows="3" 
                  required
                  placeholder="Detail your camp parameters, equipment requirements, packing schedules, and expectations..."
                  value={tripDesc}
                  onChange={(e) => setTripDesc(e.target.value)}
                  style={{ resize: 'vertical' }}
                ></textarea>
              </div>

              <div className="admin-modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowCreateTripModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Create Trip Post Workspace
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: USER PROFILE SHEETS */}
      {selectedAdventurer && (
        <div 
          className="buddy-modal-overlay modal-lv1"
          onClick={() => setSelectedAdventurer(null)}
        >
          <div 
            className="admin-modal-card animate-fade-in"
            style={{ maxWidth: '520px', width: '100%', padding: '24px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-modal-header" style={{ borderBottom: 'none', paddingBottom: 0 }}>
              <button className="admin-modal-close-btn" onClick={() => setSelectedAdventurer(null)} style={{ marginLeft: 'auto' }}>
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', alignItems: 'center', textAlign: 'center' }}>
              
              {/* Profile Top header */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '80px', height: '80px', position: 'relative' }}>
                  <img src={selectedAdventurer.avatar} alt={selectedAdventurer.name} style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover', border: '3px solid var(--buddy-green)' }} />
                  {selectedAdventurer.verified && (
                    <div className="verified-id-badge" style={{ width: '24px', height: '24px', fontSize: '0.85rem' }} title="Verified HYKR Hiker">✓</div>
                  )}
                </div>

                <div>
                  <h2 style={{ fontFamily: 'var(--font-headings)', fontSize: '1.25rem', fontWeight: '800' }}>
                    {selectedAdventurer.name}
                  </h2>
                  <span style={{ fontSize: '0.7rem', color: 'var(--buddy-text-muted)', textTransform: 'uppercase', fontWeight: '700' }}>
                    Level {selectedAdventurer.level} {selectedAdventurer.rank}
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--buddy-gold)', fontSize: '0.85rem', fontWeight: '700' }}>
                  <Star size={14} fill="currentColor" /> {selectedAdventurer.rating.toFixed(1)} Rating
                </div>
              </div>

              {/* Verified Badge / Emergency visibility */}
              {selectedAdventurer.verified ? (
                <div className="safety-check-verified-badge">
                  <ShieldCheck size={14} /> Verified HYKR ID Profile
                </div>
              ) : (
                <div className="safety-check-warning-badge">
                  ⚠️ Pending Verification Passport Audit
                </div>
              )}

              {/* Hiker specifications */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', width: '100%', backgroundColor: 'var(--buddy-bg-light)', padding: '12px', borderRadius: '8px', border: '1px solid var(--buddy-border)', fontSize: '0.78rem' }}>
                <div>
                  <span style={{ display: 'block', color: 'var(--buddy-text-muted)', fontSize: '0.7rem' }}>FITNESS</span>
                  <strong>{selectedAdventurer.fitnessLevel}</strong>
                </div>
                <div>
                  <span style={{ display: 'block', color: 'var(--buddy-text-muted)', fontSize: '0.7rem' }}>EXPERIENCE</span>
                  <strong>{selectedAdventurer.experienceLevel}</strong>
                </div>
                <div>
                  <span style={{ display: 'block', color: 'var(--buddy-text-muted)', fontSize: '0.7rem' }}>BUDGET</span>
                  <strong>{selectedAdventurer.budgetLevel}</strong>
                </div>
              </div>

              {/* Bio description */}
              <div style={{ textAlign: 'left', width: '100%', fontSize: '0.82rem', borderBottom: '1px solid var(--buddy-border)', paddingBottom: '12px' }}>
                <strong>About Me:</strong>
                <p style={{ color: 'var(--buddy-text-muted)', marginTop: '4px' }}>{selectedAdventurer.bio}</p>
              </div>

              {/* Achievements & History */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', width: '100%', textAlign: 'left', fontSize: '0.8rem' }}>
                <div>
                  <strong>Trek History:</strong>
                  <ul style={{ paddingLeft: '16px', listStyle: 'disc', color: 'var(--buddy-text-muted)', marginTop: '4px' }}>
                    {selectedAdventurer.trekHistory.map((trek, i) => (
                      <li key={i}>{trek}</li>
                    ))}
                  </ul>
                </div>
                
                <div>
                  <strong>Achievements Badges:</strong>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '4px' }}>
                    {selectedAdventurer.achievements.map((ach, i) => (
                      <span key={i} className="badge badge-easy" style={{ fontSize: '0.62rem', padding: '2px 6px' }}>🏆 {ach}</span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Buttons: Follow, Report, Emergency details */}
              <div style={{ display: 'flex', gap: '10px', width: '100%', borderTop: '1px solid var(--buddy-border)', paddingTop: '16px', marginTop: '6px' }}>
                <button 
                  className={`btn ${isFollowingUser(selectedAdventurer.id) ? 'btn-secondary' : 'btn-primary'}`}
                  style={{ flex: 2, height: '38px', fontSize: '0.85rem' }}
                  onClick={() => handleToggleFollow(selectedAdventurer.id)}
                >
                  {isFollowingUser(selectedAdventurer.id) ? 'Unfollow Adventurer' : 'Follow Adventurer'}
                </button>

                <button 
                  className="btn btn-secondary"
                  style={{ flex: 1, height: '38px', fontSize: '0.85rem', color: 'var(--buddy-red)', borderColor: 'var(--buddy-red)', gap: '4px' }}
                  onClick={() => {
                    setShowReportModal(true);
                  }}
                >
                  <UserX size={14} /> Report User
                </button>
              </div>

              {/* Emergency Contact */}
              <div className="emergency-contact-box">
                🛡️ <strong>Safety Contact Visibility:</strong> {selectedAdventurer.emergencyContact} | Blood Profile: {selectedAdventurer.bloodType}
              </div>

            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: REPORT USER INPUT */}
      {showReportModal && selectedAdventurer && (
        <div 
          className="buddy-modal-overlay modal-lv2"
          onClick={() => setShowReportModal(false)}
        >
          <div 
            className="admin-modal-card animate-fade-in"
            style={{ maxWidth: '420px', width: '100%', padding: '20px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-modal-header">
              <h3>Flag Hiker Profile</h3>
              <button className="admin-modal-close-btn" onClick={() => setShowReportModal(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleReportUserSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <p style={{ fontSize: '0.82rem', color: 'var(--buddy-text-muted)', lineHeight: '1.4' }}>
                You are flagging user <strong>{selectedAdventurer.name}</strong>. Please describe the safety violation, solicitation activity, or inappropriate communication logs.
              </p>

              <div className="form-group">
                <label className="form-label">Audit Violation Reason</label>
                <textarea 
                  className="form-control"
                  rows="4"
                  required
                  placeholder="Provide logs context or profile concerns..."
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  style={{ resize: 'vertical' }}
                ></textarea>
              </div>

              <div className="admin-modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowReportModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-danger" style={{ gap: '6px' }}>
                  <ShieldAlert size={14} /> Submit Audit File
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
