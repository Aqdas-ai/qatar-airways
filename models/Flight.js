const mongoose = require('mongoose');

const flightSchema = new mongoose.Schema({

    flightNumber: {
        type: String,
        required: [true, 'Flight number is required'],
        unique: true,
        uppercase: true,
        trim: true
    },

    origin: {
        type: String,
        required: [true, 'Origin is required'],
        trim: true
    },

    destination: {
        type: String,
        required: [true, 'Destination is required'],
        trim: true
    },

    departureDate: {
        type: Date,
        required: [true, 'Departure date is required']
    },

    price: {
        type: Number,
        required: [true, 'Price is required'],
        min: [0, 'Price cannot be negative']
    }

}, {
    timestamps: true
});

module.exports = mongoose.model('Flight', flightSchema);
