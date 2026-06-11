import mongoose from 'mongoose';
import User from '../models/user.model.js';
import { Hall } from '../models/hall.model.js';
import { Catering } from '../models/catering.model.js';
import { Decoration } from '../models/decoration.model.js';
import Inspiration from '../models/inspiration.model.js';
import { State, District, Mandal } from '../models/location.model.js';
import { connectDB } from '../config/db.js';

const districtsData = {
  "Andhra Pradesh": ["Visakhapatnam", "Vijayawada", "Krishna", "Tirupati", "Guntur", "Rajahmundry", "Kakinada", "Vizianagaram", "Nellore", "Chittoor", "Anantapur", "Kurnool"],
  "Telangana": ["Hyderabad", "Warangal", "Karimnagar", "Nizamabad", "Adilabad", "Khammam", "Mahabubnagar", "Nalgonda", "Medak"],
  "Maharashtra": ["Mumbai", "Pune", "Nagpur", "Thane", "Nashik", "Aurangabad", "Solapur"],
  "Karnataka": ["Bengaluru", "Mysuru", "Hubballi-Dharwad", "Mangaluru", "Belagavi", "Vijayapura"],
  "Tamil Nadu": ["Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Salem", "Tirunelveli"],
  "Gujarat": ["Ahmedabad", "Surat", "Vadodara", "Rajkot", "Bhavnagar", "Jamnagar"],
  "Rajasthan": ["Jaipur", "Jodhpur", "Kota", "Bikaner", "Ajmer", "Udaipur"],
  "Uttar Pradesh": ["Lucknow", "Kanpur", "Ghaziabad", "Agra", "Meerut", "Varanasi", "Prayagraj"],
  "West Bengal": ["Kolkata", "Howrah", "Durgapur", "Asansol", "Siliguri", "Bardhaman"],
  "Madhya Pradesh": ["Indore", "Bhopal", "Jabalpur", "Gwalior", "Ujjain", "Sagar"],
  "Bihar": ["Patna", "Gaya", "Bhagalpur", "Muzaffarpur", "Purnia", "Darbhanga"],
  "Punjab": ["Ludhiana", "Amritsar", "Jalandhar", "Patiala", "Bathinda"],
  "Haryana": ["Faridabad", "Gurugram", "Panipat", "Ambala", "Yamunanagar"],
  "Kerala": ["Thiruvananthapuram", "Kochi", "Kozhikode", "Kollam", "Thrissur"],
  "Odisha": ["Bhubaneswar", "Cuttack", "Rourkela", "Berhampur", "Sambalpur"],
  "Assam": ["Guwahati", "Silchar", "Dibrugarh", "Jorhat", "Nagaon"],
  "Chhattisgarh": ["Raipur", "Bhilai", "Bilaspur", "Korba", "Rajnandgaon"],
  "Jharkhand": ["Ranchi", "Jamshedpur", "Dhanbad", "Bokaro", "Hazaribagh"],
  "Uttarakhand": ["Dehradun", "Haridwar", "Haldwani", "RoorkEE", "Rudrapur"],
  "Himachal Pradesh": ["Shimla", "Dharamshala", "Solan", "Mandi", "Palampur"],
  "Goa": ["North Goa", "South Goa", "Panaji", "Margao"],
  "Tripura": ["Agartala", "Udaipur", "Dharmanagar", "Kailasahar"],
  "Manipur": ["Imphal", "Thoubal", "Bishnupur", "Churachandpur"],
  "Meghalaya": ["Shillong", "Tura", "Jowai", "Nongpoh"],
  "Mizoram": ["Aizawl", "Lunglei", "Saiha", "Champhai"],
  "Nagaland": ["Kohima", "Dimapur", "Mokokchung", "Tuensang"],
  "Arunachal Pradesh": ["Itanagar", "Tawang", "Ziro", "Pasighat"],
  "Sikkim": ["Gangtok", "Namchi", "Geyzing", "Mangan"],
  "Delhi": ["New Delhi", "North Delhi", "South Delhi", "West Delhi", "East Delhi"],
  "Jammu and Kashmir": ["Srinagar", "Jammu", "Anantnag", "Baramulla"],
  "Chandigarh": ["Chandigarh"],
  "Puducherry": ["Puducherry", "Karaikal", "Mahe", "Yanam"]
};

const inspirationsData = [
  { category: "Decoration", title: "Floral Aisle Entrance", imageUrl: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80" },
  { category: "Decoration", title: "Fairy Lights Canopy", imageUrl: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80" },
  { category: "Decoration", title: "Rustic Table Setup", imageUrl: "https://images.unsplash.com/photo-1478146896981-b80fe463b330?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80" },
  { category: "Decoration", title: "Lanterns & Candles", imageUrl: "https://images.unsplash.com/photo-1520854221256-17451cc331bf?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80" },
  { category: "Decoration", title: "Elegant Table Setting", imageUrl: "https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80" },

  { category: "Mandap", title: "Traditional Red & Gold", imageUrl: "https://images.unsplash.com/photo-1583939003579-730e3918a45a?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80" },
  { category: "Mandap", title: "Modern Beachside", imageUrl: "https://images.unsplash.com/photo-1606800052052-a08af7148866?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80" },
  { category: "Mandap", title: "Floral Dome", imageUrl: "https://images.unsplash.com/photo-1561593368-233bb9cb0a88?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80" },
  { category: "Mandap", title: "Minimalist Outdoor", imageUrl: "https://images.unsplash.com/photo-1505944357431-27579db47558?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80" },

  { category: "Theme", title: "Boho Chic", imageUrl: "https://images.unsplash.com/photo-1507504031003-b417219a0fde?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80" },
  { category: "Theme", title: "Royal Heritage", imageUrl: "https://images.unsplash.com/photo-1549416878-b9ca9cc218da?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80" },
  { category: "Theme", title: "Vintage Garden", imageUrl: "https://images.unsplash.com/photo-1532712938310-34cb3982ef74?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80" },
  { category: "Theme", title: "Modern Night", imageUrl: "https://images.unsplash.com/photo-1519741497674-611481863552?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80" },

  { category: "Dress", title: "Pastel Lehenga", imageUrl: "https://images.unsplash.com/photo-1662998634586-778ea2ec7bef?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80" },
  { category: "Dress", title: "Classic Red Bridal", imageUrl: "https://images.unsplash.com/photo-1605652579123-bc9b0e25ad36?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80" },
  { category: "Dress", title: "White Flowing Gown", imageUrl: "https://images.unsplash.com/photo-1594552072238-18e4708784ea?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80" },
  { category: "Dress", title: "Elegant Sherwani", imageUrl: "https://images.unsplash.com/photo-1595954445300-4b2aaca13838?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80" },
  { category: "Dress", title: "Contemporary Fusion", imageUrl: "https://images.unsplash.com/photo-1596450514735-111a2fe02935?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80" }
];

export const seedData = async () => {
  try {
    console.log('--- STARTING DATABASE SEEDING ---');

    // 1. Seed Locations (States, Districts, Mandals)
    const stateCount = await State.countDocuments();
    let defaultMandal = null;

    if (stateCount === 0) {
      console.log('Seeding states, districts, and mandals...');
      for (const [stateName, districts] of Object.entries(districtsData)) {
        const state = await State.create({ name: stateName });
        for (const distName of districts) {
          const district = await District.create({ name: distName, stateId: state._id });
          const mandal = await Mandal.create({ name: `${distName} Central`, districtId: district._id });
          if (!defaultMandal) {
            defaultMandal = mandal;
          }
        }
      }
      console.log('Locations seeded successfully!');
    } else {
      // Find first mandal to assign to sample hall if needed
      defaultMandal = await Mandal.findOne();
      console.log('Locations already exist, skipping.');
    }

    // 2. Seed Default Users
    const userCount = await User.countDocuments();
    let adminUser, customerUser, ownerUser, vendorUser;
    
    if (userCount === 0) {
      console.log('Seeding default users...');
      
      // Creating users (passwords hashed by mongoose pre-save hook)
      adminUser = await User.create({
        name: 'Admin',
        email: 'admin@example.com',
        password: 'admin123',
        role: 'admin'
      });

      customerUser = await User.create({
        name: 'Demo Customer',
        email: 'customer@example.com',
        password: 'customer123',
        role: 'customer'
      });

      ownerUser = await User.create({
        name: 'Hall Owner',
        email: 'owner@example.com',
        password: 'owner123',
        role: 'owner'
      });

      vendorUser = await User.create({
        name: 'Demo Vendor',
        email: 'vendor@example.com',
        password: 'vendor123',
        role: 'vendor'
      });

      console.log('Default users created:');
      console.log(' - Admin: admin@example.com / admin123');
      console.log(' - Customer: customer@example.com / customer123');
      console.log(' - Owner: owner@example.com / owner123');
      console.log(' - Vendor: vendor@example.com / vendor123');
    } else {
      adminUser = await User.findOne({ role: 'admin' });
      customerUser = await User.findOne({ role: 'customer' });
      ownerUser = await User.findOne({ role: 'owner' });
      vendorUser = await User.findOne({ role: 'vendor' });
      console.log('Users already exist, skipping user seeding.');
    }

    // 3. Seed Sample Halls
    if (ownerUser) {
      console.log('Checking sample halls...');
      
      const mumbaiMandal = await Mandal.findOne({ name: 'Mumbai Central' }) || defaultMandal;
      const hyderabadMandal = await Mandal.findOne({ name: 'Hyderabad Central' }) || defaultMandal;
      const delhiMandal = await Mandal.findOne({ name: 'New Delhi Central' }) || await Mandal.findOne({ name: 'South Delhi Central' }) || defaultMandal;

      // Hall 1: Rudra
      let rudra = await Hall.findOne({ name: 'Rudra Banquet Hall & Outdoor Catering' });
      if (!rudra) {
        console.log('Seeding Rudra Banquet Hall...');
        await Hall.create({
          ownerId: ownerUser._id,
          name: 'Rudra Banquet Hall & Outdoor Catering',
          location: 'Andheri West, Mumbai',
          price: 150000.0,
          capacity: 1000,
          description: 'Luxurious grand ballroom and event space.',
          image: 'https://res.cloudinary.com/djjbplhl2/image/upload/v1769517069/the-grand-ballroom-banquet_ung6gx.jpg',
          approved: true,
          mandalId: mumbaiMandal ? mumbaiMandal._id : null,
          contactNumber: '9876543210',
          email: 'rudra@example.com',
          virtualTourUrl: 'https://example.com/virtual-tour-rudra',
          seatingArrangementImage: 'https://res.cloudinary.com/djjbplhl2/image/upload/v1769517068/the-royal-room-banquet_yyfrmx.jpg'
        });
      }

      // Hall 2: Kailash
      let kailash = await Hall.findOne({ name: 'Kailash Elegance Grand' });
      if (!kailash) {
        console.log('Seeding Kailash Elegance Grand...');
        await Hall.create({
          ownerId: ownerUser._id,
          name: 'Kailash Elegance Grand',
          location: 'Banjara Hills, Hyderabad',
          price: 220000.0,
          capacity: 800,
          description: 'Sophisticated premium banquet space with elegant high ceilings and beautiful outdoor lawn.',
          image: 'https://res.cloudinary.com/djjbplhl2/image/upload/v1769592003/whatsapp-image-2024-08-16-at-3-58-56-pm-1-4-15-39427-172430947451418_15_39427-174439261872973_zqt5up.webp',
          approved: true,
          mandalId: hyderabadMandal ? hyderabadMandal._id : null,
          contactNumber: '9876543211',
          email: 'kailash@example.com',
          virtualTourUrl: 'https://example.com/virtual-tour-kailash',
          seatingArrangementImage: 'https://res.cloudinary.com/djjbplhl2/image/upload/v1769592002/the-ideal-place_15_39427_jhxnfr.webp'
        });
      }

      // Hall 3: Radhika
      let radhika = await Hall.findOne({ name: 'Radhika Palace Ballroom' });
      if (!radhika) {
        console.log('Seeding Radhika Palace Ballroom...');
        await Hall.create({
          ownerId: ownerUser._id,
          name: 'Radhika Palace Ballroom',
          location: 'Connaught Place, New Delhi',
          price: 280000.0,
          capacity: 1200,
          description: 'A majestic palace ballroom with luxurious gold chandeliers and traditional royal decor.',
          image: 'https://res.cloudinary.com/djjbplhl2/image/upload/v1769596088/21f62bb5-0b9a-4a8a-b956-67c4bd2fde9c_15_63181-160491023282359_ntemwo.webp',
          approved: true,
          mandalId: delhiMandal ? delhiMandal._id : null,
          contactNumber: '9876543212',
          email: 'radhika@example.com',
          virtualTourUrl: 'https://example.com/virtual-tour-radhika',
          seatingArrangementImage: 'https://res.cloudinary.com/djjbplhl2/image/upload/v1769596087/b55e6e04-d367-4dce-80fc-f32c7a20cdb6_15_63181-160491023716305_bkgbig.webp'
        });
      }
      console.log('Sample halls check completed.');
    } else {
      console.log('Owner user not found, skipping halls seeding.');
    }

    // 4. Seed Catering Packages
    console.log('Checking/updating catering packages...');
    
    // Veg Packages
    console.log('Upserting Veg Catering Packages...');
    await Catering.findOneAndUpdate(
      { name: 'Silver Package', menuType: 'veg' },
      {
        name: 'Silver Package',
        menuType: 'veg',
        price: 450.0,
        description: 'A delightful vegetarian spread.',
        features: 'Fresh Fruit Punch\nPaneer Tikka Starter\nVeg Pulao & Dal Tadka\nVanilla Ice Cream',
        image: 'https://images.unsplash.com/photo-1548943487-a2e4e43b4852?w=800&q=80'
      },
      { upsert: true }
    );

    await Catering.findOneAndUpdate(
      { name: 'Gold Package', menuType: 'veg' },
      {
        name: 'Gold Package',
        menuType: 'veg',
        price: 750.0,
        description: 'Premium vegetarian buffet.',
        features: '2 Veg Welcome Drinks\nVeg Spring Rolls & Paneer Tikka\nPaneer Butter Masala & Veg Biryani\nGulab Jamun & Ice Cream',
        image: 'https://images.unsplash.com/photo-1555244162-803834f70033?w=800&q=80'
      },
      { upsert: true }
    );

    await Catering.findOneAndUpdate(
      { name: 'Platinum Package', menuType: 'veg' },
      {
        name: 'Platinum Package',
        menuType: 'veg',
        price: 1200.0,
        description: 'Ultimate grand luxury vegetarian catering.',
        features: 'Unlimited Veg Mocktails\nLive Pasta Counter\n3 Veg Starters & 2 Mains\nExotic Sweets & Desserts',
        image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&q=80'
      },
      { upsert: true }
    );

    // Non-Veg Packages
    console.log('Upserting Non-Veg Catering Packages...');
    await Catering.findOneAndUpdate(
      { name: 'Silver Package', menuType: 'non-veg' },
      {
        name: 'Silver Package',
        menuType: 'non-veg',
        price: 550.0,
        description: 'Delightful non-vegetarian menu.',
        features: 'Welcome Drink\nChicken Tikka Starter\nChicken Biryani & Raitha\nVanilla Ice Cream',
        image: 'https://images.unsplash.com/photo-1548943487-a2e4e43b4852?w=800&q=80'
      },
      { upsert: true }
    );

    await Catering.findOneAndUpdate(
      { name: 'Gold Package', menuType: 'non-veg' },
      {
        name: 'Gold Package',
        menuType: 'non-veg',
        price: 950.0,
        description: 'Premium vegetarian and non-vegetarian buffet.',
        features: '2 Welcome Drinks\nChicken Tikka & Fish Fry\nMutton Rogan Josh & Chicken Biryani\nDouble Ka Meetha & Ice Cream',
        image: 'https://images.unsplash.com/photo-1555244162-803834f70033?w=800&q=80'
      },
      { upsert: true }
    );

    await Catering.findOneAndUpdate(
      { name: 'Platinum Package', menuType: 'non-veg' },
      {
        name: 'Platinum Package',
        menuType: 'non-veg',
        price: 1500.0,
        description: 'Ultimate grand luxury catering with live non-veg counters.',
        features: 'Premium Mocktails\nLive Chicken Shawarma Counter\n3 Non-Veg Starters & 3 Mains\nExotic Dessert & Fruit Salad',
        image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&q=80'
      },
      { upsert: true }
    );
    console.log('Catering packages check completed.');

    // 5. Seed Decoration Packages
    console.log('Checking/updating decoration packages...');

    await Decoration.findOneAndUpdate(
      { name: 'Essential Elegance' },
      {
        name: 'Essential Elegance',
        subtitle: 'Beautiful basics',
        price: 75000.0,
        image: 'https://res.cloudinary.com/djjbplhl2/image/upload/v1769763940/Sindhu-Nikhilesh-Wedding-Banner_xo74jb.jpg',
        features: 'Stage backdrop\nFloral arrangements',
        isPopular: false
      },
      { upsert: true }
    );

    await Decoration.findOneAndUpdate(
      { name: 'Royal Palace' },
      {
        name: 'Royal Palace',
        subtitle: 'Premium traditional feel',
        price: 150000.0,
        image: 'https://res.cloudinary.com/djjbplhl2/image/upload/v1769428016/decoration_gwnqq1.jpg',
        features: 'Grand entrance arch\nRoyal stage lighting\nFloral walkways',
        isPopular: true
      },
      { upsert: true }
    );

    await Decoration.findOneAndUpdate(
      { name: 'Dream Theme' },
      {
        name: 'Dream Theme',
        subtitle: 'Ultimate modern setup',
        price: 250000.0,
        image: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=800&q=80',
        features: 'Exotic glass walkways\nModern thematic backdrops\nFairy lights canopy',
        isPopular: false
      },
      { upsert: true }
    );
    console.log('Decoration packages check completed.');

    // 6. Seed Inspirations
    const inspirationCount = await Inspiration.countDocuments();
    if (inspirationCount === 0) {
      console.log('Seeding inspiration gallery...');
      await Inspiration.insertMany(inspirationsData);
      console.log('Inspirations seeded!');
    } else {
      console.log('Inspirations already exist, skipping.');
    }

    console.log('--- DATABASE SEEDING COMPLETED ---');
  } catch (error) {
    console.error('Error seeding database:', error.message);
  }
};

// Check if file is run directly
if (process.argv[1] && (process.argv[1].endsWith('seeder.service.js') || process.argv[1].endsWith('seeder.service'))) {
  const runDirectly = async () => {
    await connectDB();
    await seedData();
    await mongoose.connection.close();
    process.exit(0);
  };
  runDirectly();
}
