require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const User = require('./models/User');
const Item = require('./models/Item');
const Claim = require('./models/Claim');

const seedData = async () => {
  await connectDB();
  await User.deleteMany();
  await Item.deleteMany();
  await Claim.deleteMany();

  const hashedPassword = await bcrypt.hash('password123', 10);

  const admin = await User.create({
    name: 'Campus Admin',
    email: 'admin@scds.saiuniversity.edu.in',
    password: hashedPassword,
    role: 'admin'
  });

  const student = await User.create({
    name: 'Campus Student',
    email: 'Student@scds.saiuniversity.edu.in',
    password: hashedPassword,
    role: 'student'
  });

  const sampleItems = [
    { title: 'MacBook Air M2 Charger', type: 'lost', category: 'Electronics', location: 'AB1 - Library', description: 'White 35W dual USB-C adapter left near the 2nd floor study table.', dateReported: '2026-11-10', postedBy: student._id },
    { title: 'Blue HydroFlask Bottle', type: 'found', category: 'Accessories', location: 'AB1 - Backside Canteen', description: '750ml bottle with CS club sticker on the bottom.', dateReported: '2026-11-11', postedBy: admin._id },
    { title: 'Sai University ID Card', type: 'found', category: 'ID & Cards', location: 'AB1 - Moot Court', description: 'Student ID found near the front podium after session.', dateReported: '2026-11-12', postedBy: student._id },
    { title: 'Casio Scientific Calculator fx-991EX', type: 'lost', category: 'Electronics', location: 'AB1 - 103', description: 'Black calculator with initials R.K scratched on back cover.', dateReported: '2026-11-12', postedBy: student._id },
    { title: 'Data Structures Notebook', type: 'found', category: 'Books & Notes', location: 'AB1 - Computer Science Lab', description: 'Spiral bound notebook with red cover left beside workstation 12.', dateReported: '2026-11-13', postedBy: admin._id },
    { title: 'Sony WH-1000XM4 Headphones', type: 'lost', category: 'Electronics', location: 'AB1 - AI Lab', description: 'Black over-ear headphones inside grey carrying case.', dateReported: '2026-11-13', postedBy: student._id },
    { title: 'Hostel Room Keys (B-302)', type: 'found', category: 'Keys', location: 'Badminton Court', description: 'Keychain with two brass keys and a blue tag near the bench.', dateReported: '2026-11-14', postedBy: admin._id },
    { title: 'Black Dell Laptop Sleeve', type: 'lost', category: 'Accessories', location: 'AB2 - 204', description: '14-inch padded sleeve containing a wireless mouse.', dateReported: '2026-11-14', postedBy: student._id },
    { title: 'Spectacles in Brown Case', type: 'found', category: 'Accessories', location: 'AB2 - Downstairs Canteen', description: 'Thin metal-frame glasses found near the billing counter.', dateReported: '2026-11-15', postedBy: admin._id },
    { title: 'SanDisk 64GB USB Drive', type: 'lost', category: 'Electronics', location: 'Basketball Court', description: 'Red and black Cruzer Blade pendrive dropped near the sidelines.', dateReported: '2026-11-16', postedBy: student._id }
  ];
 

  await Item.insertMany(sampleItems);
  console.log('Database seeded with 2 users and 10 sample items!');
  process.exit();
};

seedData();