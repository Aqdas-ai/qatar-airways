const express = require('express');

const requireAdmin = require('../middleware/requireAdmin');
const router = express.Router();

const {
    getAirports,
    searchFlights,
    createFlight,
    getFlights,
    getFlight,
    replaceFlight,
    deleteFlight
} = require('../controllers/flightController');

router.get('/airports', getAirports);
router.get('/search', searchFlights);
router.post('/', requireAdmin, createFlight);
router.get('/', getFlights);
router.get('/:id', getFlight);
router.put('/:id', requireAdmin, replaceFlight);
router.delete('/:id', requireAdmin, deleteFlight);

module.exports = router;
