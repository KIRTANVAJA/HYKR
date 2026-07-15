// HYKR Trek Buddy - Mock Database Seed

export const INITIAL_ADVENTURERS = [
  {
    id: "adv-alex",
    name: "Alex Thorne",
    level: 4,
    rank: "Mountain Scout",
    experienceLevel: "Intermediate",
    fitnessLevel: "High",
    budgetLevel: "Medium",
    rating: 4.8,
    verified: true,
    emergencyContact: "Mom (+1-555-982-1234)",
    bloodType: "O-Positive",
    trekHistory: ["Emerald Forest Loop", "Cascade Ridge Summit"],
    achievements: ["First Step", "Pathfinder"],
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80",
    bio: "Passionate backpacker exploring trails across the Pacific Northwest. Gear reviewer and photography enthusiast."
  },
  {
    id: "adv-sarah",
    name: "Sarah Jenkins",
    level: 7,
    rank: "Expedition Leader",
    experienceLevel: "Advanced",
    fitnessLevel: "Elite",
    budgetLevel: "High",
    rating: 4.9,
    verified: true,
    emergencyContact: "David Jenkins (+1-555-891-2311)",
    bloodType: "A-Positive",
    trekHistory: ["Half Dome Ascent", "Matterhorn Peak Skyway", "Everest Base Camp"],
    achievements: ["Peak Conquered", "Safety Guru", "Expeditioner"],
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80",
    bio: "Certified wilderness paramedic and high-altitude emergency responder. Alpine climber. Safety check-ins are my priority!"
  },
  {
    id: "adv-kenji",
    name: "Kenji Tanaka",
    level: 5,
    rank: "Survival Coach",
    experienceLevel: "Advanced",
    fitnessLevel: "Elite",
    budgetLevel: "Medium",
    rating: 4.8,
    verified: true,
    emergencyContact: "Akiko Tanaka (+1-555-731-0182)",
    bloodType: "B-Positive",
    trekHistory: ["Emerald Forest Loop", "Cascade Ridge Summit", "Half Dome Ascent"],
    achievements: ["Safety Guru", "Pathfinder"],
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80",
    bio: "Former wilderness survival coach. Let's plan challenging, safe trips and learn navigation skills together."
  },
  {
    id: "adv-elena",
    name: "Elena Rostova",
    level: 3,
    rank: "Mountain Novice",
    experienceLevel: "Beginner",
    fitnessLevel: "Medium",
    budgetLevel: "Low",
    rating: 4.7,
    verified: false,
    emergencyContact: "Misha Rostov (+1-555-812-4019)",
    bloodType: "O-Negative",
    trekHistory: ["Emerald Forest Loop"],
    achievements: ["First Step"],
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&auto=format&fit=crop&q=80",
    bio: "Botanist and bird-watching lover. Prefer slow-paced hikes, nature exploration, and good conversations."
  },
  {
    id: "adv-rohan",
    name: "Rohan Sharma",
    level: 6,
    rank: "Mountain Scout",
    experienceLevel: "Intermediate",
    fitnessLevel: "High",
    budgetLevel: "Medium",
    rating: 4.8,
    verified: true,
    emergencyContact: "Raj Sharma (+1-555-901-2834)",
    bloodType: "AB-Positive",
    trekHistory: ["Cascade Ridge Summit", "Kedarkantha Trek"],
    achievements: ["First Step", "Peak Conquered"],
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80",
    bio: "Enthusiastic winter trekker and scrambler. Visited the Himalayas twice. Let's conquer peaks!"
  },
  {
    id: "adv-priya",
    name: "Priya Nair",
    level: 2,
    rank: "Mountain Novice",
    experienceLevel: "Beginner",
    fitnessLevel: "Medium",
    budgetLevel: "Medium",
    rating: 4.5,
    verified: false,
    emergencyContact: "Nair Sr. (+1-555-401-2034)",
    bloodType: "A-Negative",
    trekHistory: ["Emerald Forest Loop"],
    achievements: ["First Step"],
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80",
    bio: "Beginner hiker looking for friendly groups to start doing weekend hikes. Interested in photography."
  }
];

export const INITIAL_TRIP_ROOMS = [
  {
    id: "room-kedarkantha",
    trekName: "Kedarkantha Winter Ascent",
    destination: "Uttarakhand, India",
    date: "2026-12-15",
    duration: "5 Days",
    budget: "Medium",
    experienceLevel: "Intermediate",
    fitnessLevel: "High",
    groupSize: 6,
    ownerId: "adv-sarah",
    ownerName: "Sarah Jenkins",
    description: "Planning a winter summit to the snow-covered Kedarkantha peak. Looking for intermediate hikers prepared for camping in negative temperatures.",
    members: ["adv-sarah", "adv-rohan"],
    routePlan: [
      "Dehradun to Sankri base camp (Drive)",
      "Sankri to Juda Ka Talab lake (Camp 1)",
      "Juda Ka Talab to Kedarkantha Base (Camp 2)",
      "Base to Summit and descend to Hargaon (Summit Push)",
      "Hargaon to Sankri and return to Dehradun"
    ],
    checklist: [
      { id: "chk-1", task: "Thermal layers & down jacket", assignedTo: "All", done: false },
      { id: "chk-2", task: "Crampons & microspikes for snow", assignedTo: "adv-sarah", done: true },
      { id: "chk-3", task: "High-calorie nutrition packs", assignedTo: "adv-rohan", done: false },
      { id: "chk-4", task: "Satellite emergency GPS device", assignedTo: "adv-sarah", done: true },
      { id: "chk-5", task: "Wilderness trauma first aid kit", assignedTo: "adv-sarah", done: true }
    ],
    sharedNotes: "Make sure you rent high ankle snow boots in Sankri if you don't own waterproof boots. Thermal flask is highly recommended to keep drinking water warm.",
    weather: {
      temp: "-6°C",
      forecast: "Snow showers and freezing winds",
      humidity: "85%",
      wind: "24 km/h"
    }
  },
  {
    id: "room-valley",
    trekName: "Valley of Flowers Photography Walk",
    destination: "Hemkund Sahib, India",
    date: "2026-08-10",
    duration: "4 Days",
    budget: "Low",
    experienceLevel: "Beginner",
    fitnessLevel: "Medium",
    groupSize: 8,
    ownerId: "adv-elena",
    ownerName: "Elena Rostova",
    description: "Coordinating a slow-paced nature exploration and flower species photography trip. Easy hikes, gorgeous alpine meadows.",
    members: ["adv-elena", "adv-priya"],
    routePlan: [
      "Haridwar to Govindghat (Drive)",
      "Govindghat to Ghangaria base (Trek)",
      "Ghangaria to Valley of Flowers (Exploration)",
      "Ghangaria to Hemkund Sahib lake (Optional trek)",
      "Return from Ghangaria to Rishikesh"
    ],
    checklist: [
      { id: "chk-v1", task: "Waterproof rain poncho & gear cover", assignedTo: "All", done: true },
      { id: "chk-v2", task: "Camera macro lens & extra batteries", assignedTo: "adv-elena", done: false },
      { id: "chk-v3", task: "Hydration pouch (2L min)", assignedTo: "adv-priya", done: false },
      { id: "chk-v4", task: "Personal insect repellent sprays", assignedTo: "All", done: false }
    ],
    sharedNotes: "Monsoon rains will be active, so pack 100% waterproof rain shells. A walking pole is highly useful to stabilize on muddy steps.",
    weather: {
      temp: "17°C",
      forecast: "Continuous light drizzle",
      humidity: "95%",
      wind: "8 km/h"
    }
  },
  {
    id: "room-half-dome",
    trekName: "Half Dome Sunrise Speed Push",
    destination: "Yosemite Valley, CA",
    date: "2026-07-04",
    duration: "1 Day",
    budget: "Low",
    experienceLevel: "Advanced",
    fitnessLevel: "Elite",
    groupSize: 4,
    ownerId: "adv-kenji",
    ownerName: "Kenji Tanaka",
    description: "Fast-paced endurance push up Half Dome. Starting trek at 4:00 AM to summit before the heat sets in and avoid cable queues. Cable permits ready.",
    members: ["adv-kenji", "adv-alex"],
    routePlan: [
      "Happy Isles Trailhead departure (4:00 AM)",
      "Vernal and Nevada Falls checkpoints",
      "Sub Dome switchbacks checkpoint",
      "Steel Cables climb to Half Dome Summit (Target 10:00 AM)",
      "Descend to Yosemite Valley floor"
    ],
    checklist: [
      { id: "chk-hd1", task: "Yosemite Wilderness Permits / Cable Wristbands", assignedTo: "adv-kenji", done: true },
      { id: "chk-hd2", task: "Grip rubber climbing gloves for steel cables", assignedTo: "All", done: false },
      { id: "chk-hd3", task: "3.5L of electrolyte hydration water", assignedTo: "adv-alex", done: true },
      { id: "chk-hd4", task: "High-beam headlamp for dawn navigation", assignedTo: "All", done: true }
    ],
    sharedNotes: "Do not attempt the cable climb if dark storm clouds begin forming. Thunderstorms make the granite dome highly slippery and dangerous.",
    weather: {
      temp: "24°C",
      forecast: "Sunny and clear skies. Low winds.",
      humidity: "35%",
      wind: "6 km/h"
    }
  }
];

export const INITIAL_CHAT_MESSAGES = [
  {
    roomId: "room-kedarkantha",
    id: "msg-k1",
    userId: "adv-sarah",
    userName: "Sarah Jenkins",
    text: "Welcome Rohan to the Kedarkantha trip chat room! I am packing safety harnesses and the medical trauma kit.",
    timestamp: "2026-06-03T10:14:00Z"
  },
  {
    roomId: "room-kedarkantha",
    id: "msg-k2",
    userId: "adv-rohan",
    userName: "Rohan Sharma",
    text: "Thanks Sarah! Super excited. I bought the Summit Trail 50L Backpack from the HYKR Shop. Ready for the snow!",
    timestamp: "2026-06-03T10:30:00Z"
  },
  {
    roomId: "room-kedarkantha",
    id: "msg-k3",
    userId: "adv-sarah",
    userName: "Sarah Jenkins",
    text: "Great! Make sure you also pack microspikes for the final summit ridge scramble, the ice can get tricky.",
    timestamp: "2026-06-03T10:45:00Z"
  },
  {
    roomId: "room-valley",
    id: "msg-v1",
    userId: "adv-elena",
    userName: "Elena Rostova",
    text: "Hi Priya! I added the waterproof ponchos to our shared checklist. It rains heavily in August.",
    timestamp: "2026-06-02T16:00:00Z"
  },
  {
    roomId: "room-half-dome",
    id: "msg-h1",
    userId: "adv-kenji",
    userName: "Kenji Tanaka",
    text: "Alex, are your cable climbing gloves packed? The steel cables are cold in the early morning.",
    timestamp: "2026-06-04T08:00:00Z"
  },
  {
    roomId: "room-half-dome",
    id: "msg-h2",
    userId: "adv-alex",
    userName: "Alex Thorne",
    text: "Yes Kenji! Got them ready. Also carrying 4 liters of water and energy snacks.",
    timestamp: "2026-06-04T08:15:00Z"
  }
];

export const INITIAL_FEED_POSTS = [
  {
    id: "feed-1",
    userId: "adv-sarah",
    userName: "Sarah Jenkins",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80",
    text: "Planning Kedarkantha Trek on Dec 15! We have 2 slots filled, need 4 more. Safe intermediate hikers, click Join Request on my active room post!",
    likes: 12,
    commentsCount: 3,
    timestamp: "2 hours ago"
  },
  {
    id: "feed-2",
    userId: "adv-elena",
    userName: "Elena Rostova",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&auto=format&fit=crop&q=80",
    text: "Looking for beginner hikers near Seattle/PNW for weekend nature walk loop hikes. Let's do bird-watching and slow trail walks!",
    likes: 8,
    commentsCount: 1,
    timestamp: "5 hours ago"
  },
  {
    id: "feed-3",
    userId: "adv-rohan",
    userName: "Rohan Sharma",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80",
    text: "Need 2 more members for Valley of Flowers flower blooming season. Photography equipment split. Leaving from Govindghat.",
    likes: 14,
    commentsCount: 4,
    timestamp: "1 day ago"
  }
];

export const INITIAL_SAFETY_REPORTS = [
  {
    id: "rep-1",
    reportedUserId: "adv-rohan",
    reportedUserName: "Rohan Sharma",
    reportedBy: "Priya Nair",
    reason: "Used inappropriate aggressive language inside the forum activity logs.",
    date: "2026-06-02",
    status: "pending" // pending, resolved, dismissed
  },
  {
    id: "rep-2",
    reportedUserId: "adv-priya",
    reportedUserName: "Priya Nair",
    reportedBy: "Kenji Tanaka",
    reason: "Simulating spam links advertising travel agencies inside trip notes.",
    date: "2026-06-03",
    status: "pending"
  }
];

export const SUGGESTED_BUDDIES = [
  { id: "adv-sarah", matchPct: 95, reason: "Matches your trail interest & Intermediate preference" },
  { id: "adv-kenji", matchPct: 88, reason: "Matches Elite fitness & Advanced pathing profiles" },
  { id: "adv-rohan", matchPct: 82, reason: "Matches Intermediate level & Medium budget" }
];
