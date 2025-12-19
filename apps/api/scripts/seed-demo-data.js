#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const Gastro = require('../models/gastro');
const Menu = require('../models/menu');
const QR = require('../models/qr');
const Users = require('../models/user');
const crypt = require('../routes/user-service/internal_modules/crypt');

const envFiles = [
  path.resolve(__dirname, '../.env.local'),
  path.resolve(__dirname, '../.env'),
  path.resolve(__dirname, '../../../.env.local'),
  path.resolve(__dirname, '../../../.env'),
];

envFiles.forEach((envPath) => {
  if (fs.existsSync(envPath)) {
    require('dotenv').config({ path: envPath, override: true });
  }
});

const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27018/tabme';

const demoRestaurant = {
  fname: 'Avery',
  lname: 'Stone',
  email: 'demo.restaurant@tabme.dev',
  password: crypt.encrypt('serve-demo'),
  city: 'Zurich',
  address: 'Riverwalk 21',
  country: 'Switzerland',
  region: 'Zurich',
  phone: '+41 44 555 00 11',
  zip: '8001',
  location: 'Zurich',
  rname: 'Tabme Demo Bistro',
  rphone: '+41 44 555 00 11',
  bname: 'Tabme Demo Bistro GmbH',
  logo: '',
  about: 'Seasonal experiences celebrating Swiss produce and relaxed hospitality.',
  image: '',
  alias: 'demo-bistro',
  active_menu_id: '',
  bank_code: 'TABMCHZZ',
  bank_account_number: 'CH93 0076 2011 6238 5295 7',
  bank_beneficiary: 'Tabme Demo Bistro',
  info: {
    delivery: {
      delivery_msg: 'City-wide delivery within 35 minutes.',
      delivery_fee: 5,
      delivery_time: 35,
      delivery_open: true,
    },
    pickup: {
      pickup_msg: 'Collect from the riverside hatch.',
      pickup_address: 'Riverwalk 21, Zurich',
      pickup_time: 15,
      pickup_open: true,
    },
    table: {
      table_open: true,
      table_msg: 'Scan any table QR to start ordering.',
      table_time: 12,
      table_count: 22,
    },
  },
  open: true,
  payment_methods: ['stripe', 'cashless'],
  order_options: ['table', 'pickup', 'delivery'],
  auto_accept: true,
};

const demoUser = {
  fname: 'Guest',
  lname: 'Diner',
  email: 'guest@tabme.dev',
  password: crypt.encrypt('dine-demo'),
  address: '1 Demo Street',
  country: 'Switzerland',
  region: 'Zurich',
  phone: '+41 79 888 00 22',
  zip: '8001',
};

const demoDishes = [
  {
    name: 'Heirloom Tomato Mosaic',
    description: 'Compressed tomatoes, whipped feta, basil oil, puffed grains.',
    category: 'Starters',
    price: 12.5,
    veg: 'VEG',
    allergenList: ['dairy'],
    active: true,
    image: false,
    options: [
      {
        title: 'Add-ons',
        type: 'single',
        required: false,
        values: [
          { value: 'Burrata (+4 CHF)', addPrice: 4 },
          { value: 'Sourdough crumble (+2 CHF)', addPrice: 2 },
        ],
      },
    ],
  },
  {
    name: 'Charred Cauliflower Shawarma',
    description: 'Tahini glaze, pickled shallots, mint labneh, toasted almonds.',
    category: 'Mains',
    price: 21,
    veg: 'VEG',
    allergenList: ['nuts', 'sesame'],
    active: true,
    image: false,
    options: [
      {
        title: 'Fire level',
        type: 'single',
        required: true,
        values: [
          { value: 'Mild', addPrice: 0 },
          { value: 'Regular', addPrice: 0 },
          { value: 'Chef hot', addPrice: 0 },
        ],
      },
    ],
  },
  {
    name: 'Alpine Trout with Citrus Beurre Blanc',
    description: 'Sunchoke purée, charred broccolini, champagne grapes.',
    category: 'Mains',
    price: 29,
    veg: 'NON_VEG',
    allergenList: ['fish', 'dairy'],
    active: true,
    image: false,
    options: [],
  },
  {
    name: 'Midnight Chocolate Sphere',
    description: '70% chocolate, spruce ice cream, salted caramel core.',
    category: 'Desserts',
    price: 11,
    veg: 'VEG',
    allergenList: ['dairy'],
    active: true,
    image: false,
    options: [],
  },
];

async function seed() {
  await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 });
  console.log('Connected to MongoDB:', mongoUri);

  const restaurant = await Gastro.findOneAndUpdate(
    { email: demoRestaurant.email },
    demoRestaurant,
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  const menu = await Menu.findOneAndUpdate(
    { owner_id: restaurant._id.toString(), name: 'Demo Bistro Menu' },
    {
      name: 'Demo Bistro Menu',
      owner_id: restaurant._id.toString(),
      dishes: demoDishes,
      categories: [...new Set(demoDishes.map((dish) => dish.category))],
      subcategories: [],
      allChoices: [],
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  if (restaurant.active_menu_id !== menu._id.toString()) {
    restaurant.active_menu_id = menu._id.toString();
    await restaurant.save();
  }

  await QR.findOneAndUpdate(
    { alias: restaurant.alias },
    {
      alias: restaurant.alias,
      label: 'Demo Table 1',
      table_number: '1',
      gastro: restaurant._id,
      metadata: { seating: 'patio', capacity: 4 },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  await Users.findOneAndUpdate(
    { email: demoUser.email },
    demoUser,
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  console.log('✅ Demo restaurant, menu, QR, and user accounts are ready.');
  console.table([
    { surface: 'Restaurant Console', email: demoRestaurant.email, password: 'serve-demo' },
    { surface: 'Customer App', email: demoUser.email, password: 'dine-demo' },
  ]);
}

seed()
  .catch((error) => {
    console.error('❌ Failed to seed demo data:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
