import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Compass, Activity, Users, Star, ShoppingBag, 
  MapPin, Calendar, Heart, MessageSquare, Award, Clock
} from 'lucide-react';
import Hero from '../../components/Hero/Hero';
import { useCMS } from '../../context/CMSContext';
import './Home.css';

export default function Home() {
  const navigate = useNavigate();
  const { 
    user, 
    trails, 
    products, 
    journals, 
    buddyTripRooms, setBuddyTripRooms,
    buddyAdventurers,
    posts, likePost,
    events, joinEvent,
    setCart
  } = useCMS();

  const [activeTab, setActiveTab] = useState('all');

  // Filter curated trails and products to only show featured published ones
  const publishedTrails = trails.filter(t => !t.isDeleted && t.status === 'published');
  const popularTrails = publishedTrails.filter(t => t.isFeatured).slice(0, 3);
  const fallbackPopular = popularTrails.length > 0 ? popularTrails : publishedTrails.slice(0, 3);

  const publishedProducts = products.filter(p => !p.isDeleted && p.status === 'published');
  const featuredProducts = publishedProducts.slice(0, 3);

  const publishedJournals = journals.filter(j => !j.isDeleted && j.status === 'published');
  const topJournals = publishedJournals.slice(0, 2);

  // Simulated geolocation distance calculations for Yosemite Valley (37.73, -119.55)
  const getNearbyDistance = (trail) => {
    if (trail.id === 'trail-3') return '0.2 miles away'; // Half Dome is in Yosemite
    // Hardcode simulated close-by distances for Yosemite Area
    if (trail.id === 'trail-1') return '14.5 miles away';
    if (trail.id === 'trail-2') return '26.8 miles away';
    return '42.1 miles away';
  };

  const handleJoinTrip = (roomId) => {
    if (!user) {
      navigate('/login');
      return;
    }
    setBuddyTripRooms(prev => prev.map(room => {
      if (room.id === roomId) {
        const members = room.members || [];
        if (members.includes(user.id)) {
          alert("You are already a member of this expedition room.");
          return room;
        }
        return { ...room, members: [...members, user.id] };
      }
      return room;
    }));
    alert("Expedition request confirmed! You have joined the room.");
  };

  const handleRegisterEvent = (eventId) => {
    if (!user) {
      navigate('/login');
      return;
    }
    joinEvent(eventId, user.name);
    alert("Event registration successful! Your slot is reserved.");
  };

  const handleAddToCart = (product) => {
    setCart(prevCart => {
      const existing = prevCart.find(item => item.id === product.id);
      if (existing) {
        return prevCart.map(item => 
          item.id === product.id 
            ? { ...item, quantity: item.quantity + 1 } 
            : item
        );
      }
      return [...prevCart, { ...product, quantity: 1 }];
    });
    alert(`${product.name} has been added to your gear list.`);
  };

  return (
    <div className="home-page animate-fade-in">
      <Hero />

      {/* SECTION 1: POPULAR TRAILS (Immersive Horizontal Cards) */}
      <section className="home-section container">
        <div className="section-header">
          <span className="section-pill">Recommended</span>
          <h2 className="home-section-title">Popular Curated Trails</h2>
          <p className="home-section-subtitle">Stunning landscapes and hand-picked hiking routes from our wilderness safety experts.</p>
        </div>

        <div className="horizontal-trails-list">
          {fallbackPopular.map((trail) => (
            <div key={trail.id} className="horizontal-trail-card hover-lift">
              <div className="trail-card-image-box">
                <img src={trail.imageUrl} alt={trail.name} />
                <span className={`difficulty-badge ${trail.difficulty.toLowerCase()}`}>
                  {trail.difficulty}
                </span>
              </div>
              <div className="trail-card-details">
                <div className="trail-card-header">
                  <span className="trail-region">{trail.region}</span>
                  <h3 className="trail-name" onClick={() => navigate(`/trails?id=${trail.id}`)}>{trail.name}</h3>
                </div>
                
                <p className="trail-description">{trail.description}</p>
                
                <div className="trail-specs-row">
                  <div className="spec-item">
                    <Compass size={16} />
                    <span>{trail.distance} km</span>
                  </div>
                  <div className="spec-item">
                    <Activity size={16} />
                    <span>+{trail.elevationGain} m Elevation</span>
                  </div>
                  <div className="spec-item">
                    <Clock size={16} />
                    <span>{trail.estDuration} hrs</span>
                  </div>
                  <div className="spec-item rating">
                    <Star size={16} fill="currentColor" />
                    <span>{trail.rating.toFixed(1)} ({trail.reviews} reviews)</span>
                  </div>
                </div>

                <div className="trail-card-actions">
                  <button 
                    onClick={() => navigate(`/trails?id=${trail.id}`)} 
                    className="btn btn-primary"
                  >
                    View Map Details
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 2: NEARBY ADVENTURES */}
      <section className="home-section-alt">
        <div className="container">
          <div className="section-header text-center">
            <span className="section-pill">GPS Proximity</span>
            <h2 className="home-section-title">Nearby Scenic Adventures</h2>
            <p className="home-section-subtitle">Trails calculated close to your location in <strong>Yosemite Valley, CA</strong>.</p>
          </div>

          <div className="nearby-trails-grid">
            {publishedTrails.slice(0, 3).map((trail) => (
              <div key={trail.id} className="nearby-trail-card hover-lift" onClick={() => navigate(`/trails?id=${trail.id}`)}>
                <div className="nearby-img-container">
                  <img src={trail.imageUrl} alt={trail.name} />
                  <div className="proximity-badge-overlay">
                    <MapPin size={14} />
                    <span>{getNearbyDistance(trail)}</span>
                  </div>
                </div>
                <div className="nearby-card-body">
                  <span className="nearby-region">{trail.region}</span>
                  <h4 className="nearby-title">{trail.name}</h4>
                  <div className="nearby-footer">
                    <span className={`difficulty-dot ${trail.difficulty.toLowerCase()}`}></span>
                    <span className="nearby-difficulty">{trail.difficulty}</span>
                    <span className="nearby-dot">&bull;</span>
                    <span className="nearby-dist">{trail.distance} km loop</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3: TREK BUDDY (Expedition Room Planner) */}
      <section className="home-section container">
        <div className="section-header">
          <span className="section-pill">Coordinated Expeditions</span>
          <h2 className="home-section-title">Trek Buddy Expedition Planner</h2>
          <p className="home-section-subtitle">Join upcoming hikes and alpine ascents coordinated by verified safety leads.</p>
        </div>

        <div className="expeditions-grid">
          {buddyTripRooms.slice(0, 3).map((room) => {
            const organizer = buddyAdventurers.find(a => a.id === room.ownerId || a.name === room.ownerName) || {};
            const slotsCount = room.members ? room.members.length : 1;
            const slotsLimit = room.groupSize || 6;
            
            return (
              <div key={room.id} className="expedition-card hykr-card">
                <div className="expedition-owner">
                  <img src={organizer.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100"} alt={room.ownerName} />
                  <div className="owner-meta">
                    <div className="owner-name-row">
                      <strong>{room.ownerName}</strong>
                      {organizer.verified && (
                        <span className="verified-badge-pill" title="Verified Safety Lead">
                          <Award size={12} /> Verified
                        </span>
                      )}
                    </div>
                    <span>Organizing Lead</span>
                  </div>
                </div>

                <div className="expedition-details">
                  <h3 className="expedition-trek">{room.trekName}</h3>
                  <span className="expedition-dest">📍 {room.destination}</span>
                  <p className="expedition-desc">{room.description}</p>
                </div>

                <div className="expedition-tags">
                  <span className="exp-tag">📅 {room.date}</span>
                  <span className="exp-tag">⏱️ {room.duration}</span>
                  <span className="exp-tag difficulty">💪 {room.experienceLevel}</span>
                </div>

                <div className="expedition-footer">
                  <div className="slots-progress-container">
                    <div className="slots-header">
                      <span>Group Status</span>
                      <strong>{slotsCount} / {slotsLimit} Hikers</strong>
                    </div>
                    <div className="slots-progress-bar">
                      <div 
                        className="slots-progress-fill" 
                        style={{ width: `${(slotsCount / slotsLimit) * 100}%` }}
                      ></div>
                    </div>
                  </div>

                  <button 
                    onClick={() => handleJoinTrip(room.id)}
                    className="btn btn-secondary w-100"
                    style={{ marginTop: '16px' }}
                  >
                    Request to Join Team
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION 4: COMMUNITY HIGHLIGHTS (Feed Alerts & Hiker Journals) */}
      <section className="home-section-alt">
        <div className="container">
          <div className="section-header">
            <span className="section-pill">Live Wilderness Dispatch</span>
            <h2 className="home-section-title">Community Highlights & Journals</h2>
            <p className="home-section-subtitle">Real-time alerts, safety reports, and photo logs shared by backcountry hikers.</p>
          </div>

          <div className="community-highlights-row">
            {/* Left Column: Recent Backcountry Feed Warnings & Posts */}
            <div className="dispatch-feed-column">
              <h3 className="column-title">Recent Wilderness Reports</h3>
              <div className="dispatch-posts-list">
                {posts.filter(p => !p.isDeleted).slice(0, 2).map((post) => (
                  <div key={post.id} className="dispatch-post-card">
                    <div className="dispatch-post-header">
                      <div className="author-avatar-name">
                        <div className="avatar-placeholder">
                          {post.author.charAt(0)}
                        </div>
                        <div className="author-info">
                          <strong>{post.author}</strong>
                          <span>{post.date}</span>
                        </div>
                      </div>
                      {post.isReported && <span className="warning-flag-pill">Reported Spam</span>}
                    </div>
                    <p className="dispatch-post-content">{post.content}</p>
                    <div className="dispatch-post-footer">
                      <button 
                        onClick={() => likePost(post.id)}
                        className="feed-action-btn"
                      >
                        <Heart size={16} fill={post.likedBy?.includes(user?.name) ? "currentColor" : "none"} />
                        <span>{post.likes} Likes</span>
                      </button>
                      <button className="feed-action-btn" onClick={() => navigate('/community')}>
                        <MessageSquare size={16} />
                        <span>{post.comments ? post.comments.length : 0} Comments</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column: Featured Hiker Journals */}
            <div className="journals-featured-column">
              <h3 className="column-title">Featured Photo Journals</h3>
              <div className="journals-column-list">
                {topJournals.map((journal) => (
                  <div key={journal.id} className="home-journal-item hover-lift" onClick={() => navigate('/journal')}>
                    <div className="journal-item-img">
                      <img src={journal.imageUrl} alt={journal.title} />
                    </div>
                    <div className="journal-item-details">
                      <span className="journal-item-trail">🗺️ {journal.trailName}</span>
                      <h4 className="journal-item-title">{journal.title}</h4>
                      <p className="journal-item-excerpt">{journal.content}</p>
                      <div className="journal-item-meta">
                        <span className="author-name">By {journal.author}</span>
                        <div className="journal-item-rating">
                          {Array.from({ length: journal.rating }).map((_, i) => (
                            <Star key={i} size={12} fill="currentColor" color="var(--accent-gold)" />
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: FEATURED PRODUCTS */}
      <section className="home-section container">
        <div className="section-header text-center">
          <span className="section-pill">Shop Wilderness Gear</span>
          <h2 className="home-section-title">Field-Tested Equipment</h2>
          <p className="home-section-subtitle">Premium gear curated and field-tested by guides to secure your mountain ascents.</p>
        </div>

        <div className="home-products-grid">
          {featuredProducts.map((prod) => {
            const finalPrice = prod.discountPrice || prod.price;
            return (
              <div key={prod.id} className="premium-product-card hover-lift">
                <div className="product-image-container" onClick={() => navigate(`/shop/product/${prod.id}`)}>
                  <img src={prod.images?.[0] || "https://images.unsplash.com/photo-1522441815192-d9f04eb0615c?w=400"} alt={prod.name} />
                  {prod.discountPrice && (
                    <span className="discount-overlay-badge">SALE</span>
                  )}
                </div>
                
                <div className="product-body">
                  <div className="product-category-row">
                    <span className="product-cat">{prod.category}</span>
                    <span className="product-rating">★ {prod.rating ? prod.rating.toFixed(1) : '5.0'}</span>
                  </div>
                  <h4 className="product-name" onClick={() => navigate(`/shop/product/${prod.id}`)}>{prod.name}</h4>
                  
                  <div className="product-price-row">
                    <div className="prices">
                      {prod.discountPrice && (
                        <span className="original-price">${prod.price.toFixed(2)}</span>
                      )}
                      <span className="current-price">${finalPrice.toFixed(2)}</span>
                    </div>
                    <button 
                      onClick={() => handleAddToCart(prod)}
                      className="product-cart-btn"
                      title="Add to Wilderness List"
                    >
                      <ShoppingBag size={16} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION 6: UPCOMING EVENTS (Timeline Slots) */}
      <section className="home-section-alt">
        <div className="container">
          <div className="section-header text-center">
            <span className="section-pill">Hiker Schedule</span>
            <h2 className="home-section-title">Upcoming Group Hikes & Events</h2>
            <p className="home-section-subtitle">Reserve a slot in coordinated group activities and mountain wilderness courses.</p>
          </div>

          <div className="timeline-container">
            {events.filter(e => !e.isDeleted).slice(0, 3).map((ev, index) => {
              const participantsList = ev.participants || [];
              const slotsFilled = ev.registeredParticipants || participantsList.length;
              const slotsMax = ev.maxParticipants || 15;
              
              return (
                <div key={ev.id} className={`timeline-event-card ${index % 2 === 0 ? 'left-side' : 'right-side'}`}>
                  <div className="timeline-dot"></div>
                  <div className="timeline-content hykr-card">
                    <div className="timeline-date-row">
                      <span className="timeline-date-tag"><Calendar size={14} /> {ev.date}</span>
                      <span className="timeline-slots-filled">{slotsFilled} / {slotsMax} slots filled</span>
                    </div>
                    
                    <h3 className="timeline-event-title">{ev.title}</h3>
                    <p className="timeline-event-desc">{ev.description}</p>
                    
                    <div className="timeline-event-footer">
                      <span className="organizer-span">Lead: <strong>{ev.organizer}</strong></span>
                      <button 
                        onClick={() => handleRegisterEvent(ev.id)}
                        className="btn btn-primary btn-sm"
                        style={{ padding: '8px 16px', fontSize: '0.8rem' }}
                      >
                        Register Slot
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
