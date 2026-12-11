/**
 * Smart Service Booking - AI Service Knowledge Base
 * Contains 30 structured service domain records used for request classification,
 * service recommendations, and grounded customer support responses.
 */
const SERVICE_KNOWLEDGE_BASE = [
  {
    id: 'KB-001',
    category: 'Plumbing',
    serviceName: 'Leak & Pipe Fitting Repair',
    description:
      'Diagnosis and repair of leaking kitchen or bathroom taps, dripping faucets, broken PVC/copper joints, clogged drains, and flush tank issues.',
    commonCustomerQuestions: [
      'My kitchen tap is leaking continuously, how soon can a plumber come?',
      'Do you fix under-sink pipe leaks and blocked bathroom drains?',
    ],
    keywords: ['tap', 'faucet', 'leak', 'pipe', 'sink', 'drain', 'plumber', 'plumbing', 'water drip', 'flush'],
  },
  {
    id: 'KB-002',
    category: 'Electrical Repair',
    serviceName: 'Ceiling Fan & Switchboard Repair',
    description:
      'Troubleshooting and repair for non-working ceiling fans, faulty fan regulators, sparking wall sockets, tripped MCBs, and home wiring faults.',
    commonCustomerQuestions: [
      'My ceiling fan stopped spinning, can an electrician check the capacitor and switch?',
      'A wall socket is sparking when I plug in appliances.',
    ],
    keywords: ['electrician', 'electrical', 'fan', 'switch', 'socket', 'wiring', 'short circuit', 'mcb', 'breaker', 'light'],
  },
  {
    id: 'KB-003',
    category: 'AC Servicing',
    serviceName: 'AC Installation & Mounting',
    description:
      'Professional split and window air conditioner installation, indoor/outdoor bracket mounting, copper piping setup, and electrical testing.',
    commonCustomerQuestions: [
      'Can you install a new split AC in my bedroom?',
      'Does AC installation include outdoor unit mounting?',
    ],
    keywords: ['ac install', 'split ac', 'window ac', 'mount ac', 'new air conditioner', 'ac setup'],
  },
  {
    id: 'KB-004',
    category: 'AC Servicing',
    serviceName: 'AC General Service & Cooling Check',
    description:
      'Deep coil cleaning, filter wash, drain pipe flushing, refrigerant pressure check, and cooling efficiency optimization for air conditioners.',
    commonCustomerQuestions: [
      'My AC is running but not cooling properly, what service should I book?',
      'Why is water dripping from my indoor AC unit?',
    ],
    keywords: ['ac', 'air conditioner', 'not cooling', 'cooling issue', 'ac service', 'ac repair', 'gas refill', 'ac leak'],
  },
  {
    id: 'KB-005',
    category: 'Home Cleaning',
    serviceName: 'Standard Home Cleaning',
    description:
      'Routine sweeping, mopping, surface dusting, bedroom tidying, and general household upkeep for apartments and independent homes.',
    commonCustomerQuestions: [
      'How long does standard cleaning take for a 2-bedroom apartment?',
      'Do cleaners bring their own basic supplies?',
    ],
    keywords: ['house cleaning', 'home cleaning', 'maid', 'dusting', 'mopping', 'clean my house', 'sweeping'],
  },
  {
    id: 'KB-006',
    category: 'Home Cleaning',
    serviceName: 'Full Home Deep Cleaning',
    description:
      'Intensive room-by-room sanitization covering floor scrubbing, window tracks, kitchen degreasing, ceiling cobwebs, and bathroom descaling.',
    commonCustomerQuestions: [
      'What is the difference between regular cleaning and deep cleaning?',
      'Do you offer move-in or post-renovation deep cleaning?',
    ],
    keywords: ['deep clean', 'deep cleaning', 'move in clean', 'sanitization', 'full house clean', 'scrubbing'],
  },
  {
    id: 'KB-007',
    category: 'Appliance Maintenance',
    serviceName: 'General Home Appliance Repair',
    description:
      'Inspection and repair for microwaves, induction cooktops, mixers, chimneys, and small domestic appliances experiencing power or heating faults.',
    commonCustomerQuestions: [
      'My microwave turns on but does not heat food.',
      'Can a technician repair my kitchen chimney motor?',
    ],
    keywords: ['appliance', 'microwave', 'oven', 'chimney', 'cooktop', 'not heating', 'home appliance'],
  },
  {
    id: 'KB-008',
    category: 'Appliance Maintenance',
    serviceName: 'Washing Machine Repair & Maintenance',
    description:
      'Repair for front-load and top-load washing machines including drainage blocks, spin cycle noise, door lock errors, and inlet valve faults.',
    commonCustomerQuestions: [
      'My washing machine is not draining water after the rinse cycle.',
      'Why does my washing machine vibrate excessively during spin?',
    ],
    keywords: ['washing machine', 'washer', 'laundry', 'spin', 'drain', 'drum', 'front load', 'top load'],
  },
  {
    id: 'KB-009',
    category: 'Appliance Maintenance',
    serviceName: 'Refrigerator Repair & Gas Charging',
    description:
      'Diagnostics for refrigerators and freezers with weak cooling, compressor overload, thermostat failure, or frost buildup.',
    commonCustomerQuestions: [
      'My fridge freezer works but the lower compartment is warm.',
      'How do I fix water pooling inside my refrigerator?',
    ],
    keywords: ['refrigerator', 'fridge', 'freezer', 'not cooling', 'ice buildup', 'compressor', 'thermostat'],
  },
  {
    id: 'KB-010',
    category: 'Computer Repair',
    serviceName: 'Desktop Computer Repair & Upgrade',
    description:
      'Desktop PC troubleshooting, motherboard and PSU diagnostics, RAM/SSD upgrades, boot errors, and peripheral configuration.',
    commonCustomerQuestions: [
      'My desktop PC powers on with a black screen, can you diagnose it?',
      'Can I book someone to upgrade my SSD and reinstall Windows?',
    ],
    keywords: ['computer', 'pc', 'desktop', 'boot', 'windows', 'ssd', 'ram', 'hardware', 'power supply'],
  },
  {
    id: 'KB-011',
    category: 'Computer Repair',
    serviceName: 'Laptop Diagnostics & OS Tune-Up',
    description:
      'Laptop overheating cleanup, thermal paste replacement, keyboard/screen assessment, virus removal, and operating system performance tuning.',
    commonCustomerQuestions: [
      'My laptop is running very slow and overheating.',
      'Can a technician remove malware without deleting my personal files?',
    ],
    keywords: ['laptop', 'notebook', 'overheating', 'slow laptop', 'virus', 'malware', 'keyboard', 'hinge'],
  },
  {
    id: 'KB-012',
    category: 'Computer Repair',
    serviceName: 'Mobile Phone Screen & Battery Repair',
    description:
      'Smartphone cracked display replacement, battery health replacement, charging port cleaning, and speaker/microphone repair.',
    commonCustomerQuestions: [
      'My phone charging port is loose and disconnects.',
      'Can you replace a swollen smartphone battery safely?',
    ],
    keywords: ['mobile', 'phone', 'smartphone', 'cracked screen', 'battery', 'charging port', 'android', 'iphone'],
  },
  {
    id: 'KB-013',
    category: 'Home Maintenance',
    serviceName: 'Interior & Exterior Wall Painting',
    description:
      'Surface preparation, putty patching, primer coat, and interior/exterior emulsion painting for single rooms or full homes.',
    commonCustomerQuestions: [
      'Can I book painting for just one bedroom or accent wall?',
      'Do painters cover furniture and floors before painting?',
    ],
    keywords: ['painting', 'painter', 'wall paint', 'repaint', 'putty', 'damp wall', 'color'],
  },
  {
    id: 'KB-014',
    category: 'Home Maintenance',
    serviceName: 'Carpentry & Woodwork Repair',
    description:
      'Door hinge alignment, wooden lock installation, cabinet shutter repair, wardrobe sliding track fixes, and custom shelf mounting.',
    commonCustomerQuestions: [
      'My bedroom door is jamming and the latch does not close.',
      'Can a carpenter fix broken kitchen cabinet hinges?',
    ],
    keywords: ['carpenter', 'carpentry', 'wood', 'door', 'hinge', 'cabinet', 'wardrobe', 'lock', 'shelf'],
  },
  {
    id: 'KB-015',
    category: 'Home Cleaning',
    serviceName: 'General Pest Control Treatment',
    description:
      'Safe gel baiting and spray treatment for cockroaches, ants, termites, bed bugs, and mosquitoes across kitchens and living areas.',
    commonCustomerQuestions: [
      'Is your cockroach and ant treatment safe for homes with pets?',
      'How long should we wait before cleaning after pest control?',
    ],
    keywords: ['pest control', 'cockroach', 'ants', 'termite', 'bed bugs', 'mosquito', 'insects', 'rodent'],
  },
  {
    id: 'KB-016',
    category: 'Appliance Maintenance',
    serviceName: 'Water Purifier Filter & RO Maintenance',
    description:
      'RO/UV water purifier sediment and carbon filter replacement, membrane flushing, TDS check, and booster pump repair.',
    commonCustomerQuestions: [
      'My RO purifier is dispensing water very slowly.',
      'When should I replace RO filters and check water TDS?',
    ],
    keywords: ['water purifier', 'ro', 'uv filter', 'tds', 'drinking water', 'filter change', 'purifier'],
  },
  {
    id: 'KB-017',
    category: 'Electrical Repair',
    serviceName: 'CCTV Camera Installation & Setup',
    description:
      'HD/IP security camera mounting, DVR/NVR configuration, cabling, and mobile app remote viewing setup for homes and offices.',
    commonCustomerQuestions: [
      'Can you install 4 CCTV cameras and connect them to my phone?',
      'One of my existing security cameras shows no video.',
    ],
    keywords: ['cctv', 'security camera', 'surveillance', 'dvr', 'nvr', 'camera install'],
  },
  {
    id: 'KB-018',
    category: 'Computer Repair',
    serviceName: 'Wi-Fi & Home Networking Setup',
    description:
      'Router configuration, mesh Wi-Fi placement, LAN cabling, dead-zone troubleshooting, and network printer setup.',
    commonCustomerQuestions: [
      'My Wi-Fi signal drops in the bedrooms, can you set up a mesh router?',
      'Can a technician crimp an Ethernet cable and test LAN speed?',
    ],
    keywords: ['wifi', 'wi-fi', 'internet', 'router', 'network', 'lan', 'ethernet', 'modem', 'slow internet'],
  },
  {
    id: 'KB-019',
    category: 'Vehicle Services',
    serviceName: 'Periodic Vehicle General Servicing',
    description:
      'Routine vehicle inspection, engine oil and filter replacement, brake pad check, battery health test, and fluid top-ups.',
    commonCustomerQuestions: [
      'What is included in periodic vehicle servicing?',
      'Can I book an oil change and brake check together?',
    ],
    keywords: ['vehicle', 'servicing', 'oil change', 'brake', 'vehicle check', 'engine check'],
  },
  {
    id: 'KB-020',
    category: 'Vehicle Services',
    serviceName: 'Two-Wheeler Bike & Scooter Repair',
    description:
      'Motorcycle and scooter tune-ups, chain adjustment, clutch/brake cable repair, spark plug service, and starting issue diagnostics.',
    commonCustomerQuestions: [
      'My scooter will not self-start in the morning.',
      'Can I book a doorstep two-wheeler general service?',
    ],
    keywords: ['two wheeler', 'bike', 'motorcycle', 'scooter', 'puncture', 'clutch', 'spark plug'],
  },
  {
    id: 'KB-021',
    category: 'Vehicle Services',
    serviceName: 'Four-Wheeler Car Diagnostics & Repair',
    description:
      'Car OBD scanning, AC cooling check, alternator and battery replacement, suspension check, and warning light diagnostics.',
    commonCustomerQuestions: [
      'My check engine light came on, can you run OBD diagnostics?',
      'My car battery died in the driveway, can someone jumpstart or replace it?',
    ],
    keywords: ['four wheeler', 'car', 'car repair', 'car ac', 'car battery', 'engine light', 'obd'],
  },
  {
    id: 'KB-022',
    category: 'Personal Care',
    serviceName: 'At-Home Salon Haircut & Styling',
    description:
      'Convenient at-home haircuts, beard grooming, blow-dry styling, and hair spa treatments by verified salon professionals.',
    commonCustomerQuestions: [
      'Do salon professionals bring sanitized scissors and capes?',
      'Can I book a haircut and beard trim in one appointment?',
    ],
    keywords: ['salon', 'haircut', 'hair styling', 'grooming', 'beard', 'hair spa', 'barber'],
  },
  {
    id: 'KB-023',
    category: 'Personal Care',
    serviceName: 'Beauty, Facial & Skincare Services',
    description:
      'At-home facials, cleanups, manicure, pedicure, waxing, and event makeup appointments with hygienic single-use kits.',
    commonCustomerQuestions: [
      'What skincare facial options are suitable for sensitive skin?',
      'Can I schedule a beauty appointment for an evening event?',
    ],
    keywords: ['beauty', 'facial', 'skincare', 'manicure', 'pedicure', 'makeup', 'waxing'],
  },
  {
    id: 'KB-024',
    category: 'Appliance Maintenance',
    serviceName: 'Home Appliance Uninstallation & Setup',
    description:
      'Safe installation and unboxing setup for wall-mounted TVs, dishwashers, washing machines, geysers, and smart home devices.',
    commonCustomerQuestions: [
      'Can you wall-mount my 55-inch smart TV securely?',
      'Do you install electric water heaters and dishwashers?',
    ],
    keywords: ['tv mount', 'installation', 'dishwasher', 'geyser', 'water heater', 'setup appliance'],
  },
  {
    id: 'KB-025',
    category: 'Home Maintenance',
    serviceName: 'Flat-Pack Furniture Assembly',
    description:
      'Assembly and leveling of beds, wardrobes, office desks, bookshelves, dining tables, and modular flat-pack furniture.',
    commonCustomerQuestions: [
      'I bought a flat-pack wardrobe and desk, can someone assemble them?',
      'Do technicians bring power drills and alignment tools?',
    ],
    keywords: ['furniture', 'assembly', 'ikea', 'wardrobe assembly', 'bed assembly', 'desk', 'table'],
  },
  {
    id: 'KB-026',
    category: 'Home Maintenance',
    serviceName: 'Lawn Care & Home Gardening',
    description:
      'Garden pruning, lawn mowing, balcony planter repotting, soil enrichment, weeding, and seasonal plant care.',
    commonCustomerQuestions: [
      'Can I book a gardener for balcony plant repotting and pruning?',
      'Do you clean up garden waste after mowing?',
    ],
    keywords: ['garden', 'gardening', 'lawn', 'plants', 'pruning', 'mowing', 'soil', 'balcony garden'],
  },
  {
    id: 'KB-027',
    category: 'Plumbing',
    serviceName: 'Bathroom Maintenance & Waterproofing',
    description:
      'Tile grouting, silicone sealing around tubs and basins, shower mixer replacement, and bathroom exhaust or drain upkeep.',
    commonCustomerQuestions: [
      'Water is seeping through my bathroom floor tile joints.',
      'Can you replace a broken handheld shower and reseal the basin?',
    ],
    keywords: ['bathroom', 'grouting', 'shower', 'basin', 'waterproofing', 'tiles', 'toilet'],
  },
  {
    id: 'KB-028',
    category: 'Home Cleaning',
    serviceName: 'Kitchen Maintenance & Degreasing',
    description:
      'Deep kitchen hood/chimney cleaning, cabinet degreasing, sink descaling, and gas stove burner servicing.',
    commonCustomerQuestions: [
      'My kitchen chimney is dripping oil and suction is weak.',
      'Can I book kitchen deep degreasing without full-home cleaning?',
    ],
    keywords: ['kitchen', 'degreasing', 'chimney clean', 'stove', 'countertop', 'kitchen maintenance'],
  },
  {
    id: 'KB-029',
    category: 'Emergency Services',
    serviceName: 'Urgent Electrical & Plumbing Dispatch',
    description:
      'Priority same-day assistance for burst pipes, severe water leaks, total power outages, or burning electrical odors.',
    commonCustomerQuestions: [
      'Water is flooding from a broken pipe, how fast can someone arrive?',
      'There is a burning smell near my main fuse box, what should I do?',
    ],
    keywords: ['emergency', 'urgent', 'burst pipe', 'flooding', 'power outage', 'burning smell', 'spark', 'asap', 'immediately'],
  },
  {
    id: 'KB-030',
    category: 'Customer Support',
    serviceName: 'Booking & Account Support Guide',
    description:
      'Guidance on creating bookings, checking real-time status timelines, rescheduling, cancelling eligible bookings, and submitting reviews.',
    commonCustomerQuestions: [
      'How can I cancel or reschedule my booking?',
      'How do I track whether a provider has been assigned to my request?',
    ],
    keywords: ['cancel', 'reschedule', 'refund', 'status', 'track', 'help', 'support', 'booking policy', 'account'],
  },
  {
    id: 'KB-031',
    category: 'Website Development',
    serviceName: 'Business Website Starter Package',
    description:
      'Design and launch of responsive multi-page websites, landing pages, contact forms, and performance/SEO fixes for small businesses.',
    commonCustomerQuestions: [
      'Can you build a mobile-friendly website for my local business?',
      'Do you fix layout bugs on an existing website?',
    ],
    keywords: ['website', 'web development', 'landing page', 'seo', 'web design', 'portfolio site'],
  },
];

module.exports = SERVICE_KNOWLEDGE_BASE;

