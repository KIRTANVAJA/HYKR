import React, { useState, useEffect } from 'react';
import { Users, Tent, CheckSquare, Star, X, Plus, Search, MessageSquare, Flag, ThumbsUp } from 'lucide-react';
import { DEFAULT_GUIDES, DEFAULT_CAMPSITES } from '../../data/mockData';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { useCMS } from '../../context/CMSContext';
import './Community.css';

export default function Community({ 
  user, 
  bookings, 
  onSaveBookings, 
  onAwardXP,
  badges,
  onSaveBadges
}) {
  const { 
    posts, addPost, deletePost, updatePost, likePost, addComment, trails
  } = useCMS();

  const activeTrails = trails.filter(t => !t.isDeleted && t.status === 'published');

  const [activeTab, setActiveTab] = useState('guides'); // guides, campsites, checklist, forum
  
  // 1. Guides States
  const [guideSpecialty, setGuideSpecialty] = useState('all');
  const [bookingGuide, setBookingGuide] = useState(null);
  
  // Local Booking Form States
  const [bookingDate, setBookingDate] = useState('');
  const [bookingDays, setBookingDays] = useState(2);
  const [bookingTrailId, setBookingTrailId] = useState('');

  // 2. Campsites States
  const [campsiteQuery, setCampsiteQuery] = useState('');
  const [locations, setLocations] = useState([]);

  // 3. Forum States
  const [newPostText, setNewPostText] = useState('');
  const [commentInputs, setCommentInputs] = useState({});
  const [activeCommentPostId, setActiveCommentPostId] = useState(null);

  // 4. Checklist States (Custom items + initial ones)
  const defaultGear = [
    { id: "gear-1", name: "Backpack & Weather Cover", checked: true },
    { id: "gear-2", name: "GPS Navigator & Hand Compass", checked: true },
    { id: "gear-3", name: "High-Energy Trail Bars", checked: false },
    { id: "gear-4", name: "Wilderness Medical SOS Kit", checked: false },
    { id: "gear-5", name: "Water Filtration Filter", checked: false }
  ];
  const [checklist, setChecklist] = useLocalStorage('gear_checklist', defaultGear);
  const [newGearName, setNewGearName] = useState('');

  // Loading database on mount
  useEffect(() => {
    // 1. Load locations
    const rawLocs = localStorage.getItem('hykr_react_global_locations') || localStorage.getItem('global_locations');
    if (rawLocs) {
      setLocations(JSON.parse(rawLocs));
    } else {
      const seedLocations = DEFAULT_CAMPSITES.map(c => ({
        id: c.id,
        name: c.name,
        category: 'Campsite',
        coords: c.coords,
        amenities: c.amenities ? c.amenities.join(', ') : '',
        capacity: c.capacity,
        trailId: c.trailId,
        permitRequired: c.permitRequired
      }));
      localStorage.setItem('hykr_react_global_locations', JSON.stringify(seedLocations));
      localStorage.setItem('global_locations', JSON.stringify(seedLocations));
      setLocations(seedLocations);
    }
  }, []);

  const handleCreatePost = (e) => {
    e.preventDefault();
    if (!newPostText.trim()) return;
    addPost({
      author: user?.name || "Anonymous Hiker",
      content: newPostText.trim()
    });
    setNewPostText('');
  };

  const handleLikePost = (postId) => {
    const username = user?.name || "Anonymous Hiker";
    likePost(postId, username);
  };

  const handleAddComment = (postId) => {
    const text = commentInputs[postId]?.trim();
    if (!text) return;
    addComment(postId, {
      author: user?.name || "Anonymous Hiker",
      content: text
    });
    setCommentInputs({ ...commentInputs, [postId]: '' });
  };

  const handleDeletePost = (postId) => {
    if (window.confirm("Are you sure you want to delete this post permanently from the community feed?")) {
      deletePost(postId, true);
    }
  };

  const handleReportPost = (postId) => {
    const reason = prompt("Enter the reason for reporting this post:");
    if (!reason) return;
    updatePost(postId, { isReported: true, reportReason: reason });
    alert("Post reported successfully. Our team will review it.");
  };

  // Filtering Guides
  const filteredGuides = DEFAULT_GUIDES.filter(guide => {
    return guideSpecialty === 'all' || guide.specialty === guideSpecialty;
  });

  // Filtering Campsites
  const campsites = locations.filter(loc => loc.category === 'Campsite');
  const filteredCampsites = campsites.filter(camp => {
    const matchedTrail = activeTrails.find(t => t.id === camp.trailId);
    const trailName = matchedTrail ? matchedTrail.name.toLowerCase() : '';
    const query = campsiteQuery.toLowerCase();
    
    const amenitiesStr = typeof camp.amenities === 'string' ? camp.amenities : (camp.amenities ? camp.amenities.join(', ') : '');
    
    return camp.name.toLowerCase().includes(query) ||
           trailName.includes(query) ||
           amenitiesStr.toLowerCase().includes(query);
  });

  // Handle Guide Booking Modal Triggers
  const openBookingModal = (guide) => {
    setBookingGuide(guide);
    setBookingTrailId(activeTrails[0]?.id || '');
  };

  const handleBookingSubmit = (e) => {
    e.preventDefault();
    if (!bookingGuide || !bookingTrailId || !bookingDate) return;

    const matchedTrail = activeTrails.find(t => t.id === bookingTrailId) || { name: 'Unknown Trail' };
    const totalCost = bookingGuide.pricePerDay * bookingDays;

    const newBookingObj = {
      id: `booking-${Date.now()}`,
      guideId: bookingGuide.id,
      guideName: bookingGuide.name,
      trailName: matchedTrail.name,
      departureDate: bookingDate,
      durationDays: bookingDays,
      totalPrice: `$${totalCost}`
    };

    onSaveBookings([...bookings, newBookingObj]);

    // Unlock Expeditioner Badge
    const updatedBadges = badges.map(b => {
      if (b.id === 'badge-sherpa-client' && !b.unlocked) {
        return { ...b, unlocked: true, dateUnlocked: new Date().toLocaleDateString() };
      }
      return b;
    });
    onSaveBadges(updatedBadges);

    onAwardXP(300);

    alert(`🎒 Sherpa Guide booked successfully!\n\nGuide: ${bookingGuide.name}\nTrail: ${matchedTrail.name}\nDate: ${bookingDate}\n\nBooking loaded in dashboard calendars. Earned +300 XP!`);
    
    // Close modal
    setBookingGuide(null);
  };

  // Add custom checklist item
  const handleAddGearItem = (e) => {
    e.preventDefault();
    const name = newGearName.trim();
    if (!name) return;

    const newItem = {
      id: `gear-${Date.now()}`,
      name,
      checked: false
    };

    setChecklist([...checklist, newItem]);
    setNewGearName('');
  };

  const toggleChecklistCheckbox = (itemId) => {
    setChecklist(prev => prev.map(item => {
      if (item.id === itemId) return { ...item, checked: !item.checked };
      return item;
    }));
  };

  const removeChecklistItem = (itemId) => {
    setChecklist(prev => prev.filter(item => item.id !== itemId));
  };

  return (
    <div className="container community-page-container animate-fade-in">
      
      {/* Page Header */}
      <div className="community-header">
        <div>
          <h1 style={{ fontSize: '2rem' }}>Guides & Campsites Hub</h1>
          <p style={{ color: 'var(--text-muted)' }}>Secure expert local navigators and survey backcountry wilderness camps.</p>
        </div>
      </div>

      {/* Directory Tab Selection Bar */}
      <div className="community-tab-bar">
        <button 
          onClick={() => setActiveTab('guides')} 
          className={`btn ${activeTab === 'guides' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ gap: '8px', fontSize: '0.85rem' }}
        >
          <Users size={16} /> Verified GuideSherpas
        </button>

        <button 
          onClick={() => setActiveTab('campsites')} 
          className={`btn ${activeTab === 'campsites' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ gap: '8px', fontSize: '0.85rem' }}
        >
          <Tent size={16} /> Wilderness Campsites
        </button>

        <button 
          onClick={() => setActiveTab('forum')} 
          className={`btn ${activeTab === 'forum' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ gap: '8px', fontSize: '0.85rem' }}
        >
          <MessageSquare size={16} /> Discussion Forum
        </button>

        <button 
          onClick={() => setActiveTab('checklist')} 
          className={`btn ${activeTab === 'checklist' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ gap: '8px', fontSize: '0.85rem' }}
        >
          <CheckSquare size={16} /> Expeditions Checklist
        </button>
      </div>

      {/* TAB 1: Verified Guides */}
      {activeTab === 'guides' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Header filter options */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Browse specialized mountaineers and wilderness rescue leaders.</span>
            <select 
              className="form-control" 
              style={{ width: '220px', padding: '8px 12px' }}
              value={guideSpecialty}
              onChange={(e) => setGuideSpecialty(e.target.value)}
            >
              <option value="all">All Specialties</option>
              <option value="Alpine Climbing">Alpine Climbing</option>
              <option value="Altitude Medical">Altitude Medical</option>
              <option value="Survival Coach">Survival Coach</option>
              <option value="Nature Guide">Nature Guide</option>
            </select>
          </div>

          <div className="guides-directory-grid">
            {filteredGuides.map((guide) => (
              <div className="hykr-card guide-profile-card" key={guide.id}>
                <div className="guide-profile-header">
                  <img src={guide.avatar} alt={guide.name} className="guide-profile-avatar" />
                  <div>
                    <h4 className="guide-profile-name">{guide.name}</h4>
                    <span className="guide-profile-spec">{guide.specialty}</span>
                  </div>
                </div>

                <p className="guide-profile-bio">{guide.bio}</p>

                <div className="guide-profile-meta">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#FFB300', fontWeight: '700' }}>
                    <Star size={12} fill="currentColor" />
                    <span>{guide.rating.toFixed(1)} ({guide.tripsCount} trips)</span>
                  </div>
                  <strong style={{ color: 'var(--primary-green)', fontFamily: 'var(--font-display)' }}>
                    ${guide.pricePerDay}/day
                  </strong>
                </div>

                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>📍 Focus Region: {guide.region}</div>

                <button 
                  onClick={() => openBookingModal(guide)} 
                  className="btn btn-secondary" 
                  style={{ fontSize: '0.85rem', width: '100%', padding: '8px 0', border: '1.5px solid var(--primary-green)' }}
                >
                  Hire GuideSherpa
                </button>
              </div>
            ))}
          </div>

        </div>
      )}

      {/* TAB 2: Wilderness Campsites */}
      {activeTab === 'campsites' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Campsites search filter */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Find wilderness pitch zones, bear lockers, and water sources.</span>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <Search size={16} style={{ position: 'absolute', left: '12px', color: 'var(--text-muted)' }} />
              <input 
                type="text" 
                className="form-control" 
                style={{ paddingLeft: '38px', width: '250px', padding: '8px 12px 8px 38px' }}
                placeholder="Search amenities or trail..."
                value={campsiteQuery}
                onChange={(e) => setCampsiteQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="campsites-directory-grid">
            {filteredCampsites.map((camp) => {
              const matchedTrail = activeTrails.find(t => t.id === camp.trailId);
              return (
                <div className="hykr-card" key={camp.id} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <h4 style={{ fontSize: '1.1rem', color: 'var(--text-dark)' }}>{camp.name}</h4>
                    <span className={`badge ${camp.permitRequired ? 'badge-expert' : 'badge-easy'}`} style={{ fontSize: '0.65rem' }}>
                      {camp.permitRequired ? 'Permit Req' : 'No Permit'}
                    </span>
                  </div>

                  <span style={{ fontSize: '0.8rem', color: 'var(--primary-green)', fontWeight: '600', marginTop: '-10px' }}>
                    📍 {matchedTrail ? matchedTrail.name : 'Curated Trail'}
                  </span>

                  <div style={{ fontSize: '0.85rem' }}>Capacity limit: <strong>{camp.capacity}</strong></div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {(typeof camp.amenities === 'string' ? camp.amenities.split(',').map(s => s.trim()) : camp.amenities || []).map((a, i) => (
                      <span className="badge" style={{ backgroundColor: 'var(--bg-light)', border: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.7rem' }} key={i}>
                        {a}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      )}

      {/* TAB 3: Expedition Gear checklist */}
      {activeTab === 'checklist' && (
        <div className="checklist-container-grid">
          
          {/* Expedition checklist description and add item form */}
          <div className="hykr-card" style={{ height: 'fit-content' }}>
            <h3 className="widget-title">
              <CheckSquare size={20} style={{ color: 'var(--primary-green)' }} />
              Add Equipment
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '20px' }}>
              Ensure your pack contains survival essentials. Type a gear name below to add items to your active list.
            </p>

            <form onSubmit={handleAddGearItem} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className="form-group">
                <label className="form-label">Gear Name</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={newGearName}
                  onChange={(e) => setNewGearName(e.target.value)}
                  placeholder="e.g. Hiking Shell, Thermal Flask..."
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary">
                <Plus size={16} /> Add Item
              </button>
            </form>
          </div>

          {/* Checklist list */}
          <div className="hykr-card">
            <h3 className="widget-title">
              <CheckSquare size={20} style={{ color: 'var(--accent-gold)' }} />
              Active Pack Checklist ({checklist.filter(c => c.checked).length}/{checklist.length})
            </h3>
            
            <div className="checklist-list">
              {checklist.map((item) => (
                <div className={`checklist-item-row ${item.checked ? 'checked' : ''}`} key={item.id}>
                  <input 
                    type="checkbox" 
                    id={`gear-${item.id}`} 
                    className="checklist-chk-box"
                    checked={item.checked}
                    onChange={() => toggleChecklistCheckbox(item.id)}
                  />
                  <label htmlFor={`gear-${item.id}`} className="checklist-chk-label">
                    {item.name}
                  </label>
                  <button 
                    onClick={() => removeChecklistItem(item.id)}
                    style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
                  >
                    <X size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* TAB 4: Discussion Forum */}
      {activeTab === 'forum' && (
        <div className="forum-container-grid">
          <div className="forum-create-card">
            <h3 style={{ fontSize: '1.1rem', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <MessageSquare size={18} style={{ color: 'var(--primary-green)' }} />
              Share Backcountry Updates
            </h3>
            <form onSubmit={handleCreatePost} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <textarea
                className="form-control"
                rows="3"
                placeholder="Write something to the community (weather conditions, group meetups, gear queries...)"
                value={newPostText}
                onChange={(e) => setNewPostText(e.target.value)}
                maxLength={500}
                required
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Posting as <strong>{user?.name || "Anonymous Hiker"}</strong>
                </span>
                <button type="submit" className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
                  Post Update
                </button>
              </div>
            </form>
          </div>

          <div className="forum-posts-stack">
            {posts.filter(p => !p.isDeleted && p.status !== 'draft' && !p.isReported).length === 0 ? (
              <div style={{ textAlign: 'center', padding: '30px', border: '1.5px dashed var(--border-color)', borderRadius: '12px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                No community discussions yet. Be the first to share an update!
              </div>
            ) : (
              posts.filter(p => !p.isDeleted && p.status !== 'draft' && !p.isReported).map((post) => {
                const username = user?.name || "Anonymous Hiker";
                const likedBy = post.likedBy || [];
                const hasLiked = likedBy.includes(username);
                const comments = Array.isArray(post.comments) ? post.comments : [];
                const showComments = activeCommentPostId === post.id;

                return (
                  <div className="forum-post-card animate-fade-in" key={post.id}>
                    <div className="forum-post-header">
                      <div className="forum-post-meta">
                        <span className="forum-post-author" style={{ color: 'var(--primary-green)' }}>{post.author}</span>
                        <span className="forum-post-date">• {post.date}</span>
                      </div>
                      {post.author === username && (
                        <button
                          onClick={() => handleDeletePost(post.id)}
                          style={{ background: 'none', border: 'none', color: 'var(--danger-red)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                          title="Delete Post"
                        >
                          <X size={16} />
                        </button>
                      )}
                    </div>

                    <p className="forum-post-content">{post.content}</p>

                    <div className="forum-post-footer">
                      <div className="forum-post-actions">
                        <button 
                          onClick={() => handleLikePost(post.id)}
                          className={`forum-action-btn ${hasLiked ? 'liked' : ''}`}
                        >
                          <ThumbsUp size={14} fill={hasLiked ? "currentColor" : "none"} />
                          <span>{post.likes || 0} Likes</span>
                        </button>

                        <button 
                          onClick={() => setActiveCommentPostId(showComments ? null : post.id)}
                          className="forum-action-btn"
                        >
                          <MessageSquare size={14} />
                          <span>{comments.length} Comments</span>
                        </button>
                      </div>

                      {post.author !== username && (
                        <button 
                          onClick={() => handleReportPost(post.id)}
                          className="forum-action-btn flag-btn"
                          title="Report Post to Administrator"
                          style={{ color: 'var(--danger-red)', opacity: 0.7 }}
                        >
                          <Flag size={14} />
                          <span>Report</span>
                        </button>
                      )}
                    </div>

                    {/* Comments block dropdown */}
                    {showComments && (
                      <div className="forum-comments-section animate-fade-in">
                        <h4 style={{ fontSize: '0.8rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '4px', marginBottom: '8px' }}>
                          Comments ({comments.length})
                        </h4>
                        
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '180px', overflowY: 'auto' }}>
                          {comments.length === 0 ? (
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', padding: '6px 0' }}>
                              No comments yet. Write a response below!
                            </span>
                          ) : (
                            comments.map((c, i) => (
                              <div className="forum-comment-row" key={i}>
                                <div className="forum-comment-header">
                                  <span className="forum-comment-author">{c.author}</span>
                                  <span className="forum-comment-date">{c.date}</span>
                                </div>
                                <p className="forum-comment-content">{c.content}</p>
                              </div>
                            ))
                          )}
                        </div>

                        <div className="forum-comment-form">
                          <input 
                            type="text" 
                            className="form-control" 
                            placeholder="Write a reply..."
                            style={{ fontSize: '0.8rem', padding: '6px 10px' }}
                            value={commentInputs[post.id] || ''}
                            onChange={(e) => setCommentInputs({ ...commentInputs, [post.id]: e.target.value })}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleAddComment(post.id);
                            }}
                          />
                          <button 
                            onClick={() => handleAddComment(post.id)}
                            className="btn btn-primary"
                            style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                          >
                            Reply
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* OVERLAY MODAL: GuideSherpa booking page */}
      {bookingGuide && (
        <div className="booking-overlay-modal">
          <div className="booking-modal-content">
            <button 
              onClick={() => setBookingGuide(null)} 
              style={{ position: 'absolute', top: '20px', right: '20px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
            >
              <X size={20} />
            </button>
            
            <h3 style={{ fontSize: '1.25rem', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Users size={22} style={{ color: 'var(--primary-green)' }} />
              Secure {bookingGuide.name}
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '20px' }}>
              Book this verified guide. Schedules will update in dashboard calendars.
            </p>

            <form onSubmit={handleBookingSubmit}>
              <div className="form-group">
                <label className="form-label">Destination Peak</label>
                <select 
                  className="form-control" 
                  value={bookingTrailId} 
                  onChange={(e) => setBookingTrailId(e.target.value)}
                  required
                >
                  {activeTrails.map(t => (
                    <option key={t.id} value={t.id}>{t.name} ({t.distance} km)</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">Departure Date</label>
                  <input 
                    type="date" 
                    className="form-control" 
                    value={bookingDate} 
                    onChange={(e) => setBookingDate(e.target.value)}
                    required 
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Duration (Days)</label>
                  <input 
                    type="number" 
                    className="form-control" 
                    min="1" 
                    max="14"
                    value={bookingDays}
                    onChange={(e) => setBookingDays(parseInt(e.target.value))}
                    required 
                  />
                </div>
              </div>

              {/* Price Calculations */}
              <div className="booking-modal-summary">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span>Daily Rate:</span>
                  <strong>${bookingGuide.pricePerDay}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid rgba(27, 94, 32, 0.15)', paddingTop: '8px', fontWeight: '700' }}>
                  <span>Estimated total cost:</span>
                  <span style={{ color: 'var(--primary-green)' }}>${bookingGuide.pricePerDay * bookingDays}</span>
                </div>
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                Confirm Booking Plan
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
