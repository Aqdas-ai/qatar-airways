const mongoose = require('mongoose');
const Booking = require('../models/Booking');

const { findFlight } = require('../utils/schedule');

const CANCELLATION_FEE = 50;

const sendError = (res, error) => {
    const status = error.status || (error.name === 'ValidationError' ? 400 : 500);
    res.status(status).json({ message: error.message });
};

const bad = (message) => Object.assign(new Error(message), { status: 400 });

const buildBooking = (body) => {
    const { email, phone, originCode, destinationCode, travelDate, flightNumber, cabin = 'Economy', passengerList } = body || {};

    if (!Array.isArray(passengerList) || passengerList.length < 1 || passengerList.length > 5) {
        throw bad('Add between 1 and 5 passengers');
    }

    passengerList.forEach((p, i) => {
        if (!p.firstName || !p.lastName) throw bad(`Passenger ${i + 1}: first and last name are required`);
        if (!/^[A-Za-z0-9]{6,12}$/.test(p.passport || '')) throw bad(`Passenger ${i + 1}: passport number must be 6-12 letters or digits`);
        const dob = new Date(p.dob);
        if (isNaN(dob) || dob > new Date()) throw bad(`Passenger ${i + 1}: enter a valid date of birth`);
    });

    if (!/^\S+@\S+\.\S+$/.test(email || '')) throw bad('Please enter a valid email');

    const flight = findFlight(originCode, destinationCode, travelDate, flightNumber, cabin);
    if (!flight) throw bad('That flight is not available any more. Please choose another flight.');

    return {
        passengerName: `${passengerList[0].firstName} ${passengerList[0].lastName}`,
        email, phone,
        origin: flight.origin, destination: flight.destination,
        originCode: flight.originCode, destinationCode: flight.destinationCode,
        travelDate, flightNumber: flight.flightNumber,
        departureTime: flight.departureTime, arrivalTime: flight.arrivalTime,
        arrivalDayOffset: flight.arrivalDayOffset, durationMinutes: flight.durationMinutes,
        via: flight.via, cabin: flight.cabin,
        passengers: passengerList.length, passengerList,
        pricePerPerson: flight.price, totalPrice: flight.price * passengerList.length
    };
};

const newRef = () => 'QR' + Math.random().toString(36).slice(2, 8).toUpperCase();

const createBooking = async (req, res) => {
    try {
        const booking = await Booking.create({ ...buildBooking(req.body), bookingRef: newRef(), status: 'Confirmed' });
        res.status(201).json(booking);
    } catch (error) {
        sendError(res, error);
    }
};

const getBookings = async (req, res) => {
    try {
        if (!req.query.email) {
            return res.status(400).json({ message: 'Enter the email used for the booking' });
        }

        const filter = { email: String(req.query.email).toLowerCase().trim() };

        if (req.query.ref) filter.bookingRef = String(req.query.ref).toUpperCase().trim();
        if (req.query.status) filter.status = req.query.status;

        res.json(await Booking.find(filter).sort('travelDate'));

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getBooking = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid booking ID' });
        }

        const booking = await Booking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }

        res.json(booking);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const replaceBooking = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid booking ID' });
        }

        const booking = await Booking.findByIdAndUpdate(
            req.params.id,
            { ...buildBooking(req.body), status: 'Confirmed' },
            { returnDocument: 'after', runValidators: true }
        );

        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }

        res.json(booking);

    } catch (error) {
        sendError(res, error);
    }
};

const updateBooking = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid booking ID' });
        }

        const changes = { status: (req.body || {}).status };

        const booking = await Booking.findByIdAndUpdate(
            req.params.id,
            changes,
            { returnDocument: 'after', runValidators: true }
        );

        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }

        res.json(booking);

    } catch (error) {
        sendError(res, error);
    }
};

const deleteBooking = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid booking ID' });
        }

        const booking = await Booking.findByIdAndDelete(req.params.id);

        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }

        const total = booking.totalPrice || 0;
        const refund = Math.max(total - CANCELLATION_FEE, 0);

        res.json({
            message: `Booking ${booking.bookingRef || ''} cancelled. Ticket amount $${total} - $${CANCELLATION_FEE} cancellation fee = $${refund} refund.`,
            total, fee: CANCELLATION_FEE, refund
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createBooking,
    getBookings,
    getBooking,
    replaceBooking,
    updateBooking,
    deleteBooking
};
