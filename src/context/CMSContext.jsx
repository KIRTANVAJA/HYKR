import React, { createContext, useContext, useState, useEffect } from 'react';
import { DEFAULT_TRAILS, DEFAULT_BADGES, DEFAULT_JOURNALS } from '../data/mockData';
import { INITIAL_PRODUCTS, INITIAL_CATEGORIES } from '../data/shopMockData';
import { 
  INITIAL_ADVENTURERS, INITIAL_TRIP_ROOMS, INITIAL_CHAT_MESSAGES, 
  INITIAL_FEED_POSTS, INITIAL_SAFETY_REPORTS 
} from '../data/trekBuddyMockData';

const CMSContext = createContext(null);

export function useCMS() {
  const context = useContext(CMSContext);
  if (!context) {
    throw new Error('useCMS must be used within a CMSProvider');
  }
  return context;
}

// Utility to read from Local Storage (checking both prefixed and non-prefixed fallback keys)
function getStorageItem(key, defaultValue) {
  try {
    const prefixed = localStorage.getItem(`hykr_react_${key}`);
    if (prefixed !== null) return JSON.parse(prefixed);
    
    const plain = localStorage.getItem(key);
    if (plain !== null) return JSON.parse(plain);
    
    return defaultValue;
  } catch (e) {
    console.warn(`Failed to read key ${key} from Local Storage`, e);
    return defaultValue;
  }
}

// Utility to write to Local Storage
function setStorageItem(key, value) {
  try {
    localStorage.setItem(`hykr_react_${key}`, JSON.stringify(value));
    // Mirror write to plain key to support legacy files if any
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn(`Failed to write key ${key} to Local Storage`, e);
  }
}

export function CMSProvider({ children }) {
  // --- 1. Homepage Config State ---
  const defaultHomepage = {
    hero: {
      subtitle: "Conquer the Outdoors",
      title: "Your Next Epic Hiking Adventure Awaits",
      description: "Discover thousands of scenic trails, track live GPS hiking metrics, collect digital trekking stamps, and coordinate expeditions in one premium hiking platform.",
      backgroundImage: "https://images.unsplash.com/photo-1454496522488-7a8e488e8606?w=1600&auto=format&fit=crop&q=80"
    },
    sections: [
      { id: "categories", name: "Ecosystem Categories", enabled: true },
      { id: "features", name: "Core Features", enabled: true },
      { id: "popular_treks", name: "Popular Curated Treks", enabled: true },
      { id: "shop_marketplace", name: "Gear Marketplace", enabled: true },
      { id: "featured_journals", name: "Featured Hiker Journals", enabled: true },
      { id: "statistics", name: "Statistics Banner", enabled: true },
      { id: "testimonials", name: "Hiker Testimonials", enabled: true }
    ],
    features: [
      { id: "feat-1", icon: "Compass", title: "Trail Discovery", description: "Browse thousands of scenic routes with details on difficulty, length, terrain, and verified camper maps." },
      { id: "feat-2", icon: "Activity", title: "GPS Tracker", description: "Track speed, elevation gains, heart rates, and calories burned with browser GPS simulators." },
      { id: "feat-3", icon: "Award", title: "Digital Passport", description: "Collect stamps for conquered peaks, accumulate experience points (XP), and unlock rare explorer badges." },
      { id: "feat-4", icon: "Users", title: "Sherpa Bookings", description: "Secure local verified GuideSherpas or coordinate equipment lists using shared checklist hubs." },
      { id: "feat-5", icon: "BookOpen", title: "Hiker Journals", description: "Publish base64 trail notes and photos, review backcountry campsite ratings, and post guides." },
      { id: "feat-6", icon: "ShieldCheck", title: "SOS Beacons", description: "Set automatic check-in timers to safeguard your hikes. Activates satellite rescue alerts if missed." }
    ],
    statistics: [
      { id: "stat-1", number: "15K+", label: "Conquered Treks" },
      { id: "stat-2", number: "850+", label: "Mapped Trails" },
      { id: "stat-3", number: "400+", label: "GuideSherpas" },
      { id: "stat-4", number: "3.2M", label: "Meters Climbed" }
    ],
    testimonials: [
      {
        id: "test-1",
        rating: 5,
        quote: "The smart route planner and custom elevation charts are phenomenal. It made our Yosemite ridge hike scheduling much more predictable. The passport stamp checks are a fantastic motivator!",
        name: "Sarah Connor",
        role: "Yosemite Climber",
        avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&auto=format&fit=crop&q=80"
      },
      {
        id: "test-2",
        rating: 5,
        quote: "HYKR provides peace of mind with their check-in safety system. Knowing our team had an automatic SOS rescue beacon trigger allowed us to push through deep snow peaks comfortably.",
        name: "David Miller",
        role: "Backcountry Explorer",
        avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80"
      }
    ],
    footer: {
      description: "HYKR is a modern digital ecosystem combining trail discovery, GPS tracker metrics, safety beacons, and a digital trekking passport stamp book into one unified platform.",
      contactEmail: "safety@hykr.org",
      contactPhone: "+1 (555) 723-3897",
      contactAddress: "100 Cascade Lodge Way, Aspen, CO",
      socialLinks: [
        { platform: 'Twitter', url: 'https://twitter.com', icon: 'MessageSquare' },
        { platform: 'Instagram', url: 'https://instagram.com', icon: 'Camera' },
        { platform: 'Github', url: 'https://github.com', icon: 'Globe' }
      ],
      footerText: "© 2026 HYKR Backcountry Safety Alliance. All rights reserved."
    },
    navbar: {
      menuVisibility: {
        explore: true,
        track: true,
        community: true,
        shop: true,
        trekBuddy: true,
        moreDropdown: true
      },
      links: [
        { label: "Explore", path: "/trails", icon: "Compass" },
        { label: "Track", path: "/gps-tracking", icon: "Activity" },
        { label: "Community", path: "/community", icon: "Users" },
        { label: "Shop", path: "/shop", icon: "ShoppingBag" },
        { label: "Trek Buddy", path: "/trek-buddy", icon: "Users" }
      ]
    }
  };
  const [homepageContent, setHomepageContent] = useState(() => {
    const stored = getStorageItem('homepage_content', defaultHomepage);
    
    // Merge sections defensively to ensure newly added sections exist
    let mergedSections = [...defaultHomepage.sections];
    if (stored && stored.sections) {
      const storedSecs = stored.sections;
      const missing = defaultHomepage.sections.filter(ds => !storedSecs.some(ss => ss.id === ds.id));
      mergedSections = [...storedSecs, ...missing];
    }

    return {
      ...defaultHomepage,
      ...stored,
      sections: mergedSections,
      footer: {
        ...defaultHomepage.footer,
        ...(stored?.footer || {})
      },
      navbar: {
        ...defaultHomepage.navbar,
        ...(stored?.navbar || {})
      }
    };
  });

  // --- 2. Hiker Session & Users ---
  const defaultUsers = [
    { id: "u-1", name: "Alex Thorne", email: "alex.thorne@gmail.com", phone: "+1 (555) 392-0192", password: "password123", bloodType: "O-Positive", rank: "Mountain Scout", level: 4, currentXp: 1250, nextXp: 3000, permitsApproved: 3, medicalNotes: "Penicillin allergy. Carries asthma inhaler.", status: "active", isVerified: true },
    { id: "u-2", name: "Elena Rostova", email: "elena.r@gmail.com", phone: "+1 (555) 289-4829", password: "password123", bloodType: "A-Negative", rank: "Expedition Leader", level: 7, currentXp: 450, nextXp: 6370, permitsApproved: 12, medicalNotes: "No major allergies. Prior altitude sickness history.", status: "active", isVerified: true },
    { id: "u-3", name: "Marcus Miller", email: "marcus.miller@outlook.com", phone: "+1 (555) 892-0192", password: "password123", bloodType: "B-Positive", rank: "Mountain Scout", level: 5, currentXp: 2100, nextXp: 4200, permitsApproved: 4, medicalNotes: "Severe bee sting allergy. Carries EpiPen.", status: "active", isVerified: false },
    { id: "u-4", name: "Clara Oswald", email: "clara.oswald@gmail.com", phone: "+1 (555) 389-9182", password: "password123", bloodType: "AB-Positive", rank: "Mountain Novice", level: 1, currentXp: 120, nextXp: 1000, permitsApproved: 0, medicalNotes: "No medical notes listed.", status: "suspended", isVerified: false },
    { id: "u-5", name: "Steven Grant", email: "steven.grant@museum.org", phone: "+1 (555) 109-2918", password: "password123", bloodType: "O-Positive", rank: "Mountain Scout", level: 3, currentXp: 950, nextXp: 2200, permitsApproved: 1, medicalNotes: "Frequent sleepwalker. Carry safety alarms.", status: "active", isVerified: false }
  ];
  const [user, setUser] = useState(() => getStorageItem('profile', null));
  const [users, setUsers] = useState(() => getStorageItem('global_users', defaultUsers));

  // --- 3. Trails & Permits ---
  // Ensure default trails have status='published', isDeleted=false
  const prepTrails = DEFAULT_TRAILS.map(t => ({ ...t, status: t.status || 'published', isDeleted: !!t.isDeleted, isFeatured: !!t.isFeatured }));
  const [trails, setTrails] = useState(() => getStorageItem('global_trails', prepTrails));

  const defaultPermits = [
    { id: "permit-1", trailId: "trail-1", permitName: "Olympic Wilderness Camp Pass", fee: 8.00, season: "Year-round", applicationUrl: "https://www.recreation.gov/permits/233261", notes: "Required for overnight backcountry camps in Olympic National Park wilderness zones." },
    { id: "permit-2", trailId: "trail-3", permitName: "Half Dome Cable Lot Pass", fee: 10.00, season: "May - October", applicationUrl: "https://www.recreation.gov/permits/234674", notes: "Daily quota limits apply. Access to the summit cables requires lottery validation." },
    { id: "permit-3", trailId: "trail-4", permitName: "Zermatt Hörnli Refuge Berth", fee: 45.00, season: "June - September", applicationUrl: "https://www.zermatt.ch/en/climbing", notes: "Special permit is strictly bound to refuge shelter capacity restrictions." }
  ];
  const [permits, setPermits] = useState(() => getStorageItem('global_permits', defaultPermits));

  // --- 4. Products & Categories ---
  const prepProducts = INITIAL_PRODUCTS.map(p => ({ ...p, status: p.status || 'published', isDeleted: !!p.isDeleted, isFeatured: !!p.isFeatured }));
  const [products, setProducts] = useState(() => getStorageItem('shop_products', prepProducts));
  const [shopCategories, setShopCategories] = useState(() => getStorageItem('shop_categories', INITIAL_CATEGORIES));
  const [orders, setOrders] = useState(() => getStorageItem('shop_orders', []));
  const [cart, setCart] = useState(() => getStorageItem('shop_cart', []));
  const [wishlist, setWishlist] = useState(() => getStorageItem('shop_wishlist', []));

  // --- 5. Journals & Achievements ---
  const prepJournals = DEFAULT_JOURNALS.map(j => ({ ...j, status: j.status || 'published', isDeleted: !!j.isDeleted, isFeatured: !!j.isFeatured }));
  const [journals, setJournals] = useState(() => getStorageItem('journals', prepJournals));
  const [badges, setBadges] = useState(() => getStorageItem('badges', DEFAULT_BADGES));

  // --- 6. Community & Events ---
  const defaultEvents = [
    { id: "event-1", title: "Cascade Ridge Sunrise Climb", trailId: "trail-2", date: "June 14, 2026", organizer: "Elena Rostova", maxParticipants: 12, registeredParticipants: 8, description: "Strenuous early morning start. Meeting at trailhead at 3:00 AM. Bring headlamps, extra layer, and thermos flask.", status: 'published', isDeleted: false, participants: ["Elena Rostova", "Alex Thorne", "Marcus Miller"] },
    { id: "event-2", title: "Beginner Forest Photography Walk", trailId: "trail-1", date: "June 21, 2026", organizer: "Alex Thorne", maxParticipants: 18, registeredParticipants: 15, description: "Leisurely photography walk. We will discuss flora framing and filter exposures. Ideal for children and cameras.", status: 'published', isDeleted: false, participants: ["Alex Thorne", "Steven Grant"] }
  ];
  const [events, setEvents] = useState(() => getStorageItem('global_events', defaultEvents));

  const defaultPosts = [
    {
      id: "post-1",
      author: "Alex Thorne",
      content: "Planning a sunset hike up Cascade Ridge this Saturday. Weather forecast looks pristine! Anyone wants to carpool from Seattle?",
      date: "June 02, 2026",
      likes: 12,
      likedBy: [],
      comments: [
        { id: "c-1", author: "Elena Rostova", content: "I would love to join! I can drive.", date: "June 02, 2026" },
        { id: "c-2", author: "Marcus Miller", content: "Count me in, I'll bring some trail snacks.", date: "June 02, 2026" }
      ],
      isReported: false,
      reportReason: "",
      status: "published",
      isDeleted: false,
      isFeatured: false
    },
    {
      id: "post-2",
      author: "Elena Rostova",
      content: "Just a heads up! Spotted some fresh bear tracks near the Pine Creek camp site on Emerald Loop. Keep your bear canisters sealed tightly!",
      date: "June 01, 2026",
      likes: 24,
      likedBy: [],
      comments: [
        { id: "c-3", author: "Alex Thorne", content: "Thanks for the heads up, Elena! Good to know.", date: "June 01, 2026" }
      ],
      isReported: false,
      reportReason: "",
      status: "published",
      isDeleted: false,
      isFeatured: false
    },
    {
      id: "post-3",
      author: "HikerSpam2026",
      content: "★★★ CHEAP HIKING BOOTS! CLICK HERE FOR 90% DISCOUNT: http://scam-store-boots.com/offer ★★★",
      date: "May 31, 2026",
      likes: 0,
      likedBy: [],
      comments: [],
      isReported: true,
      reportReason: "Unsolicited commercial spam and suspicious links",
      status: "published",
      isDeleted: false,
      isFeatured: false
    },
    {
      id: "post-4",
      author: "Marcus Miller",
      content: "Is anyone heading up Half Dome without a permit? Can I buy a spare slot on your Wilderness Permit for Friday?",
      date: "May 30, 2026",
      likes: 2,
      likedBy: [],
      comments: [],
      isReported: true,
      reportReason: "Asking/offering black-market permit transfers",
      status: "published",
      isDeleted: false,
      isFeatured: false
    }
  ];
  const [posts, setPosts] = useState(() => getStorageItem('global_posts', defaultPosts));

  // --- 7. Trek Buddy states ---
  const [buddyAdventurers, setBuddyAdventurers] = useState(() => getStorageItem('buddy_adventurers', INITIAL_ADVENTURERS));
  const [buddyTripRooms, setBuddyTripRooms] = useState(() => getStorageItem('buddy_trip_rooms', INITIAL_TRIP_ROOMS));
  const [buddyChatMessages, setBuddyChatMessages] = useState(() => getStorageItem('buddy_chat_messages', INITIAL_CHAT_MESSAGES));
  const [buddyFeedPosts, setBuddyFeedPosts] = useState(() => getStorageItem('buddy_feed_posts', INITIAL_FEED_POSTS));
  const [buddyReports, setBuddyReports] = useState(() => getStorageItem('buddy_reports', INITIAL_SAFETY_REPORTS));
  const [buddyJoinRequests, setBuddyJoinRequests] = useState(() => getStorageItem('buddy_join_requests', []));
  const [buddyFollows, setBuddyFollows] = useState(() => getStorageItem('buddy_follows', []));

  // --- 8. SOS Alerts, Settings & Announcements ---
  const [sosRequests, setSosRequests] = useState(() => getStorageItem('global_sos_requests', []));
  const [completedHikes, setCompletedHikes] = useState(() => getStorageItem('completed_hikes', []));
  const [bookings, setBookings] = useState(() => getStorageItem('bookings', []));
  const [settings, setSettings] = useState(() => getStorageItem('settings', { distanceUnit: 'km', elevationUnit: 'm', profilePrivacy: 'public', showFeedActivity: true, allowNotifications: true }));

  const defaultAnnouncements = [
    { id: "ann-1", title: "Cascade High Pass Bridge Washout", type: "Safety Alert", content: "Heavy runoff has washed out the wooden bridge at km 4.2 of Cascade Summit trail. Overnight hikers must detour via East Ridge crossing.", dateBroadcast: "June 02, 2026", active: true },
    { id: "ann-2", title: "System Synchronization Maintenance", type: "System Maintenance", content: "Offline mapping tiles and GPX synchronization systems will undergo database performance tuning this Sunday between 02:00 AM and 04:00 AM UTC.", dateBroadcast: "May 29, 2026", active: false }
  ];
  const [announcements, setAnnouncements] = useState(() => getStorageItem('global_announcements', defaultAnnouncements));

  // --- Storage Syncer Effect ---
  useEffect(() => { setStorageItem('homepage_content', homepageContent); }, [homepageContent]);
  useEffect(() => { setStorageItem('profile', user); }, [user]);
  useEffect(() => { setStorageItem('global_users', users); }, [users]);
  useEffect(() => { setStorageItem('global_trails', trails); }, [trails]);
  useEffect(() => { setStorageItem('global_permits', permits); }, [permits]);
  useEffect(() => { setStorageItem('shop_products', products); }, [products]);
  useEffect(() => { setStorageItem('shop_categories', shopCategories); }, [shopCategories]);
  useEffect(() => { setStorageItem('shop_orders', orders); }, [orders]);
  useEffect(() => { setStorageItem('shop_cart', cart); }, [cart]);
  useEffect(() => { setStorageItem('shop_wishlist', wishlist); }, [wishlist]);
  useEffect(() => { setStorageItem('journals', journals); }, [journals]);
  useEffect(() => { setStorageItem('badges', badges); }, [badges]);
  useEffect(() => { setStorageItem('global_events', events); }, [events]);
  useEffect(() => { setStorageItem('global_posts', posts); }, [posts]);
  useEffect(() => { setStorageItem('buddy_adventurers', buddyAdventurers); }, [buddyAdventurers]);
  useEffect(() => { setStorageItem('buddy_trip_rooms', buddyTripRooms); }, [buddyTripRooms]);
  useEffect(() => { setStorageItem('buddy_chat_messages', buddyChatMessages); }, [buddyChatMessages]);
  useEffect(() => { setStorageItem('buddy_feed_posts', buddyFeedPosts); }, [buddyFeedPosts]);
  useEffect(() => { setStorageItem('buddy_reports', buddyReports); }, [buddyReports]);
  useEffect(() => { setStorageItem('buddy_join_requests', buddyJoinRequests); }, [buddyJoinRequests]);
  useEffect(() => { setStorageItem('buddy_follows', buddyFollows); }, [buddyFollows]);
  useEffect(() => { setStorageItem('global_sos_requests', sosRequests); }, [sosRequests]);
  useEffect(() => { setStorageItem('completed_hikes', completedHikes); }, [completedHikes]);
  useEffect(() => { setStorageItem('bookings', bookings); }, [bookings]);
  useEffect(() => { setStorageItem('settings', settings); }, [settings]);
  useEffect(() => { setStorageItem('global_announcements', announcements); }, [announcements]);

  // --- CRUD ACTIONS ---

  // 1. Homepage Content Operations
  const updateHomepage = (updates) => {
    setHomepageContent(prev => ({ ...prev, ...updates }));
  };

  // 2. Product operations
  const addProduct = (p) => {
    const newP = { id: `prod-${Date.now()}`, isDeleted: false, status: 'published', isFeatured: false, rating: 5.0, reviewsCount: 0, reviews: [], ...p };
    setProducts(prev => [...prev, newP]);
  };
  const updateProduct = (id, updates) => {
    setProducts(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
  };
  const deleteProduct = (id, hard = false) => {
    if (hard) {
      setProducts(prev => prev.filter(p => p.id !== id));
    } else {
      setProducts(prev => prev.map(p => p.id === id ? { ...p, isDeleted: true } : p));
    }
  };
  const restoreProduct = (id) => {
    setProducts(prev => prev.map(p => p.id === id ? { ...p, isDeleted: false } : p));
  };

  // 3. Trail operations
  const addTrail = (t) => {
    const newT = { id: `trail-${Date.now()}`, isDeleted: false, status: 'published', isFeatured: false, rating: 5.0, reviews: [], ...t };
    setTrails(prev => [...prev, newT]);
  };
  const updateTrail = (id, updates) => {
    setTrails(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
  };
  const deleteTrail = (id, hard = false) => {
    if (hard) {
      setTrails(prev => prev.filter(t => t.id !== id));
    } else {
      setTrails(prev => prev.map(t => t.id === id ? { ...t, isDeleted: true } : t));
    }
  };
  const restoreTrail = (id) => {
    setTrails(prev => prev.map(t => t.id === id ? { ...t, isDeleted: false } : t));
  };

  // 4. Permit operations
  const addPermit = (p) => {
    setPermits(prev => [...prev, { id: `permit-${Date.now()}`, ...p }]);
  };
  const updatePermit = (id, updates) => {
    setPermits(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
  };
  const deletePermit = (id) => {
    setPermits(prev => prev.filter(p => p.id !== id));
  };

  // 5. Event operations
  const addEvent = (ev) => {
    setEvents(prev => [...prev, { id: `event-${Date.now()}`, registeredParticipants: 0, participants: [], isDeleted: false, status: 'published', ...ev }]);
  };
  const updateEvent = (id, updates) => {
    setEvents(prev => prev.map(e => e.id === id ? { ...e, ...updates } : e));
  };
  const deleteEvent = (id, hard = false) => {
    if (hard) {
      setEvents(prev => prev.filter(e => e.id !== id));
    } else {
      setEvents(prev => prev.map(e => e.id === id ? { ...e, isDeleted: true } : e));
    }
  };
  const restoreEvent = (id) => {
    setEvents(prev => prev.map(e => e.id === id ? { ...e, isDeleted: false } : e));
  };
  const joinEvent = (eventId, hikerName) => {
    setEvents(prev => prev.map(e => {
      if (e.id === eventId) {
        const list = e.participants || [];
        if (list.includes(hikerName)) return e;
        const updatedParticipants = [...list, hikerName];
        return {
          ...e,
          participants: updatedParticipants,
          registeredParticipants: updatedParticipants.length
        };
      }
      return e;
    }));
  };
  const leaveEvent = (eventId, hikerName) => {
    setEvents(prev => prev.map(e => {
      if (e.id === eventId) {
        const list = e.participants || [];
        const updatedParticipants = list.filter(p => p !== hikerName);
        return {
          ...e,
          participants: updatedParticipants,
          registeredParticipants: updatedParticipants.length
        };
      }
      return e;
    }));
  };

  // 6. Announcements (Notifications)
  const addAnnouncement = (a) => {
    setAnnouncements(prev => [...prev, { id: `ann-${Date.now()}`, dateBroadcast: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }), active: true, ...a }]);
  };
  const updateAnnouncement = (id, updates) => {
    setAnnouncements(prev => prev.map(a => a.id === id ? { ...a, ...updates } : a));
  };
  const deleteAnnouncement = (id) => {
    setAnnouncements(prev => prev.filter(a => a.id !== id));
  };

  // 7. Hiker Users management
  const updateUser = (id, updates) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, ...updates } : u));
    // If the active logged in user is being updated, sync the profile state as well
    if (user && user.id === id) {
      setUser(prev => ({ ...prev, ...updates }));
    }
  };
  const toggleSuspendUser = (id) => {
    setUsers(prev => prev.map(u => {
      if (u.id === id) {
        const newStatus = u.status === 'suspended' ? 'active' : 'suspended';
        return { ...u, status: newStatus };
      }
      return u;
    }));
  };
  const toggleVerifyUser = (id) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, isVerified: !u.isVerified } : u));
  };

  // 8. Journals
  const addJournal = (j) => {
    setJournals(prev => [...prev, { id: `journ-${Date.now()}`, isDeleted: false, status: 'published', isFeatured: false, ...j }]);
  };
  const updateJournal = (id, updates) => {
    setJournals(prev => prev.map(j => j.id === id ? { ...j, ...updates } : j));
  };
  const deleteJournal = (id, hard = false) => {
    if (hard) {
      setJournals(prev => prev.filter(j => j.id !== id));
    } else {
      setJournals(prev => prev.map(j => j.id === id ? { ...j, isDeleted: true } : j));
    }
  };
  const restoreJournal = (id) => {
    setJournals(prev => prev.map(j => j.id === id ? { ...j, isDeleted: false } : j));
  };

  // 9. Community Posts & Comments
  const addPost = (p) => {
    setPosts(prev => [...prev, { id: `post-${Date.now()}`, date: new Date().toLocaleDateString(), likes: 0, likedBy: [], comments: [], isDeleted: false, status: 'published', isFeatured: false, ...p }]);
  };
  const deletePost = (id, hard = false) => {
    if (hard) {
      setPosts(prev => prev.filter(p => p.id !== id));
    } else {
      setPosts(prev => prev.map(p => p.id === id ? { ...p, isDeleted: true } : p));
    }
  };
  const restorePost = (id) => {
    setPosts(prev => prev.map(p => p.id === id ? { ...p, isDeleted: false } : p));
  };
  const updatePost = (id, updates) => {
    setPosts(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
  };
  const likePost = (postId, username) => {
    setPosts(prev => prev.map(p => {
      if (p.id === postId) {
        const likedBy = p.likedBy || [];
        const hasLiked = likedBy.includes(username);
        const updatedLikedBy = hasLiked ? likedBy.filter(u => u !== username) : [...likedBy, username];
        return {
          ...p,
          likedBy: updatedLikedBy,
          likes: updatedLikedBy.length
        };
      }
      return p;
    }));
  };
  const addComment = (postId, comment) => {
    setPosts(prev => prev.map(p => {
      if (p.id === postId) {
        const comments = p.comments || [];
        return {
          ...p,
          comments: [...comments, { id: `c-${Date.now()}`, date: new Date().toLocaleDateString(), ...comment }]
        };
      }
      return p;
    }));
  };
  const deleteComment = (postId, commentId) => {
    setPosts(prev => prev.map(p => {
      if (p.id === postId) {
        const comments = p.comments || [];
        return {
          ...p,
          comments: comments.filter(c => c.id !== commentId)
        };
      }
      return p;
    }));
  };

  // 10. Trek Buddy (Organizers & Trip plans)
  const removeTripRoom = (roomId) => {
    setBuddyTripRooms(prev => prev.filter(r => r.id !== roomId));
  };
  const featureTripRoom = (roomId) => {
    setBuddyTripRooms(prev => prev.map(r => r.id === roomId ? { ...r, isFeatured: !r.isFeatured } : r));
  };
  const verifyOrganizer = (advId) => {
    setBuddyAdventurers(prev => prev.map(a => a.id === advId ? { ...a, isVerified: !a.isVerified } : a));
  };

  // 11. Achievements (Badges) & XP Rules
  const addBadge = (b) => {
    setBadges(prev => [...prev, { id: `badge-${Date.now()}`, unlocked: false, ...b }]);
  };
  const updateBadge = (id, updates) => {
    setBadges(prev => prev.map(b => b.id === id ? { ...b, ...updates } : b));
  };
  const deleteBadge = (id) => {
    setBadges(prev => prev.filter(b => b.id !== id));
  };

  // --- BULK ACTIONS HELPER ---
  const applyBulkAction = (type, ids, action) => {
    const updateMap = {
      publish: { status: 'published' },
      draft: { status: 'draft' },
      feature: { isFeatured: true },
      unfeature: { isFeatured: false },
      soft_delete: { isDeleted: true },
      restore: { isDeleted: false }
    };

    const changes = updateMap[action];

    if (type === 'products') {
      if (action === 'delete_permanent') {
        setProducts(prev => prev.filter(x => !ids.includes(x.id)));
      } else {
        setProducts(prev => prev.map(x => ids.includes(x.id) ? { ...x, ...changes } : x));
      }
    } else if (type === 'trails') {
      if (action === 'delete_permanent') {
        setTrails(prev => prev.filter(x => !ids.includes(x.id)));
      } else {
        setTrails(prev => prev.map(x => ids.includes(x.id) ? { ...x, ...changes } : x));
      }
    } else if (type === 'events') {
      if (action === 'delete_permanent') {
        setEvents(prev => prev.filter(x => !ids.includes(x.id)));
      } else {
        setEvents(prev => prev.map(x => ids.includes(x.id) ? { ...x, ...changes } : x));
      }
    } else if (type === 'journals') {
      if (action === 'delete_permanent') {
        setJournals(prev => prev.filter(x => !ids.includes(x.id)));
      } else {
        setJournals(prev => prev.map(x => ids.includes(x.id) ? { ...x, ...changes } : x));
      }
    } else if (type === 'posts') {
      if (action === 'delete_permanent') {
        setPosts(prev => prev.filter(x => !ids.includes(x.id)));
      } else {
        setPosts(prev => prev.map(x => ids.includes(x.id) ? { ...x, ...changes } : x));
      }
    }
  };

  return (
    <CMSContext.Provider value={{
      homepageContent, updateHomepage,
      user, setUser,
      users, setUsers, updateUser, toggleSuspendUser, toggleVerifyUser,
      trails, setTrails, addTrail, updateTrail, deleteTrail, restoreTrail,
      permits, addPermit, updatePermit, deletePermit,
      products, setProducts, addProduct, updateProduct, deleteProduct, restoreProduct,
      shopCategories, setShopCategories,
      orders, setOrders,
      cart, setCart,
      wishlist, setWishlist,
      journals, setJournals, addJournal, updateJournal, deleteJournal, restoreJournal,
      badges, setBadges, addBadge, updateBadge, deleteBadge,
      events, addEvent, updateEvent, deleteEvent, restoreEvent, joinEvent, leaveEvent,
      posts, addPost, deletePost, restorePost, updatePost, likePost, addComment, deleteComment,
      announcements, addAnnouncement, updateAnnouncement, deleteAnnouncement,
      sosRequests, setSosRequests,
      completedHikes, setCompletedHikes,
      bookings, setBookings,
      settings, setSettings,
      
      // Buddy states
      buddyAdventurers, setBuddyAdventurers,
      buddyTripRooms, setBuddyTripRooms, removeTripRoom, featureTripRoom,
      buddyChatMessages, setBuddyChatMessages,
      buddyFeedPosts, setBuddyFeedPosts,
      buddyReports, setBuddyReports,
      buddyJoinRequests, setBuddyJoinRequests,
      buddyFollows, setBuddyFollows,
      verifyOrganizer,

      // Bulk actions
      applyBulkAction
    }}>
      {children}
    </CMSContext.Provider>
  );
}
