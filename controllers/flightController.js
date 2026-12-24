const mongoose = require('mongoose');
const Flight = require('../models/Flight');
const { AIRPORTS, CABINS, bookableDates, flightsFor } = require('../utils/schedule');

const sendError = (res, error) => {
    if (error.code === 11000) {
        return res.status(409).json({ message: 'This flight number already exists' });
    }
    const status = error.name === 'ValidationError' ? 400 : 500;
    res.status(status).json({ message: error.message });
};

const pickFlightFields = (body) => {
    const { flightNumber, origin, destination, departureDate, price } = body || {};
    return { flightNumber, origin, destination, departureDate, price };
};

const escapeRegex = (text) => String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const createFlight = async (req, res) => {
    try {
        const flight = await Flight.create(pickFlightFields(req.body));
        res.status(201).json(flight);
    } catch (error) {
        sendError(res, error);
    }
};

const getFlights = async (req, res) => {
    try {
        const filter = {};

        if (req.query.origin) {
            filter.origin = { $regex: escapeRegex(req.query.origin), $options: 'i' };
        }

        if (req.query.destination) {
            filter.destination = { $regex: escapeRegex(req.query.destination), $options: 'i' };
        }

        if (req.query.date) {
            const start = new Date(req.query.date);

            if (isNaN(start)) {
                return res.status(400).json({ message: 'Invalid date' });
            }

            const end = new Date(start);
            end.setUTCDate(end.getUTCDate() + 1);

            filter.departureDate = { $gte: start, $lt: end };
        }

        const flights = await Flight.find(filter).sort('departureDate');

        res.json(flights);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getFlight = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid flight ID' });
        }

        const flight = await Flight.findById(req.params.id);

        if (!flight) {
            return res.status(404).json({ message: 'Flight not found' });
        }

        res.json(flight);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const replaceFlight = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid flight ID' });
        }

        const oldFlight = await Flight.findById(req.params.id);

        if (!oldFlight) {
            return res.status(404).json({ message: 'Flight not found' });
        }

        const flight = await Flight.findOneAndReplace(
            { _id: req.params.id },
            { ...pickFlightFields(req.body), createdAt: oldFlight.createdAt },
            { returnDocument: 'after', runValidators: true }
        );

        res.json(flight);

    } catch (error) {
        sendError(res, error);
    }
};

const deleteFlight = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid flight ID' });
        }

        const flight = await Flight.findByIdAndDelete(req.params.id);

        if (!flight) {
            return res.status(404).json({ message: 'Flight not found' });
        }

        res.json({ message: `Flight ${flight.flightNumber} deleted` });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getAirports = (req, res) => {
    res.json({ airports: AIRPORTS.map(({ code, city, name, country }) => ({ code, city, name, country })), dates: bookableDates() });
};

const searchFlights = (req, res) => {
    const { from, to, date, cabin = 'Economy' } = req.query;

    if (!from || !to || from === to) return res.status(400).json({ message: 'Choose two different airports' });
    if (!CABINS[cabin]) return res.status(400).json({ message: 'Unknown cabin' });
    if (!bookableDates().includes(date)) return res.status(400).json({ message: 'Choose one of the next 7 days' });

    const days = bookableDates().map((d) => {
        const prices = flightsFor(from, to, d, cabin).map((f) => f.price);
        return { date: d, lowest: prices.length ? Math.min(...prices) : null };
    });

    res.json({ flights: flightsFor(from, to, date, cabin), days });
};

module.exports = { getAirports, searchFlights, createFlight, getFlights, getFlight, replaceFlight, deleteFlight };
