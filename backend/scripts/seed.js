const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const { connectDB, disconnectDB } = require('../config/db');
const Category = require('../models/Category');
const Service = require('../models/Service');
const User = require('../models/User');

const createSlug = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const SAMPLE_CATEGORIES = [
  {
    name: 'Home Cleaning',
    description: 'Deep cleaning, kitchen sanitization, pest control, and routine housekeeping.',
    icon: 'Sparkles',
  },
  {
    name: 'Electrical Repair',
    description: 'Wiring troubleshooting, switchboards, ceiling fans, CCTV, and circuit breaker fixes.',
    icon: 'Zap',
  },
  {
    name: 'Plumbing',
    description: 'Leak repairs, pipe fittings, drain unclogging, and bathroom maintenance.',
    icon: 'Droplets',
  },
  {
    name: 'AC Servicing',
    description: 'Air conditioner installation, filter cleaning, cooling diagnostics, and gas refill.',
    icon: 'Wind',
  },
  {
    name: 'Computer Repair',
    description: 'Laptop & desktop hardware repair, mobile repair, Wi-Fi networking, and OS tune-ups.',
    icon: 'Laptop',
  },
  {
    name: 'Website Development',
    description: 'Responsive business websites, landing pages, bug fixes, and performance optimization.',
    icon: 'Globe',
  },
  {
    name: 'Appliance Maintenance',
    description: 'Washing machine, refrigerator, microwave, RO purifier, and appliance installation.',
    icon: 'Wrench',
  },
  {
    name: 'Home Maintenance',
    description: 'Wall painting, carpentry, flat-pack furniture assembly, and gardening services.',
    icon: 'Hammer',
  },
  {
    name: 'Vehicle Services',
    description: 'Periodic vehicle servicing, two-wheeler repair, and four-wheeler diagnostics.',
    icon: 'Car',
  },
  {
    name: 'Personal Care',
    description: 'At-home salon haircuts, grooming, facials, and beauty appointments.',
    icon: 'Scissors',
  },
];

const SAMPLE_SERVICES = [
  {
    name: 'Full Home Deep Cleaning',
    categoryName: 'Home Cleaning',
    description:
      'Thorough room-by-room deep cleaning including floor scrubbing, dusting, kitchen degreasing, and bathroom sanitization.',
    price: 120,
    duration: 180,
    image:
      'https://images.unsplash.com/photo-1581578731548-c64646cc6952?auto=format&fit=crop&w=900&q=80',
    isAvailable: true,
  },
  {
    name: 'Kitchen & Bathroom Express Clean',
    categoryName: 'Home Cleaning',
    description:
      'Focused deep sanitization for kitchen countertops, chimney exterior, tiles, sinks, and bathroom fittings.',
    price: 65,
    duration: 90,
    image:
      'https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?auto=format&fit=crop&w=900&q=80',
    isAvailable: true,
  },
  {
    name: 'Ceiling Fan & Switchboard Repair',
    categoryName: 'Electrical Repair',
    description:
      'Diagnostics and repair for non-working ceiling fans, faulty regulators, sparking sockets, and modular switchboards.',
    price: 45,
    duration: 60,
    image:
      'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=900&q=80',
    isAvailable: true,
  },
  {
    name: 'Home Electrical Safety Inspection',
    categoryName: 'Electrical Repair',
    description:
      'Complete inspection of distribution board, MCBs, earthing, and load distribution to prevent short circuits.',
    price: 75,
    duration: 90,
    image:
      'https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=900&q=80',
    isAvailable: true,
  },
  {
    name: 'Leak & Pipe Fitting Repair',
    categoryName: 'Plumbing',
    description:
      'Fix dripping kitchen taps, leaking under-sink pipes, flush valves, and blocked bathroom or kitchen drains.',
    price: 55,
    duration: 60,
    image:
      'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=900&q=80',
    isAvailable: true,
  },
  {
    name: 'AC General Service & Cooling Check',
    categoryName: 'AC Servicing',
    description:
      'Indoor/outdoor coil jet cleaning, filter wash, drain line flushing, airflow test, and cooling diagnostics.',
    price: 70,
    duration: 75,
    image:
      'https://images.unsplash.com/photo-1631545806609-2b9f0e8e94f0?auto=format&fit=crop&w=900&q=80',
    isAvailable: true,
  },
  {
    name: 'AC Refrigerant & Compressor Tune-Up',
    categoryName: 'AC Servicing',
    description:
      'Pressure testing, leak detection, refrigerant top-up, and compressor electrical check for weak cooling.',
    price: 110,
    duration: 90,
    image:
      'https://images.unsplash.com/photo-1581092921461-eab62e97a780?auto=format&fit=crop&w=900&q=80',
    isAvailable: true,
  },
  {
    name: 'Laptop Diagnostics & OS Tune-Up',
    categoryName: 'Computer Repair',
    description:
      'System slowdown diagnosis, malware removal, thermal cleaning, driver updates, and hardware health check.',
    price: 60,
    duration: 90,
    image:
      'https://images.unsplash.com/photo-1588702547919-26089e690ecc?auto=format&fit=crop&w=900&q=80',
    isAvailable: true,
  },
  {
    name: 'Business Website Starter Package',
    categoryName: 'Website Development',
    description:
      'Modern responsive 5-page business website setup with contact form, SEO basics, and mobile optimization.',
    price: 350,
    duration: 240,
    image:
      'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=900&q=80',
    isAvailable: true,
  },
  {
    name: 'Washing Machine & Fridge Maintenance',
    categoryName: 'Appliance Maintenance',
    description:
      'Inspection, drum/seal cleaning, thermostat check, and noise or drainage troubleshooting for home appliances.',
    price: 65,
    duration: 75,
    image:
      'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=900&q=80',
    isAvailable: true,
  },
  {
    name: 'RO Water Purifier Filter Service',
    categoryName: 'Appliance Maintenance',
    description:
      'Complete RO/UV filter inspection, membrane flushing, TDS calibration, and pump pressure check.',
    price: 50,
    duration: 60,
    image:
      'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?auto=format&fit=crop&w=900&q=80',
    isAvailable: true,
  },
  {
    name: 'Carpentry & Furniture Assembly',
    categoryName: 'Home Maintenance',
    description:
      'Door hinge fixes, lock repair, shelf installation, and flat-pack wardrobe or desk assembly.',
    price: 60,
    duration: 90,
    image:
      'https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=900&q=80',
    isAvailable: true,
  },
  {
    name: 'Doorstep Vehicle General Checkup',
    categoryName: 'Vehicle Services',
    description:
      'Battery health check, brake inspection, fluid top-ups, and OBD diagnostics for two-wheelers and cars.',
    price: 85,
    duration: 90,
    image:
      'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=900&q=80',
    isAvailable: true,
  },
  {
    name: 'At-Home Salon & Skincare Session',
    categoryName: 'Personal Care',
    description:
      'Hygienic at-home haircut, styling, facial, and grooming session with sanitized kits.',
    price: 55,
    duration: 75,
    image:
      'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=900&q=80',
    isAvailable: true,
  },
  {
    name: 'Sofa & Upholstery Deep Cleaning',
    categoryName: 'Home Cleaning',
    description:
      'Deep vacuuming and fabric-safe stain treatment for sofas, chairs, and other upholstered furniture.',
    price: 75,
    duration: 90,
    image: '',
    isAvailable: true,
  },
  {
    name: 'Light Fixture Installation',
    categoryName: 'Electrical Repair',
    description:
      'Installation or replacement of ceiling lights, wall fixtures, and standard home lighting.',
    price: 40,
    duration: 60,
    image: '',
    isAvailable: true,
  },
  {
    name: 'Bathroom Drain Unclogging',
    categoryName: 'Plumbing',
    description:
      'Inspection and clearing of slow or blocked bathroom drains, including a basic water-flow check.',
    price: 45,
    duration: 60,
    image: '',
    isAvailable: true,
  },
  {
    name: 'AC Installation & Mounting',
    categoryName: 'AC Servicing',
    description:
      'Mounting and setup for split or window air conditioners with connection and operation checks.',
    price: 140,
    duration: 180,
    image: '',
    isAvailable: true,
  },
  {
    name: 'Printer Setup & Troubleshooting',
    categoryName: 'Computer Repair',
    description:
      'Connect a home printer to computers or Wi-Fi and troubleshoot common printing and setup issues.',
    price: 45,
    duration: 60,
    image: '',
    isAvailable: true,
  },
  {
    name: 'Website Maintenance & Bug Fixes',
    categoryName: 'Website Development',
    description:
      'Routine website updates, minor layout fixes, broken-link checks, and basic performance review.',
    price: 90,
    duration: 120,
    image: '',
    isAvailable: true,
  },
  {
    name: 'Oven & Microwave Repair',
    categoryName: 'Appliance Maintenance',
    description:
      'Diagnosis of common heating, power, and door issues for household ovens and microwaves.',
    price: 55,
    duration: 75,
    image: '',
    isAvailable: true,
  },
  {
    name: 'Interior Wall Painting',
    categoryName: 'Home Maintenance',
    description:
      'Room painting service including surface preparation and a standard interior paint finish.',
    price: 180,
    duration: 240,
    image: '',
    isAvailable: true,
  },
  {
    name: 'Car Battery & Brake Inspection',
    categoryName: 'Vehicle Services',
    description:
      'Basic doorstep check of battery condition, brake wear, and visible fluid levels.',
    price: 65,
    duration: 60,
    image: '',
    isAvailable: true,
  },
  {
    name: 'At-Home Haircut & Grooming',
    categoryName: 'Personal Care',
    description:
      'At-home haircut and basic grooming appointment with sanitized tools.',
    price: 40,
    duration: 60,
    image: '',
    isAvailable: true,
  },
];

const seedDatabase = async () => {
  await connectDB();

  console.log('[Seed] Seeding categories...');
  const categoryMap = {};

  for (const cat of SAMPLE_CATEGORIES) {
    const savedCategory = await Category.findOneAndUpdate(
      { name: cat.name },
      { $set: { ...cat, slug: createSlug(cat.name) } },
      { new: true, upsert: true, runValidators: true }
    );
    categoryMap[savedCategory.name] = savedCategory._id;
  }
  console.log(`[Seed] Upserted ${Object.keys(categoryMap).length} categories.`);

  console.log('[Seed] Seeding sample services...');
  let serviceCount = 0;

  for (const svc of SAMPLE_SERVICES) {
    const categoryId = categoryMap[svc.categoryName];
    if (!categoryId) {
      continue;
    }

    await Service.findOneAndUpdate(
      { name: svc.name },
      {
        $set: {
          name: svc.name,
          description: svc.description,
          category: categoryId,
          price: svc.price,
          duration: svc.duration,
          image: svc.image,
          isAvailable: svc.isAvailable,
        },
      },
      { new: true, upsert: true, runValidators: true }
    );
    serviceCount += 1;
  }
  console.log(`[Seed] Upserted ${serviceCount} services.`);

  const adminName = process.env.SEED_ADMIN_NAME || 'System Administrator';
  const adminEmail = process.env.SEED_ADMIN_EMAIL;
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;

  if (
    !adminEmail ||
    !adminPassword ||
    adminPassword === 'change_this_strong_password_before_seeding'
  ) {
    console.warn(
      '[Seed] Admin account skipped: set SEED_ADMIN_EMAIL and a strong SEED_ADMIN_PASSWORD in backend/.env to create the initial admin user.'
    );
  } else {
    const existingAdmin = await User.findOne({ email: adminEmail.toLowerCase() });
    if (existingAdmin) {
      console.log(`[Seed] Admin account already exists for ${adminEmail}.`);
    } else {
      await User.create({
        name: adminName,
        email: adminEmail,
        password: adminPassword,
        role: 'admin',
        phone: '',
        address: '',
      });
      console.log(`[Seed] Initial admin account created for ${adminEmail}.`);
    }
  }

  await disconnectDB();
  console.log('[Seed] Database seeding complete.');
};

seedDatabase().catch(async (error) => {
  console.error(`[Seed Error] ${error.message}`);
  await disconnectDB();
  process.exit(1);
});
