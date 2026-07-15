// HYKR - Mock Database Seed Data

export const DEFAULT_TRAILS = [
  {
    id: "trail-1",
    name: "Emerald Forest Loop",
    region: "Olympic National Park, WA",
    difficulty: "Easy",
    distance: 4.8, // km
    elevationGain: 120, // m
    estDuration: 1.5, // hours
    rating: 4.7,
    reviews: 142,
    description: "A lush, serene trail traversing old-growth redwood groves and tranquil stream bridges. Ideal for family hikes, bird watching, and beginner trail runs.",
    imageUrl: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=600&auto=format&fit=crop&q=80",
    startCoords: [47.8527, -123.8624],
    trackCoords: [
      [47.8527, -123.8624],
      [47.8541, -123.8610],
      [47.8560, -123.8595],
      [47.8575, -123.8612],
      [47.8580, -123.8630],
      [47.8568, -123.8655],
      [47.8549, -123.8660],
      [47.8533, -123.8645],
      [47.8527, -123.8624]
    ]
  },
  {
    id: "trail-2",
    name: "Cascade Ridge Summit",
    region: "Mt. Baker-Snoqualmie Wilderness, WA",
    difficulty: "Moderate",
    distance: 9.6,
    elevationGain: 580,
    estDuration: 3.5,
    rating: 4.9,
    reviews: 384,
    description: "An invigorating climb through cedar forests leading to an open ridgeline. Offers spectacular panoramic views of Mt. Baker and surrounding glacier peaks.",
    imageUrl: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600&auto=format&fit=crop&q=80",
    startCoords: [48.7767, -121.8144],
    trackCoords: [
      [48.7767, -121.8144],
      [48.7780, -121.8105],
      [48.7802, -121.8080],
      [48.7835, -121.8055],
      [48.7860, -121.8010],
      [48.7885, -121.7960],
      [48.7901, -121.7924], // Summit point
      [48.7885, -121.7960],
      [48.7860, -121.8010],
      [48.7835, -121.8055],
      [48.7802, -121.8080],
      [48.7780, -121.8105],
      [48.7767, -121.8144]
    ]
  },
  {
    id: "trail-3",
    name: "Half Dome Ascent",
    region: "Yosemite Valley, CA",
    difficulty: "Challenging",
    distance: 22.5,
    elevationGain: 1460,
    estDuration: 8.5,
    rating: 4.9,
    reviews: 1205,
    description: "A world-famous, high-stamina trek up the floor of Yosemite Valley. Climbs past Vernal and Nevada Falls, ending with the steel cable ascent up the granite dome summit.",
    imageUrl: "https://images.unsplash.com/photo-1426604966848-d7adac402bff?w=600&auto=format&fit=crop&q=80",
    startCoords: [37.7326, -119.5587],
    trackCoords: [
      [37.7326, -119.5587],
      [37.7288, -119.5442],
      [37.7262, -119.5332],
      [37.7250, -119.5255],
      [37.7292, -119.5100],
      [37.7370, -119.5020],
      [37.7420, -119.4950],
      [37.7460, -119.4930], // Half Dome Summit
      [37.7420, -119.4950],
      [37.7370, -119.5020],
      [37.7292, -119.5100],
      [37.7250, -119.5255],
      [37.7262, -119.5332],
      [37.7288, -119.5442],
      [37.7326, -119.5587]
    ]
  },
  {
    id: "trail-4",
    name: "Matterhorn Peak Skyway",
    region: "Zermatt, Valais, Switzerland",
    difficulty: "Expert",
    distance: 14.2,
    elevationGain: 1890,
    estDuration: 10.0,
    rating: 5.0,
    reviews: 94,
    description: "Strictly for mountaineers. Navigates technical glaciers, moraines, and vertical rock cables. Demands alpine experience, safety harnesses, and clear weather windows.",
    imageUrl: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&auto=format&fit=crop&q=80",
    startCoords: [45.9763, 7.6586],
    trackCoords: [
      [45.9763, 7.6586],
      [45.9782, 7.6625],
      [45.9805, 7.6690],
      [45.9790, 7.6740],
      [45.9760, 7.6785],
      [45.9745, 7.6830],
      [45.9780, 7.6890], // Peak refuge station
      [45.9745, 7.6830],
      [45.9760, 7.6785],
      [45.9790, 7.6740],
      [45.9805, 7.6690],
      [45.9782, 7.6625],
      [45.9763, 7.6586]
    ]
  }
];

export const DEFAULT_GUIDES = [
  {
    id: "guide-1",
    name: "Tashi Norgay",
    specialty: "Alpine Climbing",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80",
    rating: 5.0,
    tripsCount: 420,
    pricePerDay: 150,
    region: "Alpine Ranges / Cascade peaks",
    bio: "Descendant of legendary Himalayan mountaineers. Over 15 years experience routing glacial ascents and technical ice walls."
  },
  {
    id: "guide-2",
    name: "Sarah Jenkins",
    specialty: "Altitude Medical",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80",
    rating: 4.9,
    tripsCount: 294,
    pricePerDay: 120,
    region: "Yosemite & Sierra Nevada",
    bio: "Certified wilderness paramedic and high-altitude emergency responder. Specializes in technical rescue safety checklists."
  },
  {
    id: "guide-3",
    name: "Kenji Tanaka",
    specialty: "Survival Coach",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80",
    rating: 4.8,
    tripsCount: 186,
    pricePerDay: 100,
    region: "Pacific Northwest Wilderness",
    bio: "Former special ops wilderness survival instructor. Expert in navigation, shelters, water sourcing, and safety checklists."
  },
  {
    id: "guide-4",
    name: "Elena Rostova",
    specialty: "Nature Guide",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&auto=format&fit=crop&q=80",
    rating: 4.7,
    tripsCount: 312,
    pricePerDay: 80,
    region: "Appalachian & Coastal Trails",
    bio: "Backcountry naturalist and conservationist. Provides rich geological history, flora & fauna surveys, and low-impact camping."
  }
];

export const DEFAULT_CAMPSITES = [
  {
    id: "camp-1",
    name: "Pine Creek Wilderness Camp",
    trailId: "trail-1",
    coords: [47.8568, -123.8655],
    amenities: ["Bear Boxes", "Creek Water Access", "Flat Pitch Pads"],
    capacity: "8 sites",
    permitRequired: true
  },
  {
    id: "camp-2",
    name: "Cascade Meadow Ridge Site",
    trailId: "trail-2",
    coords: [48.7835, -121.8055],
    amenities: ["Windbreakers", "Pack-in Only", "Panoramic Viewports"],
    capacity: "4 sites",
    permitRequired: false
  },
  {
    id: "camp-3",
    name: "Little Yosemite Wilderness Base",
    trailId: "trail-3",
    coords: [37.7288, -119.5442],
    amenities: ["Composting Toilet", "Bear Locker Required", "Ranger Post"],
    capacity: "25 sites",
    permitRequired: true
  },
  {
    id: "camp-4",
    name: "Hörnli Refuge Glacier Shelf",
    trailId: "trail-4",
    coords: [45.9780, 7.6890],
    amenities: ["Safety Harness Anchors", "Thermal Pod Shells", "SOS Emergency Box"],
    capacity: "6 berths",
    permitRequired: true
  }
];

export const DEFAULT_BADGES = [
  {
    id: "badge-first-step",
    name: "First Step",
    desc: "Simulate and record your first GPS trek",
    icon: "🚶",
    xpValue: 200,
    unlocked: false,
    dateUnlocked: null
  },
  {
    id: "badge-mountain-summit",
    name: "Peak Conquered",
    desc: "Complete a challenging or expert level trail ascent",
    icon: "🏔️",
    xpValue: 500,
    unlocked: false,
    dateUnlocked: null
  },
  {
    id: "badge-safety-guru",
    name: "Safety Guru",
    desc: "Set up and complete a hike with smart safety check-in active",
    icon: "🛡️",
    xpValue: 300,
    unlocked: false,
    dateUnlocked: null
  },
  {
    id: "badge-pathfinder",
    name: "Pathfinder",
    desc: "Design and save a custom route in the Smart Planner",
    icon: "🗺️",
    xpValue: 400,
    unlocked: false,
    dateUnlocked: null
  },
  {
    id: "badge-sherpa-client",
    name: "Expeditioner",
    desc: "Secure a booking with a verified GuideSherpa",
    icon: "🎒",
    xpValue: 300,
    unlocked: false,
    dateUnlocked: null
  }
];

export const DEFAULT_JOURNALS = [
  {
    id: "post-1",
    author: "Elena Rostova",
    authorAvatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&auto=format&fit=crop&q=80",
    trailName: "Emerald Forest Loop",
    title: "Old Growth Redwoods & Mushroom Blooming",
    rating: 5,
    date: "June 01, 2026",
    content: "The forest is beautifully green today after the light morning drizzle. Spotted chanterelle mushrooms growing near the fallen logs by the creek crossing! Trail is extremely clear, family friendly, and perfect for testing new backpacks.",
    imageUrl: "https://images.unsplash.com/photo-1511497584788-876760111969?w=600&auto=format&fit=crop&q=80"
  },
  {
    id: "post-2",
    author: "Marcus Miller",
    authorAvatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80",
    trailName: "Cascade Ridge Summit",
    title: "Challenging wind gusts near the glacier dropoff",
    rating: 4,
    date: "May 29, 2026",
    content: "Beautiful weather on the approach, but once we cleared the treeline at km 4.5, winds spiked to around 45 km/h. Summit ridge views are completely unobstructed. Be sure to carry a windshell and thermal gloves even in summer!",
    imageUrl: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&auto=format&fit=crop&q=80"
  }
];

export const DEFAULT_PROFILE = {
  id: "u-1",
  name: "Alex Thorne",
  email: "alex.thorne@gmail.com",
  password: "password123",
  rank: "Mountain Scout",
  level: 4,
  currentXp: 1250,
  nextXp: 3000,
  bloodType: "O-Positive",
  phone: "+1 (555) 392-0192",
  medicalNotes: "Penicillin allergy. Carries asthma inhaler.",
  permitsApproved: 3
};
