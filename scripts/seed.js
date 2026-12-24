require('dotenv').config();

const connectDB = require('../config/database');
const Flight = require('../models/Flight');

const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Setting = require('../models/Setting');
const Alert = require('../models/Alert');
const SiteImage = require('../models/SiteImage');
const images = require('../config/images.json');

const seedContent = async () => {
    for (const image of images) {
        await SiteImage.updateOne({ page: image.page, number: image.number }, { $setOnInsert: image }, { upsert: true });
    }
    if (!(await Setting.exists({}))) await Setting.create({ siteName: 'Qatar Airways' });
    if (!(await Alert.exists({}))) {
        await Alert.create([
            { title: 'Passengers flying between Doha and Auckland on QR914 and QR915', label: 'Flight information' },
            { title: 'Updates on Travelling with Power Banks', label: '18 June 2026' }
        ]);
    }
    const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
    if (ADMIN_EMAIL && ADMIN_PASSWORD) {
        await User.updateOne(
            { email: ADMIN_EMAIL.toLowerCase() },
            { name: 'Admin', role: 'admin', password: await bcrypt.hash(ADMIN_PASSWORD, 10) },
            { upsert: true }
        );
    }
};

const daysFromNow = (n) => {
    const date = new Date();
    date.setUTCDate(date.getUTCDate() + n);
    date.setUTCHours(0, 0, 0, 0);
    return date;
};

const sampleFlights = [
    { flightNumber: 'QR633', origin: 'Islamabad', destination: 'Doha', departureDate: daysFromNow(5), price: 320 },
    { flightNumber: 'QR701', origin: 'Doha', destination: 'London', departureDate: daysFromNow(7), price: 780 },
    { flightNumber: 'QR702', origin: 'Doha', destination: 'New York', departureDate: daysFromNow(8), price: 1150 },
    { flightNumber: 'QR703', origin: 'Doha', destination: 'Istanbul', departureDate: daysFromNow(9), price: 540 },
    { flightNumber: 'QR704', origin: 'Doha', destination: 'Tokyo', departureDate: daysFromNow(10), price: 990 },
    { flightNumber: 'QR705', origin: 'Doha', destination: 'Sydney', departureDate: daysFromNow(12), price: 1320 },
    { flightNumber: 'QR706', origin: 'Doha', destination: 'Toronto', departureDate: daysFromNow(14), price: 1210 },
    { flightNumber: 'QR707', origin: 'Doha', destination: 'Chicago', departureDate: daysFromNow(15), price: 1180 }
];

const seed = async () => {
    await connectDB();
    await seedContent();

    const count = await Flight.countDocuments();

    if (count > 0) {
        console.log(`Database already has ${count} flights - nothing added.`);
    } else {
        await Flight.insertMany(sampleFlights);
        console.log(`${sampleFlights.length} sample flights added.`);
    }

    process.exit(0);
};

seed();
