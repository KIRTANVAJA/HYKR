// HYKR Shop - Mock Data Seed File

export const INITIAL_CATEGORIES = [
  "Backpacks",
  "Hiking Shoes",
  "Trekking Poles",
  "Tents",
  "Sleeping Bags",
  "Jackets",
  "Rain Gear",
  "Water Bottles",
  "Headlamps",
  "GPS Devices",
  "First Aid Kits",
  "Camping Equipment",
  "Nutrition & Energy Snacks",
  "Outdoor Accessories"
];

export const INITIAL_PRODUCTS = [
  {
    id: "prod-1",
    name: "Summit Trail 50L Expedition Pack",
    category: "Backpacks",
    price: 149.99,
    discountPrice: 129.99,
    stockQuantity: 24,
    sku: "BP-ST50L",
    rating: 4.8,
    images: [
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?w=600&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1501555088652-021faa106b9b?w=600&auto=format&fit=crop&q=80"
    ],
    description: "An ultralight, highly durable 50-liter backpack designed for multi-day alpine expeditions. Featuring an ergonomic suspension system, moisture-wicking backpanel, and quick-access hip pockets.",
    features: [
      "Ergonomic anti-gravity suspension system",
      "Integrated detachable rain cover in base",
      "Hydration reservoir sleeve (up to 3L compatible)",
      "Dual trekking pole loops and ice axe attachments",
      "Stretch mesh side pockets for water bottles"
    ],
    specifications: {
      "Capacity": "50 Liters",
      "Weight": "1.45 kg",
      "Material": "420D High-Tenacity Ripstop Nylon",
      "Dimensions": "75 x 33 x 28 cm",
      "Frame Type": "Internal Alloy Wire Frame"
    },
    reviews: [
      {
        user: "Liam Peterson",
        rating: 5,
        date: "2026-05-12",
        text: "Used this for a 4-day hike in the Cascades. Extremely comfortable, distributed the weight perfectly. The mesh back kept me cool."
      },
      {
        user: "Emily Chen",
        rating: 4,
        date: "2026-05-20",
        text: "Lots of smart pockets. Only issue is the hip belt can rub slightly if not adjusted perfectly. Otherwise great!"
      }
    ]
  },
  {
    id: "prod-2",
    name: "Vanguard 25L Daypack",
    category: "Backpacks",
    price: 69.99,
    discountPrice: null,
    stockQuantity: 15,
    sku: "BP-VG25L",
    rating: 4.5,
    images: [
      "https://images.unsplash.com/photo-1581655353564-df123a1eb820?w=600&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&auto=format&fit=crop&q=80"
    ],
    description: "The ultimate everyday trail pack. Clean, compact, and packed with utilities. Ideal for single-day hikes, summit pushes, or commutes.",
    features: [
      "Breathable air-mesh harness and shoulder straps",
      "Fleece-lined sunglasses/phone pocket",
      "Padded laptop sleeve (doubles as hydration pocket)",
      "Sternum strap with emergency whistle"
    ],
    specifications: {
      "Capacity": "25 Liters",
      "Weight": "0.78 kg",
      "Material": "210D Double Ripstop Nylon",
      "Dimensions": "48 x 28 x 20 cm"
    },
    reviews: [
      {
        user: "HikerJoe",
        rating: 5,
        date: "2026-04-18",
        text: "Excellent daypack. Fits exactly what I need: water, fleece, lunch, and medical kit. Highly recommend."
      }
    ]
  },
  {
    id: "prod-3",
    name: "Alpine Edge Waterproof Trail Boots",
    category: "Hiking Shoes",
    price: 179.99,
    discountPrice: 159.99,
    stockQuantity: 12,
    sku: "HS-AEWP",
    rating: 4.9,
    images: [
      "https://images.unsplash.com/photo-1520639888713-7851133b1ed0?w=600&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1608256246200-53e635b5b65f?w=600&auto=format&fit=crop&q=80"
    ],
    description: "Premium leather hiking boots with eVent waterproof membranes. Vibram Megagrip outsoles provide exceptional traction on muddy ascents and wet granite.",
    features: [
      "eVent waterproof breathable membrane",
      "Full-grain leather and abrasion-resistant mesh upper",
      "Vibram Megagrip outsoles with 5mm multi-directional lugs",
      "Protective rubber toe cap and heel stabilizer"
    ],
    specifications: {
      "Waterproofing": "eVent Membrane (Fully Waterproof)",
      "Weight (Pair)": "1.18 kg",
      "Outsole": "Vibram Megagrip Rubber",
      "Ankle Support": "High Profile",
      "Midsole": "Molded EVA Cushion"
    },
    reviews: [
      {
        user: "Trekker Sarah",
        rating: 5,
        date: "2026-05-02",
        text: "Zero break-in time! Took them straight out of the box onto a 15km mountain trek and didn't get a single blister. My feet stayed bone dry."
      }
    ]
  },
  {
    id: "prod-4",
    name: "Apex Trail Runner Shoes",
    category: "Hiking Shoes",
    price: 119.99,
    discountPrice: null,
    stockQuantity: 8,
    sku: "HS-ATRS",
    rating: 4.6,
    images: [
      "https://images.unsplash.com/photo-1608256246200-53e635b5b65f?w=600&auto=format&fit=crop&q=80"
    ],
    description: "Lightweight trail running shoe with responsive cushioning and deep lugs. Perfect for fast-packing and agile mountain navigation.",
    features: [
      "Breathable engineered mesh upper with TPU overlays",
      "High-rebound EVA midsole for energy return",
      "Rock protection plate in forefoot",
      "Quick-lace speed closure system"
    ],
    specifications: {
      "Weight (Pair)": "0.58 kg",
      "Lugs Depth": "4.5 mm",
      "Drop": "6 mm",
      "Upper": "Synthetic Knit Mesh"
    },
    reviews: [
      {
        user: "RunnerRob",
        rating: 4,
        date: "2026-05-15",
        text: "Very comfortable and light. Soles grip well on dry rocks. Tends to let dust in, but dries extremely fast."
      }
    ]
  },
  {
    id: "prod-5",
    name: "Carbon Vanguard Trekking Poles",
    category: "Trekking Poles",
    price: 89.99,
    discountPrice: 79.99,
    stockQuantity: 30,
    sku: "TP-CVTP",
    rating: 4.7,
    images: [
      "https://images.unsplash.com/photo-1533240332313-0db49b439ad3?w=600&auto=format&fit=crop&q=80"
    ],
    description: "Premium 100% carbon fiber poles with moisture-wicking cork handles. Tri-fold quick-locking clips provide speedy length adjustments.",
    features: [
      "100% high-modulus carbon fiber shafts",
      "Natural cork grips with dual-density EVA extensions",
      "FlickLock Pro secure height adjustability",
      "Includes rubber tips, mud baskets, and snow baskets"
    ],
    specifications: {
      "Material": "Carbon Fiber",
      "Weight (Pair)": "440g",
      "Adjustable Range": "100 - 135 cm",
      "Collapsed Length": "62 cm",
      "Grip Material": "Natural Cork"
    },
    reviews: [
      {
        user: "Arthur K.",
        rating: 5,
        date: "2026-05-09",
        text: "Extremely light and sturdy. Saved my knees on a steep descent. The cork grips mold to your hands after a few hours."
      }
    ]
  },
  {
    id: "prod-6",
    name: "Outpost 3-Person 4-Season Tent",
    category: "Tents",
    price: 349.99,
    discountPrice: null,
    stockQuantity: 6,
    sku: "TT-OP3P",
    rating: 4.9,
    images: [
      "https://images.unsplash.com/photo-1510312305653-8ed496efae75?w=600&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1478860126073-150709a3d3ef?w=600&auto=format&fit=crop&q=80"
    ],
    description: "Built to withstand gale-force winds and heavy snowfall. This double-walled geodesic dome tent provides refuge in extreme wilderness conditions.",
    features: [
      "Geodesic frame design for maximum snow load capacity",
      "DAC Featherlite aluminum poles",
      "Heavy-duty ripstop fly with 3000mm PU coating",
      "Dual vestibules and dual D-shaped doors"
    ],
    specifications: {
      "Capacity": "3 Person",
      "Seasons": "4-Season (Winter Mountaineering)",
      "Packed Weight": "3.1 kg",
      "Floor Area": "3.9 sq meters",
      "Floor Material": "70D Nylon 5000mm Polyurethane"
    },
    reviews: [
      {
        user: "Alpine Explorer",
        rating: 5,
        date: "2026-04-30",
        text: "Faced 60km/h winds at the base camp of Matterhorn. This tent barely flinched. Excellent warmth retention."
      }
    ]
  },
  {
    id: "prod-7",
    name: "Sub-Zero Down Sleeping Bag",
    category: "Sleeping Bags",
    price: 219.99,
    discountPrice: 199.99,
    stockQuantity: 18,
    sku: "SB-SZDS",
    rating: 4.8,
    images: [
      "https://images.unsplash.com/photo-1627568581699-b131804f32c9?w=600&auto=format&fit=crop&q=80"
    ],
    description: "800 fill power hydrophobic down sleeping bag rated for -10°C comfort. Features a water-resistant shell, 3D anatomical hood, and anti-snag zippers.",
    features: [
      "800-fill power Nikwax Hydrophobic Down",
      "Mummy-cut shape with full draft tube and collar",
      "DWR-treated ripstop nylon outer shell",
      "Includes compression stuff sack and mesh storage bag"
    ],
    specifications: {
      "Temperature Rating": "-10°C Comfort, -18°C Limit",
      "Fill Power": "800 Fill Power Hydrophobic Down",
      "Weight": "1.15 kg",
      "Fit Height": "Up to 185 cm (Regular)"
    },
    reviews: [
      {
        user: "SnowCamper",
        rating: 5,
        date: "2026-05-24",
        text: "Unbelievably warm. Sleeping at sub-zero temperatures felt like being in a heated bedroom. Packs down very small."
      }
    ]
  },
  {
    id: "prod-8",
    name: "Nebula Pro Insulated Puffer Jacket",
    category: "Jackets",
    price: 199.99,
    discountPrice: null,
    stockQuantity: 5,
    sku: "JK-NPIP",
    rating: 4.9,
    images: [
      "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=600&auto=format&fit=crop&q=80"
    ],
    description: "Warmth-to-weight champion down jacket utilizing Pertex Quantum shell fabric. Packed with high-loft Allied feather down.",
    features: [
      "Pertex Quantum windproof outer shell",
      "Filled with RDS-certified 850 fill power goose down",
      "Helmet-compatible insulated hood with wired peak",
      "Internal zippered security pocket"
    ],
    specifications: {
      "Insulation": "850 Fill Goose Down (RDS Certified)",
      "Shell Fabric": "Pertex Quantum Nylon with DWR",
      "Weight": "420g",
      "Fit": "Regular Active Fit"
    },
    reviews: [
      {
        user: "SummitClimber",
        rating: 5,
        date: "2026-05-10",
        text: "The perfect belay jacket. Compresses into its own pocket. Extremely warm and durable outer shell."
      }
    ]
  },
  {
    id: "prod-9",
    name: "Vortex Rain Defender Softshell",
    category: "Jackets",
    price: 99.99,
    discountPrice: 89.99,
    stockQuantity: 14,
    sku: "JK-VRDS",
    rating: 4.4,
    images: [
      "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600&auto=format&fit=crop&q=80"
    ],
    description: "Highly breathable, wind-resistant softshell with moderate rain repellency. Offers superb flexibility during rigorous climbs.",
    features: [
      "Four-way stretch woven fabric",
      "Durable water repellent (DWR) finish",
      "Adjustable hem cords and velcro cuffs",
      "Zippered handwarmer pockets"
    ],
    specifications: {
      "Material": "Polyester / Spandex Stretch Blend",
      "Wind Rating": "98% Wind Resistant",
      "Weight": "480g"
    },
    reviews: [
      {
        user: "Mark G.",
        rating: 4,
        date: "2026-04-22",
        text: "Great layering piece. Moves well with your body when scrambling. Sheds light drizzle, but not for heavy downpours."
      }
    ]
  },
  {
    id: "prod-10",
    name: "Torrent Shield Ultralight Rain Poncho",
    category: "Rain Gear",
    price: 29.99,
    discountPrice: null,
    stockQuantity: 40,
    sku: "RG-TSUR",
    rating: 4.3,
    images: [
      "https://images.unsplash.com/photo-1534685780516-6512cf147986?w=600&auto=format&fit=crop&q=80"
    ],
    description: "An emergency 100% waterproof poncho that unfolds to double as an emergency shelter tarp.",
    features: [
      "Sil-Nylon ripstop construction with taped seams",
      "Metal grommets on corners for shelter rigging",
      "Hood with structured brim and drawcord",
      "Large enough to cover a 70L backpack"
    ],
    specifications: {
      "Material": "15D Sil-Poly Ripstop",
      "Waterproof Rating": "5000mm PU",
      "Weight": "190g",
      "Flat Dimensions": "140 x 240 cm"
    },
    reviews: [
      {
        user: "BackpackerDave",
        rating: 4,
        date: "2026-05-18",
        text: "Lightweight insurance policy against rain. Used it to pitch a fast sun tarp too. Incredibly versatile."
      }
    ]
  },
  {
    id: "prod-11",
    name: "Glacier 32oz Wide-Mouth Flask",
    category: "Water Bottles",
    price: 34.99,
    discountPrice: 29.99,
    stockQuantity: 50,
    sku: "WB-GWMF",
    rating: 4.7,
    images: [
      "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&auto=format&fit=crop&q=80"
    ],
    description: "Double-walled vacuum insulated bottle. Keeps mountain water ice-cold for 24 hours or herbal tea piping hot for 12 hours.",
    features: [
      "TempShield double-wall vacuum insulation",
      "Pro-Grade 18/8 kitchen stainless steel",
      "BPA-free and Phthalate-free",
      "Durable powder-coated sweat-free finish"
    ],
    specifications: {
      "Capacity": "32 oz (946 ml)",
      "Material": "18/8 Stainless Steel",
      "Insulation": "Vacuum Insulated",
      "Weight (Empty)": "430g"
    },
    reviews: [
      {
        user: "NatureGirl",
        rating: 5,
        date: "2026-05-11",
        text: "I dropped this down a rocky trail. Got a couple of minor dents, but it still keeps my water ice cold. Bombproof construction."
      }
    ]
  },
  {
    id: "prod-12",
    name: "Aurora 450LM Waterproof Headlamp",
    category: "Headlamps",
    price: 49.99,
    discountPrice: null,
    stockQuantity: 22,
    sku: "HL-A450",
    rating: 4.6,
    images: [
      "https://images.unsplash.com/photo-1508962914676-134849a727f0?w=600&auto=format&fit=crop&q=80"
    ],
    description: "Hands-free illumination featuring red-light night-vision, lock mode, and rechargeable lithium-ion battery.",
    features: [
      "450 Lumens max output with dimming control",
      "IPX8 waterproof rating (immersible up to 1m)",
      "Dual fuel: Micro-USB rechargeable or AAA batteries",
      "Red light night vision mode"
    ],
    specifications: {
      "Max Lumens": "450 lm",
      "Max Beam Distance": "120 meters",
      "Battery Life": "Up to 150 hours (Low Mode)",
      "Waterproof Level": "IPX8"
    },
    reviews: [
      {
        user: "NightHiker",
        rating: 4,
        date: "2026-04-15",
        text: "Extremely bright beam. Perfect for pre-dawn hikes. The locking button stops it from turning on in my pack."
      }
    ]
  },
  {
    id: "prod-13",
    name: "Nav-Link Satellite Navigator GPS",
    category: "GPS Devices",
    price: 399.99,
    discountPrice: 379.99,
    stockQuantity: 3,
    sku: "GD-NLSN",
    rating: 5.0,
    images: [
      "https://images.unsplash.com/photo-1543269664-76bc3997d9ea?w=600&auto=format&fit=crop&q=80"
    ],
    description: "A robust handheld satellite navigator with interactive global maps, topo overlays, SOS rescue buttons, and Bluetooth linking.",
    features: [
      "High-sensitivity GNSS satellite connection",
      "Preloaded TopoActive maps and offline plotting",
      "Global two-way text satellite communication capability",
      "Rugged water-resistant and impact-resistant body"
    ],
    specifications: {
      "Battery Type": "Rechargeable Lithium-Ion",
      "Run Time": "Up to 35 hours in 10-min tracking mode",
      "Display Size": "3-inch Transflective Color screen",
      "Sensors": "Barometric Altimeter, 3-axis Compass"
    },
    reviews: [
      {
        user: "WildernessGuide",
        rating: 5,
        date: "2026-05-28",
        text: "Saved our crew in a whiteout snowstorm in the Cascades. Pinpoint accuracy and battery lasted the whole weekend without charging."
      }
    ]
  },
  {
    id: "prod-14",
    name: "Wilderness Safety Trauma First Aid Kit",
    category: "First Aid Kits",
    price: 39.99,
    discountPrice: null,
    stockQuantity: 20,
    sku: "FA-WSTK",
    rating: 4.8,
    images: [
      "https://images.unsplash.com/photo-1603398938378-e54eab446dde?w=600&auto=format&fit=crop&q=80"
    ],
    description: "An extensive wilderness medical kit equipped to handle trauma, basic wounds, insect stings, and minor fractures on long treks.",
    features: [
      "Waterproof zippered storage bag with clear compartments",
      "Includes tourniquet, emergency blanket, and CPR face shield",
      "Comprehensive wilderness first aid instructions handbook",
      "Reflective strips for visibility at night"
    ],
    specifications: {
      "Total Pieces": "120 items",
      "Dimensions": "20 x 14 x 8 cm",
      "Weight": "450g",
      "Material": "EVA Waterproof Fabric Shell"
    },
    reviews: [
      {
        user: "SafetyFirst",
        rating: 5,
        date: "2026-05-05",
        text: "Every hiker should have one. The trauma shears and thermal blanket are top-grade. Pockets are well labeled for emergencies."
      }
    ]
  },
  {
    id: "prod-15",
    name: "Alpine Gourmet Portable Camp Stove",
    category: "Camping Equipment",
    price: 79.99,
    discountPrice: 74.99,
    stockQuantity: 10,
    sku: "CE-AGPS",
    rating: 4.7,
    images: [
      "https://images.unsplash.com/photo-1501555088652-021faa106b9b?w=600&auto=format&fit=crop&q=80"
    ],
    description: "Compact, windproof canister camp stove with piezoelectric auto-ignition. Boils a liter of glacier water in under 3 minutes.",
    features: [
      "Integrated wind deflector shield",
      "Piezoelectric push-button ignition system",
      "Serrated support arms for pot stability",
      "Folds down to pocket-sized carrying case"
    ],
    specifications: {
      "Fuel Type": "Isobutane-Propane Canister",
      "Boil Time": "2.8 minutes / 1 Liter",
      "Output": "10,000 BTU/h",
      "Stove Weight": "73g"
    },
    reviews: [
      {
        user: "CampChef",
        rating: 5,
        date: "2026-05-19",
        text: "Incredibly fast heating. Used it in freezing temperatures and it performed perfectly. Tiny footprint in my pack."
      }
    ]
  },
  {
    id: "prod-16",
    name: "Peak Energy Trail Bars (12-pack)",
    category: "Nutrition & Energy Snacks",
    price: 19.99,
    discountPrice: null,
    stockQuantity: 100,
    sku: "NS-PETB12",
    rating: 4.5,
    images: [
      "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&auto=format&fit=crop&q=80"
    ],
    description: "High-protein, high-calorie energy bars packed with organic oats, almond butter, dates, and superfoods to sustain performance.",
    features: [
      "12g organic plant-based protein per bar",
      "No high-fructose corn syrup or artificial sweeteners",
      "Gluten-free, dairy-free, and vegan-friendly",
      "Enhanced with electrolytes for muscle recovery"
    ],
    specifications: {
      "Quantity": "12 Bars",
      "Calories Per Bar": "250 kcal",
      "Flavor Assortment": "Almond-Berry, Cocoa-SeaSalt, PeanutButter",
      "Net Weight": "60g per bar"
    },
    reviews: [
      {
        user: "TrailEater",
        rating: 4,
        date: "2026-05-22",
        text: "Tastes great and keeps me going for hours. Not overly sweet, which is perfect for hot trail days."
      }
    ]
  },
  {
    id: "prod-17",
    name: "Sun-Core Solar Charging Power Bank",
    category: "Outdoor Accessories",
    price: 44.99,
    discountPrice: 39.99,
    stockQuantity: 16,
    sku: "OA-SCSP",
    rating: 4.6,
    images: [
      "https://images.unsplash.com/photo-1543269664-76bc3997d9ea?w=600&auto=format&fit=crop&q=80"
    ],
    description: "Rugged 20,000mAh external battery packs with high-efficiency monocrystalline solar panels for backup off-grid power.",
    features: [
      "20,000mAh high-capacity lithium-polymer cell",
      "Solar charging panel for emergency trickle recharge",
      "Dual USB outputs with USB-C Power Delivery (PD)",
      "Built-in 3-mode LED camping flashlight"
    ],
    specifications: {
      "Capacity": "20,000 mAh",
      "Waterproof Level": "IP65 Dustproof / Shockproof",
      "Solar Panel Input": "5V / 300mA Max",
      "Weight": "380g"
    },
    reviews: [
      {
        user: "GadgetGeek",
        rating: 5,
        date: "2026-05-14",
        text: "Charged my iPhone 3 times on one pack charge. Clipped it to my backpack and the solar panel kept it topped off."
      }
    ]
  }
];

export const TRAIL_RECOMMENDED_GEAR = {
  "trail-1": ["Backpacks", "Hiking Shoes", "Water Bottles", "First Aid Kits"], // Emerald Forest Loop
  "trail-2": ["Backpacks", "Hiking Shoes", "Trekking Poles", "Jackets", "Water Bottles", "Headlamps"], // Cascade Ridge Summit
  "trail-3": ["Backpacks", "Hiking Shoes", "Water Bottles", "Headlamps", "GPS Devices", "Nutrition & Energy Snacks"], // Half Dome Ascent
  "trail-4": ["Backpacks", "Hiking Shoes", "Trekking Poles", "Tents", "Sleeping Bags", "Jackets", "Rain Gear", "Headlamps", "GPS Devices", "First Aid Kits", "Camping Equipment", "Nutrition & Energy Snacks"], // Matterhorn Peak Skyway
  
  // Custom or dynamic fallback recommendations
  "default": ["Backpacks", "Hiking Shoes", "Water Bottles", "First Aid Kits", "Outdoor Accessories"],
  
  // Support Kedarkantha Trek
  "kedarkantha": ["Hiking Shoes", "Jackets", "Backpacks", "Water Bottles", "Headlamps"]
};
