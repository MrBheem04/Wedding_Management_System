import mongoose from 'mongoose';
import { connectDB } from './src/config/db.js';
import { Catering } from './src/models/catering.model.js';

const check = async () => {
  await connectDB();
  const cats = await Catering.find();
  console.log('--- ALL SEEDED CATERINGS ---');
  cats.forEach(c => {
    console.log(`- ${c.name} [${c.menuType}]: ₹${c.price}`);
  });
  await mongoose.connection.close();
  process.exit(0);
};
check();
