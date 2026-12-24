const mongoose = require('mongoose');

const passengerSchema = new mongoose.Schema({
    firstName: { type: String, required: [true, 'First name is required'], trim: true },
    lastName: { type: String, required: [true, 'Last name is required'], trim: true },
    passport: { type: String, required: [true, 'Passport number is required'], uppercase: true, trim: true },
    dob: { type: Date, required: [true, 'Date of birth is required'] }
}, { _id: false });

const bookingSchema = new mongoose.Schema({
    bookingRef: { type: String, unique: true, sparse: true },
    passengerName: { type: String, required: [true, 'Passenger name is required'], trim: true },
    email: { type: String, required: [true, 'Email is required'], lowercase: true, trim: true },
    phone: { type: String, trim: true },

    origin: { type: String, required: [true, 'Origin is required'], trim: true },
    destination: { type: String, required: [true, 'Destination is required'], trim: true },
    originCode: String,
    destinationCode: String,
    travelDate: { type: Date, required: [true, 'Travel date is required'] },
    flightNumber: String,
    departureTime: String,
    arrivalTime: String,
    arrivalDayOffset: { type: Number, default: 0 },
    durationMinutes: Number,
    via: String,
    cabin: { type: String, enum: ['Economy', 'Business'], default: 'Economy' },

    passengers: { type: Number, min: [1, 'At least 1 passenger is required'], max: [5, 'Maximum 5 passengers per booking'], default: 1 },
    passengerList: [passengerSchema],

    pricePerPerson: Number,
    totalPrice: Number,

    status: {
        type: String,
        enum: { values: ['Pending', 'Confirmed', 'Cancelled'], message: 'Status must be Pending, Confirmed or Cancelled' },
        default: 'Confirmed'
    }
}, { timestamps: true });

module.exports = mongoose.model('Booking', bookingSchema);
