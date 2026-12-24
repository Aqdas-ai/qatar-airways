const express = require('express');

const router = express.Router();

const {
    createBooking,
    getBookings,
    getBooking,
    replaceBooking,
    updateBooking,
    deleteBooking
} = require('../controllers/bookingController');

router.post('/', createBooking);
router.get('/', getBookings);
router.get('/:id', getBooking);
router.put('/:id', replaceBooking);
router.patch('/:id', updateBooking);
router.delete('/:id', deleteBooking);

module.exports = router;
